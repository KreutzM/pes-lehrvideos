import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, open, readFile, rm} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {managedProcess, SessionTracker, readIdentity, isLive} from '../scripts/benchmark/process.ts';
import type {ProcessIdentity} from '../scripts/benchmark/process.ts';

const leader: ProcessIdentity = {pid: 100, parent: 50, group: 100, session: 100, start: 10, state: 'S'};
const member: ProcessIdentity = {pid: 101, parent: 100, group: 100, session: 100, start: 11, state: 'S'};
const escaped: ProcessIdentity = {pid: 102, parent: 101, group: 102, session: 102, start: 12, state: 'S'};
test('B19-2: track surviving group member and observed reparented descendants, not recycled PID', () => {
  const tracker = new SessionTracker(leader);
  assert.deepEqual(tracker.observe([leader, member, escaped]).live.map(p => p.pid), [100, 101, 102]);
  const after = tracker.observe([{...member, parent: 1}, {...escaped, parent: 1}, {...leader, group: 200, session: 200, start: 20}]);
  assert.deepEqual(after.live.map(p => p.pid), [101, 102]);
  assert.equal(after.uncertain, false);
  assert.equal(tracker.observe([{...member, parent: 1, state: 'Z'}]).live.length, 0);
  assert.equal(tracker.observe([{...leader, start: 30}, {...member, start: 31}]).uncertain, true);
  assert.deepEqual(tracker.observe([{...leader, start: 30}, {...member, start: 31}]).live, []);
});

test('B19-2: already requested abort cannot start a child', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'pes-bench-abort-'));
  t.after(() => rm(dir, {recursive: true, force: true}));
  const log = await open(join(dir, 'log'), 'wx');
  t.after(() => log.close());
  const controller = new AbortController();
  controller.abort();
  const marker = join(dir, 'started');
  const result = await managedProcess(process.execPath, ['-e', 'require("node:fs").writeFileSync(process.argv[1], "started")', marker],
    {cwd: dir, fd: log.fd, signal: controller.signal});
  assert.equal(result.cleanup.pid, null);
  assert.equal(result.cleanup.verified, true);
  assert.equal(result.cleanup.reason, 'abort');
  assert.equal(existsSync(marker), false);
});

test('B19-2: direct CLI close does not cancel escalation for TERM-resistant descendant', {skip: process.platform !== 'linux', timeout: 15000}, async t => {
  const dir = await mkdtemp(join(tmpdir(), 'pes-bench-group-'));
  t.after(() => rm(dir, {recursive: true, force: true}));
  const log = await open(join(dir, 'log'), 'wx');
  t.after(() => log.close());
  const ready = join(dir, 'ready');
  const childScript = 'process.on("SIGTERM",()=>{}); require("node:fs").writeFileSync(process.argv[1],String(process.pid)); setInterval(()=>{},1000)';
  const parentScript = 'process.on("SIGTERM",()=>process.exit(0)); require("node:child_process").spawn(process.execPath,["-e",process.argv[1],process.argv[2]],{stdio:"inherit"}); setInterval(()=>{},1000)';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const result = await managedProcess(process.execPath, ['-e', parentScript, childScript, ready],
      {cwd: dir, fd: log.fd, signal: controller.signal, graceMs: 200, timeoutMs: 4000,
        sample: () => { if (existsSync(ready)) controller.abort(); }});
    assert.equal(result.cleanup.reason, 'abort');
    assert.equal(result.cleanup.verified, true, result.cleanup.detail ?? '');
    assert.equal(result.cleanup.escalated, true);
    assert.equal(result.exit?.code, 0);
    assert.deepEqual(result.cleanup.remaining, []);
    const childPid = Number(await readFile(ready, 'utf8'));
    const processAfter = readIdentity(childPid);
    assert.ok(!processAfter || !isLive(processAfter), 'fixture descendant still live');
  } finally { clearTimeout(timer); }
});
