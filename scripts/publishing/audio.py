"""Rebuild the approved edit in PCM and measure the final AAC against it."""
import math
import re

import numpy as np
from scipy.signal import correlate

from media import RATE, SAMPLES_PER_FRAME


def decode_pcm(tools, media, *, mono_source=False):
    filters = ["-af", "aresample=48000,pan=stereo|c0=c0|c1=c0"] if mono_source else []
    pcm = tools.ffmpeg("-i", media, "-map", "0:a:0", *filters, "-ar", RATE, "-ac", 2, "-f", "f32le", "-")
    return np.frombuffer(pcm, dtype="<f4").reshape(-1, 2)


def build_pcm(tools, path, sources, edits, funding, plan, funding_gain):
    intro = plan["introFrames"] * SAMPLES_PER_FRAME
    outro = plan["outroStart"] * SAMPLES_PER_FRAME
    total = plan["durationInFrames"] * SAMPLES_PER_FRAME
    path.touch(exist_ok=False)
    pcm = np.memmap(path, dtype="<f4", mode="w+", shape=(total, 2))
    pcm[:] = 0
    end = intro
    for source, source_edits in sources.items():
        decoded = decode_pcm(tools, source_edits["resolved"], mono_source=True)
        for edit in edits:
            if edit["path"] != source:
                continue
            start = edit["start"] * SAMPLES_PER_FRAME
            stop = edit["end"] * SAMPLES_PER_FRAME
            trim = edit["trim"] * SAMPLES_PER_FRAME
            length = min(len(decoded) - trim, stop - start)
            if not 0 <= trim < len(decoded) or stop + intro > outro or length <= 0 or stop - start - length >= SAMPLES_PER_FRAME:
                raise ValueError(f"PCM-Schnitt außerhalb des verifizierten Takes: {edit}")
            pcm[start + intro:start + intro + length] = decoded[trim:trim + length] * 10 ** (edit["gainDb"] / 20)
        del decoded
    # Validate that the source edit contains only scheduled speech and gaps.
    for edit in sorted(edits, key=lambda clip: clip["start"]):
        start = intro + edit["start"] * SAMPLES_PER_FRAME
        stop = intro + edit["end"] * SAMPLES_PER_FRAME
        if start < end or np.any(pcm[end:start]):
            raise ValueError("Sprechintervalle überlappen oder eine geplante Pause enthält PCM")
        end = stop
    if np.any(pcm[end:outro]):
        raise ValueError("Unerwartetes PCM nach dem Fachton")
    credits = decode_pcm(tools, funding, mono_source=True)
    funding_samples = plan.get("fundingSamples", RATE * 25520 // 1000)
    if len(credits) != funding_samples or outro + len(credits) >= total:
        raise ValueError("Förderaufnahme passt nicht zur Abspannzeit")
    pcm[outro:outro + len(credits)] = credits * 10 ** (funding_gain / 20)
    if not np.isfinite(pcm).all() or np.max(np.abs(pcm)) >= 1:
        raise ValueError("Ungültiges oder geclipptes PCM")
    pcm.flush()
    return pcm


def dot(x, y):
    return float(np.sum(x * y, dtype=np.float64))


def rms(samples):
    return math.sqrt(dot(samples, samples) / samples.size)


def db_ratio(value, reference=1):
    return 20 * math.log10(max(value, 1e-12) / reference)


def compare(reference, actual, start, stop, *, ref_offset=0, actual_offset=0, normalize_lag=False):
    """Compare every sample in the interval, and search ±128 samples around the expected offset."""
    ref = reference[start + ref_offset:stop + ref_offset]
    got = actual[start + actual_offset:stop + actual_offset]
    ref_rms, got_rms = rms(ref), rms(got)
    if ref_rms < 0.001:
        return {"rmsDbfs": db_ratio(got_rms), "referenceRmsDbfs": db_ratio(ref_rms)}
    if got_rms < 0.001:
        raise ValueError("Stummes Audio in gesprochenem Abschnitt")
    corr = dot(ref, got) / (ref.size * ref_rms * got_rms)
    if start + actual_offset < 128 or stop + actual_offset + 128 > len(actual):
        raise ValueError("Audiovergleich außerhalb des PCM-Puffers")
    a = ref[:, 0]
    b = actual[start + actual_offset - 128:stop + actual_offset + 128, 0]
    scores = correlate(b, a, mode="valid", method="fft")
    if normalize_lag:
        # A shift can put more energy into a window straddling a pause even
        # when the AAC and source are aligned. Normalize each shift separately.
        edges = np.concatenate(([0.], np.cumsum(np.square(b, dtype=np.float64))))
        energy = edges[len(a):] - edges[:-len(a)]
        scores = scores / np.sqrt(np.maximum(dot(a, a) * energy, 1e-30))
    lag = int(np.argmax(scores)) - 128
    return {"correlation": corr, "lagSamples": lag, "levelDeltaDb": db_ratio(got_rms, ref_rms),
            "zeroLagScoreRelativeToPeak": float(scores[128] / np.max(scores))}



def verify_audio(tools, master, video, pcm, plan, *, normalize_lag=False):
    output = decode_pcm(tools, video)
    original = decode_pcm(tools, master)
    if len(output) < len(pcm) or len(output) - len(pcm) >= 1024:
        raise ValueError("Dekodierte AAC-Länge außerhalb AAC-Endpadding")
    intro = plan["introFrames"] * SAMPLES_PER_FRAME
    end = plan["outroStart"] * SAMPLES_PER_FRAME
    if len(original) < end - intro:
        raise ValueError("Master-Audio endet vor dem Fachteil")
    checks = []

    def store(name, ref, got, left, right, *, ref_offset=0, actual_offset=0, min_corr=.96, max_lag=0):
        result = compare(ref, got, left, right, ref_offset=ref_offset, actual_offset=actual_offset,
                         normalize_lag=normalize_lag)
        if "correlation" in result:
            if result["correlation"] < min_corr or abs(result["lagSamples"]) > max_lag or abs(result["levelDeltaDb"]) > .25:
                raise ValueError(f"Audiovergleich fehlgeschlagen ({name} {left}:{right}): {result}")
        elif result["rmsDbfs"] > max(-59, result["referenceRmsDbfs"] + 3):
            raise ValueError(f"Unerwartetes Audio in Pause ({name}): {result}")
        checks.append({"name": name, "referenceStartSample": left + ref_offset, "referenceEndSample": right + ref_offset,
                       "outputStartSample": left + actual_offset, **result})

    ordered = sorted(plan["audio"], key=lambda clip: clip["start"])
    for clip in ordered:
        left, right = (clip[key] * SAMPLES_PER_FRAME for key in ("start", "end"))
        store(clip["id"] + "/Mastervergleich", original, output, left, right, actual_offset=intro, min_corr=.94, max_lag=1)
        store(clip["id"] + "/PCM-Vergleich", pcm, output, left, right, ref_offset=intro, actual_offset=intro, min_corr=.98)
    boundaries = sorted({clip[key] * SAMPLES_PER_FRAME for key in ("start", "end") for clip in ordered})
    for sample in boundaries:
        store("Schnittnachbarn/PCM", pcm, output, sample - 4800, sample + 4800,
              ref_offset=intro, actual_offset=intro, min_corr=.97, max_lag=1)
    boundaries = [0, *boundaries, end - intro]
    for left, right in zip(boundaries, boundaries[1:]):
        if right - left > 9600 and not any(clip["start"] * SAMPLES_PER_FRAME <= left < clip["end"] * SAMPLES_PER_FRAME for clip in ordered):
            store("Pauseninneres", pcm, output, left + 4800, right - 4800, ref_offset=intro, actual_offset=intro)
    store("Vorspann", pcm, output, 0, intro)
    funding_samples = plan.get("fundingSamples", RATE * 25520 // 1000)
    tail = plan.get("fundingSamples", 26 * RATE - 4800) + 4800
    store("Förderton", pcm, output, end, end + funding_samples, min_corr=.98)
    store("Stille Lesedauer", pcm, output, end + tail, len(pcm))
    for cue in plan["captions"]:
        left, right = (cue[key] * RATE // 1000 for key in ("startMs", "endMs"))
        if rms(output[left:right]) < .001:
            raise ValueError(f"Stummer aktiver Untertitel: {cue['text']}")
    return {"introOffsetSamples": intro, "pcmSamplesPerChannel": len(pcm),
            "decodedAacSamplesPerChannel": len(output), "checks": checks}


def loudness(tools, media, label, start=None, duration=None):
    log = label + "-r128.log"
    # Output-side -t does not bound a measuring filter when using a seek. Trim inside the filter.
    times = "" if start is None else f"atrim=start={start}:duration={duration},"
    tools.ffmpeg("-loglevel", "info", "-nostats", "-i", media,
                 "-af", times + "ebur128=peak=true", "-vn", "-f", "null", "-", log=log)
    summary = (tools.evidence / log).read_text().rsplit("Summary:", 1)[1]
    return {"lufs": float(re.search(r"I:\s+(-?[\d.]+) LUFS", summary)[1]),
            "truePeak": float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", summary)[1])}
