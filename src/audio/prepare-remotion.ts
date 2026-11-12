import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {prepareEpisode} from './prepare-episode.ts';

async function main() {
  const [manifest, episode] = process.argv.slice(2);
  if (!manifest || !episode) throw new Error('Verwendung: npm run tts:prepare -- MANIFEST EPISODEN-ID');
  const props = await prepareEpisode(resolve(manifest), episode, resolve('public'));
  await mkdir('out/tts-prepared', {recursive: true});
  const output = resolve('out/tts-prepared', `${episode}.json`);
  await writeFile(output, JSON.stringify(props, null, 2) + '\n');
  console.log(`Remotion-Props: ${output}`);
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : 'Vorbereitung fehlgeschlagen'); process.exitCode = 1; });
