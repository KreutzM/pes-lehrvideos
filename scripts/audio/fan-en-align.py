"""Measure English speech and independently transcribe the original selected PCM."""
import hashlib
import importlib.metadata
import json
import os
from pathlib import Path
import sys

shared = Path(sys.argv[1]).resolve()
mode = sys.argv[2] if len(sys.argv)>2 else 'speech'
if mode not in ('speech','funding','funding-approved'):
    raise ValueError('Choose speech, funding, or funding-approved')
root = Path('out/en-c/funding' if mode=='funding-approved' else 'out/en-b/audio')
os.environ.update(
    NLTK_DATA=str(shared / 'nltk'),
    HF_HUB_OFFLINE='1',
    TRANSFORMERS_OFFLINE='1',
    XDG_CACHE_HOME=str((root/'cache').resolve()),
)

import torch
import whisperx
from faster_whisper import WhisperModel

raw = root / 'raw'
qa = root / 'alignment'
qa.mkdir(parents=True, exist_ok=True)
model_name = 'WAV2VEC2_ASR_BASE_960H'
torch.set_num_threads(4)
asr_path, = (shared / 'asr/models--Systran--faster-whisper-small/snapshots').iterdir()
whisper = WhisperModel(str(asr_path), device='cpu', compute_type='int8',
                       cpu_threads=4, local_files_only=True)
model, metadata = whisperx.load_align_model('en', 'cpu', model_name=model_name, model_dir=str(shared / 'models'))

# Windows selected from the waveform and the independent ASR. The full-take
# CTC path can attach the next speech onset to a preceding word across silence.
# Key each reproducible local realignment to the exact original audio.
refinements = {
    'a51834e9895207882048b9a5af9ec8bdf219510d9f481f7f282d7aa977aad668': [
        (102, 'per revolution per minute.', 38.01, 39.68),
    ],
}

def dump(path, value):
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')
    temp.replace(path)

def evaluate(take, source):
    digest = hashlib.file_digest(source.open('rb'), 'sha256').hexdigest()
    if digest != take['audioHash']:
        raise ValueError(f"{take['id']}: original audio hash mismatch")
    identity = {'id':take['id'], 'audioHash':digest, 'text':take['text'], 'language':'en',
                'whisperx':importlib.metadata.version('whisperx'), 'model':model_name}
    target = qa / (f"{take['id']}-{digest}.json")
    windows = refinements.get(digest, [])
    cached = json.loads(target.read_text()) if target.exists() else None
    if cached and cached['identity'] == identity and cached.get('refinementWindows', []) == [list(w) for w in windows]:
        return cached
    audio = whisperx.load_audio(str(source))
    if cached and cached['identity'] == identity:
        heard = cached['asr']
    else:
        segments, _ = whisper.transcribe(audio, language='en', beam_size=5, vad_filter=False, word_timestamps=True)
        heard = [{'start':seg.start, 'end':seg.end, 'text':seg.text.strip(),
                  'words':[{'word':w.word.strip(), 'start':w.start, 'end':w.end, 'probability':w.probability}
                           for w in seg.words or []]} for seg in segments]
    aligned = whisperx.align([{'start':0., 'end':len(audio)/16000, 'text':take['text']}],
                             model, metadata, audio, 'cpu', interpolate_method='ignore')
    words = aligned['word_segments']
    reference = []
    for index, phrase, start, end in windows:
        measured = whisperx.align([{'start':start, 'end':end, 'text':phrase}], model, metadata,
                                  audio, 'cpu', interpolate_method='ignore')['word_segments']
        original = words[index:index+len(phrase.split())]
        if ' '.join(w['word'] for w in measured) != phrase or ' '.join(w['word'] for w in original) != phrase:
            raise ValueError(f'Alignment window transcript mismatch: {take["id"]}, {phrase}')
        reference.append({'window':[start,end], 'rawWords':original, 'refinedWords':measured})
        words[index:index+len(measured)] = measured
    result = {'identity':identity, 'words':words, 'asr':heard,'refinementWindows':windows,'refinements':reference,
              'asrEngine':f"faster-whisper {importlib.metadata.version('faster-whisper')} / {asr_path.name}"}
    dump(target,result)
    invalid = [word['word'] for word in result['words'] if not all(k in word for k in ('start','end','score'))]
    print(take['id'], len(result['words']), 'missing:', invalid, flush=True)
    return result

if mode == 'funding':
    source = Path('public/assets/audio/timer-pwm-01-en/foerderhinweis.wav')
    funding = json.loads(Path('docs/branding/sprecher.en.json').read_text())['passages'][0]
    funding['audioHash'] = '0eaeffcef163b1ccb62653d047cfbbd8f2a07e970f705172e42824d794582797'
    dump(root/'funding-candidate.json', evaluate(funding, source))
elif mode == 'funding-approved':
    funding, = json.loads((raw/'manifest.json').read_text())['passages']
    if funding['id']!='en-funding' or funding['file']!=f"en-funding-{funding['audioHash']}.wav":
        raise ValueError('Expected the single authorized funding take')
    dump(root/'whisperx-words.json', evaluate(funding, raw/funding['file']))
else:
    selected = json.loads((raw/'manifest.json').read_text())['passages']
    dump(root/'whisperx-words.json', {
        take['id']:evaluate(take,raw/take['file']) for take in selected
    })
