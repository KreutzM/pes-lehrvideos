import {spawn} from 'node:child_process';
import {readFileSync, readdirSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {setTimeout as sleep} from 'node:timers/promises';

export type ProcessIdentity = {pid: number; parent: number; group: number; session: number; start: number; state: string};
const identity = (p: ProcessIdentity) => p.pid + ':' + p.start;
export const isLive = (p: ProcessIdentity) => !['Z', 'X', 'x'].includes(p.state);
const gone = (error: unknown) => ['ENOENT', 'ESRCH'].includes((error as NodeJS.ErrnoException).code ?? '');

// /proc stat supplies identity and session independently of RSS permissions.
export function readIdentity(pid: number): ProcessIdentity | undefined {
  try {
    const stat = readFileSync('/proc/' + pid + '/stat', 'utf8');
    const fields = stat.slice(stat.lastIndexOf(')') + 2).trim().split(/\s+/);
    const result = {pid, state: fields[0], parent: Number(fields[1]), group: Number(fields[2]),
      session: Number(fields[3]), start: Number(fields[19])};
    if (![result.parent, result.group, result.session, result.start].every(Number.isSafeInteger) || !result.state) {
      throw Error('Ungültiger /proc/stat-Eintrag');
    }
    return result;
  } catch (error) {
    if (gone(error)) return undefined;
    throw error; // unreadable is not absent
  }
}

function processTable() {
  const result: ProcessIdentity[] = [];
  for (const entry of readdirSync('/proc').filter(x => /^\d+$/.test(x))) {
    const p = readIdentity(Number(entry));
    if (p) result.push(p);
  }
  return result;
}

export type Observation = {live: ProcessIdentity[]; groupVisible: boolean; uncertain: boolean};

// Pure ownership tracking: a session may only be extended while anchored by
// an already known PID+start identity. Previously observed escaped descendants
// stay tracked even if reparented. A recycled PID is not an owned process.
export class SessionTracker {
  readonly leader: ProcessIdentity;
  private known: Set<string>;
  constructor(leader: ProcessIdentity) {
    if (leader.pid <= 1 || leader.group !== leader.pid || leader.session !== leader.pid) throw Error('Keine eigene Render-Sitzung');
    this.leader = leader;
    this.known = new Set([identity(leader)]);
  }

  observe(table: ProcessIdentity[]): Observation {
    const sid = this.leader.pid;
    const session = table.filter(p => p.session === sid);
    const group = table.filter(p => p.group === sid);
    const anchored = session.some(p => this.known.has(identity(p)));
    if (anchored) {
      for (const p of session) if (p.start >= this.leader.start) this.known.add(identity(p));
    }
    const owned = new Map(table.filter(p => this.known.has(identity(p))).map(p => [p.pid, p]));
    let changed = true;
    while (changed) {
      changed = false;
      for (const p of table) {
        const parent = owned.get(p.parent);
        if (!owned.has(p.pid) && parent && p.start >= parent.start) {
          this.known.add(identity(p));
          owned.set(p.pid, p);
          changed = true;
        }
      }
    }
    return {
      live: [...owned.values()].filter(isLive),
      groupVisible: group.length > 0,
      uncertain: session.some(p => !this.known.has(identity(p))) ||
        group.some(p => p.session !== sid || !this.known.has(identity(p))),
    };
  }
}

function groupExists(pid: number) {
  try { process.kill(-pid, 0); return true; }
  catch (error) { if (gone(error)) return false; throw error; }
}

function stillOwned(p: ProcessIdentity) {
  const now = readIdentity(p.pid);
  return now && identity(now) === identity(p) && isLive(now) ? now : undefined;
}

function signalOwned(sid: number, observation: Observation, signal: NodeJS.Signals) {
  // Recheck identity and session/group immediately before signalling. No blind
  // negative-PID kill after close or when ownership is uncertain.
  if (!observation.uncertain) {
    const anchor = observation.live.filter(p => p.group === sid && p.session === sid)
      .map(stillOwned).find(p => p?.group === sid && p.session === sid);
    if (anchor) {
      try { process.kill(-sid, signal); }
      catch (error) { if (!gone(error)) throw error; }
    }
  }
  // Descendants that changed group/session: never signal their whole group.
  for (const p of observation.live) {
    const now = stillOwned(p);
    if (!now || now.pid <= 1 || now.pid === process.pid) continue;
    if (!observation.uncertain && now.group === sid && now.session === sid) continue;
    try { process.kill(now.pid, signal); }
    catch (error) { if (!gone(error)) throw error; }
  }
}

type Exit = {code: number | null; signal: string | null; error: string | null};
export type Cleanup = {
  verified: boolean; pid: number | null; leaderStart: number | null;
  reason: 'none' | 'abort' | 'residual' | 'inspection-failed';
  escalated: boolean; remaining: ProcessIdentity[] | null; detail: string | null;
};
type ManagedOptions = {
  cwd: string; fd: number; signal: AbortSignal; sample?: (pid: number) => void;
  // Shorter bounds for harmless process-fixture tests, not CLI options.
  graceMs?: number; timeoutMs?: number;
};

export async function managedProcess(command: string, args: string[], options: ManagedOptions) {
  const initialCleanup: Cleanup = {verified: true, pid: null, leaderStart: null, reason: 'abort',
    escalated: false, remaining: [], detail: null};
  // This is the last operation before spawn; no await between check and spawn.
  if (options.signal.aborted) return {exit: null, cleanup: initialCleanup, wallSeconds: 0};
  const started = performance.now();
  const child = spawn(command, args, {cwd: options.cwd, detached: true, stdio: ['ignore', options.fd, options.fd]});
  const state: {exit: Exit | null; closed: boolean; closedAt: number | null} = {exit: null, closed: false, closedAt: null};
  child.once('error', error => { state.exit = {code: null, signal: null, error: error.message}; });
  child.once('close', (code, signal) => {
    state.exit ??= {code, signal, error: null};
    state.closed = true;
    state.closedAt = performance.now();
  });
  const pid = child.pid;
  let tracker: SessionTracker | undefined;
  let detail: string | null = null;
  try {
    if (pid !== undefined) {
      const leader = readIdentity(pid);
      if (!leader || leader.parent !== process.pid) throw Error('Render-Sitzungsleiter nicht verifiziert');
      tracker = new SessionTracker(leader);
    }
  } catch (error) { detail = (error as Error).message; }

  // A signal received during spawn/setup is handled on the first observation.
  let stopAt: number | null = null;
  let reason: Cleanup['reason'] = 'none';
  let escalated = false, verified = false;
  let remaining: ProcessIdentity[] | null = null;
  let nextSample = started;
  let lastSignalAt = -Infinity;
  const grace = options.graceMs ?? 5000;
  const timeout = options.timeoutMs ?? 10000;
  for (;;) {
    const now = performance.now();
    let observation: Observation | undefined;
    try {
      if (tracker) {
        observation = tracker.observe(processTable());
        if (!observation.groupVisible && groupExists(tracker.leader.pid)) observation.uncertain = true;
        remaining = observation.live;
      } else if (pid === undefined && state.closed) {
        // spawn failed before obtaining a child PID.
        remaining = [];
      }
      if (pid !== undefined && !tracker) detail ??= 'Keine verifizierte Prozessidentität';
      if (pid !== undefined && observation?.uncertain) detail ??= 'Sitzungs-/Gruppenidentität nicht eindeutig';
      if (pid !== undefined && now >= nextSample && !state.closed && options.sample) {
        options.sample(pid);
        nextSample = now + 500;
      }
    } catch (error) { detail ??= (error as Error).message; observation = undefined; remaining = null; }

    if (stopAt === null) {
      if (options.signal.aborted) reason = 'abort';
      else if (detail) reason = 'inspection-failed';
      else if (state.closed && observation?.live.length) reason = 'residual';
      if (reason !== 'none') stopAt = now;
    }
    const clean = pid === undefined ? state.closed :
      !!observation && !observation.uncertain && observation.live.length === 0;
    if (state.closed && clean && !detail) { verified = true; break; }

    if (stopAt !== null) {
      const elapsed = now - stopAt;
      if (elapsed >= timeout) break;
      if (tracker && observation && observation.live.length &&
          (now - lastSignalAt >= 250 || (!escalated && elapsed >= grace))) {
        const signal = elapsed >= grace ? 'SIGKILL' : 'SIGTERM';
        if (signal === 'SIGKILL') escalated = true;
        try { signalOwned(tracker.leader.pid, observation, signal); }
        catch (error) { detail ??= (error as Error).message; }
        lastSignalAt = now;
      }
    }
    // The close event never cancels escalation. Continue observing until the
    // owned live session/descendants are gone or cleanup cannot be verified.
    await sleep(stopAt === null ? 100 : 100);
  }
  if (!state.closed) child.unref(); // leave lock and evidence for manual inspection
  if (!verified) detail ??= 'Prozessbereinigung nicht innerhalb des Zeitlimits verifiziert';
  const cleanup: Cleanup = {verified, pid: pid ?? null, leaderStart: tracker?.leader.start ?? null,
    reason, escalated, remaining, detail};
  return {exit: state.exit, cleanup, wallSeconds: ((state.closedAt ?? performance.now()) - started) / 1000};
}
