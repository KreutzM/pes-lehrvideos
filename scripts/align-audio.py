"""WhisperX adapter: known transcript -> cached word timestamps; never synthesizes audio."""
import hashlib
import importlib.metadata
import json
import os
from pathlib import Path
import sys
import subprocess
import re

root = Path(__file__).resolve().parents[1]
cache = root / 'out/whisperx-cache'
for key, directory in [('HF_HOME', 'huggingface'), ('TORCH_HOME', 'torch'), ('NLTK_DATA', 'nltk'), ('MPLCONFIGDIR', 'matplotlib'), ('XDG_CACHE_HOME', 'xdg')]:
    path = cache / directory
    path.mkdir(parents=True, exist_ok=True)
    if key == 'NLTK_DATA':
        path.chmod(0o700)
    os.environ[key] = str(path)

import nltk
import torch
import whisperx

torch.set_num_threads(4)
manifest_path, output_path = map(Path, sys.argv[1:3])
language = sys.argv[3] if len(sys.argv) > 3 else 'de'
models = {'de': 'VOXPOPULI_ASR_BASE_10K_DE', 'en': 'WAV2VEC2_ASR_BASE_960H', 'fr': 'VOXPOPULI_ASR_BASE_10K_FR', 'es': 'VOXPOPULI_ASR_BASE_10K_ES'}
if language not in models:
    raise ValueError('Unsupported alignment language: ' + language)
model_name = models[language]
manifest = json.loads(manifest_path.read_text())
version = importlib.metadata.version('whisperx')
model = metadata = None
results = {}
for passage in manifest['passages']:
    audio_path = manifest_path.parent / Path(passage['file']).name
    audio_hash = hashlib.sha256(audio_path.read_bytes()).hexdigest()
    if audio_hash != passage['audioHash']:
        raise ValueError('Audio hash mismatch: ' + passage['id'])
    text = passage['text']
    identity = {'audioHash': audio_hash, 'text': text, 'whisperx': version, 'language': language, 'model': model_name, 'adapter': 2}
    key = hashlib.sha256(json.dumps(identity, sort_keys=True).encode()).hexdigest()
    target = cache / 'alignments' / (key + '.json')
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists():
        result = json.loads(target.read_text())
    else:
        if model is None:
            nltk.download('punkt_tab', download_dir=os.environ['NLTK_DATA'], quiet=True, raise_on_error=True)
            model, metadata = whisperx.load_align_model(language, 'cpu', model_name=model_name, model_dir=str(cache / 'models'))
        audio = whisperx.load_audio(str(audio_path))
        duration = len(audio) / 16000
        result = whisperx.align([{'start': 0., 'end': duration, 'text': text}], model, metadata, audio, 'cpu')
        target.write_text(json.dumps(result, ensure_ascii=False, indent=2))
    detected = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(audio_path), '-af', 'silencedetect=noise=-40dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True, check=True)
    silence = []
    start = None
    for line in detected.stderr.splitlines():
        a = re.search(r'silence_start: ([0-9.]+)', line)
        b = re.search(r'silence_end: ([0-9.]+)', line)
        if a: start = float(a.group(1))
        if b and start is not None:
            silence.append({'start': start, 'end': float(b.group(1))})
            start = None
    results[passage['id']] = {'identity': identity, 'words': result['word_segments'], 'silence': silence}
    print('Alignment: ' + passage['id'], flush=True)
output_path.parent.mkdir(parents=True, exist_ok=True)
output_path.write_text(json.dumps(results, ensure_ascii=False, indent=2))
