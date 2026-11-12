import type {SpeechRequest, SpeechResult, TtsBackend} from './tts.ts';

export const DEFAULT_TTS_MODEL = 'google/gemini-3.8-flash-tts';

export class OpenRouterTts implements TtsBackend {
  readonly cacheKey: string;
  private readonly apiKey: string;
  readonly model: string;
  private readonly fetcher: typeof fetch;
  constructor(apiKey: string, model = DEFAULT_TTS_MODEL, fetcher: typeof fetch = fetch) {
    this.cacheKey = JSON.stringify({provider: 'openrouter', model, format: 'mp3'});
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
        body: JSON.stringify({model: this.model, input: request.text, voice: request.voice, response_format: 'mp3'}),
      });
    } catch {
      throw new Error('OpenRouter TTS: Netzwerkfehler');
    }
    if (!response.ok) throw new Error(`OpenRouter TTS: HTTP ${response.status}`);
    const mimeType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    if (mimeType !== 'audio/mpeg') throw new Error('OpenRouter TTS: unerwarteter Content-Type');
    const audio = new Uint8Array(await response.arrayBuffer());
    if (!audio.length) throw new Error('OpenRouter TTS: leere Antwort');
    return {audio, mimeType};
  }
}
