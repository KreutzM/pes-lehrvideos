/** OpenRouter PCM enthält keine vollständigen Formatmetadaten: Gemini-Annahme s16le, 24 kHz, mono. */
export const PCM_SAMPLE_RATE = 24000;
export const MAX_AUDIO_BYTES = 50 * 1024 * 1024;

/** Prüft RIFF-Grenzen, PCM-Format und Nutzdaten; unbekannte Chunks bleiben erhalten. */
export function inspectWav(input: Uint8Array) {
  const b = Buffer.from(input.buffer, input.byteOffset, input.byteLength);
  if (b.length < 44 || b.length > MAX_AUDIO_BYTES || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE' || b.readUInt32LE(4) !== b.length - 8) throw new Error('Ungültiger WAV-Container');
  let offset = 12;
  let formatFound = false;
  let dataSize = -1;
  while (offset < b.length) {
    if (offset + 8 > b.length) throw new Error('Abgeschnittener WAV-Chunk');
    const id = b.toString('ascii', offset, offset + 4);
    const size = b.readUInt32LE(offset + 4);
    const start = offset + 8;
    const end = start + size;
    if (end + (size % 2) > b.length) throw new Error('Ungültige WAV-Chunkgröße');
    if (id === 'fmt ') {
      if (formatFound || size < 16 || b.readUInt16LE(start) !== 1 || b.readUInt16LE(start + 2) !== 1 || b.readUInt32LE(start + 4) !== PCM_SAMPLE_RATE || b.readUInt32LE(start + 8) !== PCM_SAMPLE_RATE * 2 || b.readUInt16LE(start + 12) !== 2 || b.readUInt16LE(start + 14) !== 16) throw new Error('Unerwartetes WAV-Format');
      formatFound = true;
    }
    if (id === 'data') {
      if (dataSize !== -1 || size === 0 || size % 2 !== 0) throw new Error('Ungültige WAV-Audiodaten');
      dataSize = size;
    }
    offset = end + (size % 2);
  }
  if (!formatFound || dataSize < 0) throw new Error('WAV-Format oder Audiodaten fehlen');
  return {duration: dataSize / (PCM_SAMPLE_RATE * 2), sampleRate: PCM_SAMPLE_RATE, channels: 1};
}

export function pcmToWav(input: Uint8Array): Buffer {
  const bytes = Buffer.from(input.buffer, input.byteOffset, input.byteLength);
  if (!bytes.length || bytes.length % 2 !== 0 || bytes.length > MAX_AUDIO_BYTES - 44) throw new Error('Ungültige PCM-Länge');
  // Ein beschädigter RIFF/RIFX/RF64-Container darf nicht als Raw-PCM interpretiert werden.
  if (['RIFF', 'RIFX', 'RF64'].includes(bytes.toString('ascii', 0, 4))) {
    inspectWav(bytes);
    return Buffer.from(bytes);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(bytes.length + 36, 4); header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(PCM_SAMPLE_RATE, 24); header.writeUInt32LE(PCM_SAMPLE_RATE * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(bytes.length, 40);
  const wav = Buffer.concat([header, bytes]);
  inspectWav(wav);
  return wav;
}
