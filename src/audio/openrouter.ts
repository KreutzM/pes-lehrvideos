import {MAX_AUDIO_BYTES} from './wav.ts';
import type {SpeechRequest, SpeechResult, TtsBackend} from './tts.ts';

export const DEFAULT_TTS_MODEL = 'google/gemini-3.8-flash-tts';

export class OpenRouterTts implements TtsBackend {
  readonly cacheKey: string;
  private readonly apiKey: string;
  readonly model: string;
  private readonly fetcher: typeof fetch;
  constructor(apiKey: string, model = DEFAULT_TTS_MODEL, fetcher: typeof fetch = fetch) {
    this.cacheKey = JSON.stringify({provider: 'openrouter', model, format: 'pcm'});
    this.apiKey = apiKey;
    this.model = model;
    this.fetcher = fetcher;
    if (!apiKey) throw new Error('OPENROUTER_API_KEY fehlt');
  }

  async synthesize(request: SpeechRequest): Promise<SpeechResult> {
    if (!request.text.trim() || !request.voice.trim()) throw new Error('Text und Stimme sind erforderlich');
    let response: Response;
    try {
      response = await this.fetcher('https://openrouter.ai/api/v1/audio/speech', {
      method: 'POST',
      headers: {Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json'},
        body: JSON.stringify({model: this.model, input: request.text, voice: request.voice, response_format: 'pcm', ...(request.instructions ? {instructions: request.instructions} : {})}),
      });
    } catch {
      throw new Error('OpenRouter TTS: Netzwerkfehler');
    }
    if (!response.ok) throw new Error(`OpenRouter TTS: HTTP ${response.status}`);
    const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
    const [mimeType, ...parameters] = contentType.split(';').map((part) => part.trim());
    for (const parameter of parameters) {
      const [name, value] = parameter.split('=').map((part) => part.trim().replace(/^"|"$/g, ''));
      if ((name === 'rate' || name === 'samplerate') && value !== '24000') throw new Error('OpenRouter TTS: unerwartete Samplerate');
      if (name === 'channels' && value !== '1') throw new Error('OpenRouter TTS: unerwartete Kanalzahl');
      if ((name === 'bits' || name === 'bitdepth') && value !== '16') throw new Error('OpenRouter TTS: unerwartete Bittiefe');
      if (name === 'encoding' && value !== 's16le' && value !== 'pcm_s16le') throw new Error('OpenRouter TTS: unerwartetes Sampleformat');
    }
    const length = response.headers.get('content-length');
    if (length && (!/^\d+$/.test(length) || Number(length) > MAX_AUDIO_BYTES)) throw new Error('OpenRouter TTS: Antwort zu groß');
    if (!['audio/pcm', 'audio/wav', 'audio/x-wav'].includes(mimeType)) throw new Error('OpenRouter TTS: unerwarteter Content-Type');
    if (!response.body) throw new Error('OpenRouter TTS: leere Antwort');
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    try {
      for (;;) {
        const part = await reader.read();
        if (part.done) break;
        total += part.value.length;
        if (total > MAX_AUDIO_BYTES) throw new Error('OpenRouter TTS: Antwort zu groß');
        chunks.push(part.value);
      }
    } finally { await reader.cancel(); }
    if (!total) throw new Error('OpenRouter TTS: leere Antwort');
    const audio = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { audio.set(chunk, offset); offset += chunk.length; }
    return {audio, mimeType};
  }
}
