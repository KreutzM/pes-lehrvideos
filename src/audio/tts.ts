/** Backends are intentionally interfaces only; credentials belong in the runtime environment. */
export type SpeechRequest = {text: string; language: string; voice: string};
export type SpeechResult = {audio: Uint8Array; mimeType: string};
export interface TtsBackend { synthesize(request: SpeechRequest): Promise<SpeechResult>; }
