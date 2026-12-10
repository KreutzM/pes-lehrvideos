import json
import sys
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

rec = Path(sys.argv[1])
model_path = Path(sys.argv[2])
output = Path(sys.argv[3])
old = []
if output.exists():
    old = [json.loads(line) for line in output.read_text().splitlines() if line.strip()]
done = {x["id"] for x in old}
model = WhisperModel(str(model_path), device="cpu", compute_type="int8",
                     cpu_threads=4, local_files_only=True)
from subprocess import check_output
with output.open("a", encoding="utf-8") as handle:
    for take in json.loads(rec.read_text())["passages"]:
        if take["id"] in done:
            continue
        pcm = check_output(["ffmpeg","-v","error","-i",str(rec.parent/take["file"]),
                            "-ar","16000","-ac","1","-f","f32le","-"])
        segments, _ = model.transcribe(np.frombuffer(pcm, dtype="<f4"),
                                       language="de", beam_size=5, vad_filter=False, word_timestamps=True)
        segments = list(segments)
        text = " ".join(segment.text.strip() for segment in segments)
        words = [{"word":w.word.strip(),"start":w.start,"end":w.end,"probability":w.probability} for s in segments for w in s.words or []]
        handle.write(json.dumps({"id":take["id"],"transcript":text,"words":words}, ensure_ascii=False)+"\n")
        handle.flush()
        print(take["id"], flush=True)
