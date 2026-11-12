/** Provider identity and all output-affecting settings belong in cacheKey. */
export type SpeechRequest = {text: string; language: string; voice: string; instructions?: string};
export type SpeechResult = {audio: Uint8Array; mimeType: string};
export interface TtsBackend {
  readonly cacheKey: string;
  synthesize(request: SpeechRequest): Promise<SpeechResult>;
}
