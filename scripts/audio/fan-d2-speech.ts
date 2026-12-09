import {execFileSync} from 'node:child_process';
import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {dirname, join, relative} from 'node:path';
import {generateSegment, sha256} from '../../src/audio/pipeline.ts';
import {OpenRouterTts} from '../../src/audio/openrouter.ts';
import {withPostBudget} from './fan-d2-budget.ts';
import {
  language, productionRequests, requestManifest, route, routedSpeechBody, speechUrl, voice,
} from './fan-d2-requests.ts';

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args[0] && args[0] !== '--generate')) throw new Error('Aufruf: fan-d2-speech.ts [--generate]');
  const docs = 'docs/episodes/fan-control-01/d2-v2';
  const read = (file: string) => readFile(join(docs, file), 'utf8');
  const requests = productionRequests(await read('sprechertext.md'), await read('audio-retake.md'));
  const manifest = requestManifest(requests);
  const manifestJson = JSON.stringify(manifest, null, 2) + '\n';
  if (manifestJson !== await read('tts-requests.json')) throw new Error('D2-TTS: eingefrorenes Manifest weicht ab');
  if (!args.length) {
    process.stdout.write(manifestJson);
    return;
  }

  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_API_KEY fehlt');
  const sharedOut = join(dirname(execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'],
    {encoding: 'utf8'}).trim()), 'out');
  const cacheDir = join(sharedOut, 'fan-d2-v2-speech-cache');
  await mkdir(cacheDir, {recursive: true, mode: 0o700});
  await withPostBudget(join(sharedOut, 'fan-d2-v2-speech-attempts'),
    new Map(manifest.passages.map(({id, bodySha256}) => [id, bodySha256])), async (reserve, complete) => {
      const passages = [];
      for (const {id, text, instructions} of requests) {
        let responseDetails: {status: number; generationId: string | null} | undefined;
        const client = new OpenRouterTts(key, manifest.model, async (url, init) => {
          if (url !== speechUrl || init?.method !== 'POST' || typeof init.body !== 'string') {
            throw new Error('D2-TTS: unerwartete Anfrage');
          }
          const body = routedSpeechBody(init.body);
          await reserve(id, sha256(body));
          const response = await fetch(url, {...init, body, redirect: 'error', signal: AbortSignal.timeout(240000)});
          responseDetails = {status: response.status, generationId: response.headers.get('x-generation-id')};
          return response;
        });
        const backend = {
          cacheKey: JSON.stringify({client: client.cacheKey, route}),
          synthesize: client.synthesize.bind(client),
        };
        const asset = await generateSegment({id, displayText: text, instructions, pauseSeconds: 0},
          {voice, language, cacheDir}, backend);
        if (responseDetails) await complete(id, {...responseDetails, audioSha256: asset.audioHash});
        passages.push({
          id, text, file: relative(cacheDir, asset.file), audioHash: asset.audioHash,
          duration: asset.duration, sampleRate: asset.sampleRate, channels: asset.channels,
        });
        console.log(id + (responseDetails ? ' aufgenommen' : ' aus gültigem Cache'));
      }
      await writeFile(join(cacheDir, 'manifest.json'), JSON.stringify({passages}, null, 2) + '\n');
    });
}

main().catch(error => {
  console.error(error instanceof Error ? error.message.split('\n')[0] : 'D2-TTS fehlgeschlagen');
  process.exitCode = 1;
});
