"""Local postbranding and objective checks for the pinned PES media contract."""
import json
import re
import subprocess
from pathlib import Path

FPS = 30
RATE = 48000
TICK = 3000
SAMPLES_PER_FRAME = RATE // FPS
VIDEO_CONTRACT = {
    "codec_name": "h264", "codec_tag_string": "avc1", "profile": "High",
    "level": 40, "width": 1920, "height": 1080, "pix_fmt": "yuv420p",
    "color_range": "tv", "color_primaries": "bt709", "color_transfer": "iec61966-2-1",
    "color_space": "unknown", "chroma_location": "left", "sample_aspect_ratio": "1:1",
    "field_order": "progressive", "has_b_frames": 2, "r_frame_rate": "30/1",
    "avg_frame_rate": "30/1", "time_base": "1/90000", "start_pts": 0,
}


class MediaTools:
    def __init__(self, evidence: Path):
        self.evidence = evidence

    def run(self, *args, log=None):
        command = [str(arg) for arg in args]
        with (self.evidence / "commands.jsonl").open("a") as stream:
            stream.write(json.dumps(command, ensure_ascii=False) + "\n")
        result = subprocess.run(command, capture_output=True, check=False)
        if log or result.returncode:
            path = self.evidence / (log or "failed-command.log")
            path.write_bytes(result.stdout + result.stderr)
        if result.returncode:
            raise RuntimeError(f"{command[0]} fehlgeschlagen (Exit {result.returncode}): {path}")
        return result.stdout

    def ffmpeg(self, *args, log=None):
        return self.run("ffmpeg", "-nostdin", "-hide_banner", "-n", "-v", "error", "-xerror", *args, log=log)

    def json_probe(self, path, *args, log=None):
        return json.loads(self.run("ffprobe", "-v", "error", *args, "-of", "json", path, log=log))

    def probe(self, path, label):
        return self.json_probe(path, "-show_streams", "-show_format", "-show_data_hash", "sha256", log=label + ".json")


def verify_video_stream(stream, frames, extradata):
    for key, value in VIDEO_CONTRACT.items():
        # FFprobe versions can omit an unspecified matrix instead of reporting "unknown".
        if stream.get(key, "unknown" if key == "color_space" else None) != value:
            raise ValueError(f"Inkompatibles H.264-Feld {key}: {stream.get(key)} statt {value}")
    if (int(stream["nb_frames"]) != frames or stream["duration_ts"] != frames * TICK
            or stream["extradata_hash"] != extradata or stream.get("closed_captions") != 0):
        raise ValueError("Framezahl, H.264-Parameterdaten, Dauer oder Caption-Status weichen ab")


def encode_card(tools, still, target, frames):
    tools.ffmpeg("-loop", "1", "-framerate", FPS, "-i", still, "-frames:v", frames,
                 "-vf", "scale=out_color_matrix=bt709:out_range=tv,setsar=1",
                 "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-profile:v", "high",
                 "-level:v", "4.0", "-threads:v", "4", "-pix_fmt", "yuv420p",
                 "-color_range", "tv", "-color_primaries", "bt709", "-color_trc", "iec61966-2-1",
                 "-colorspace", "2", "-video_track_timescale", 90000, target)


def packets(tools, path, name):
    return tools.json_probe(path, "-select_streams", "v:0", "-show_packets",
                            "-show_entries", "packet=pts,dts,duration,size,flags,data_hash",
                            "-show_data_hash", "sha256", log=name + "-packets.json")["packets"]


def verify_packets(reference, actual, offset_frames):
    if not reference or len(reference) != len(actual) or "K" not in reference[0]["flags"]:
        raise ValueError("Paketanzahl oder erster Keyframe weicht ab")
    offset = offset_frames * TICK
    for i, (src, dst) in enumerate(zip(reference, actual, strict=True)):
        if (dst["pts"] != src["pts"] + offset or dst["dts"] != src["dts"] + offset
                or src["dts"] != reference[0]["dts"] + i * TICK or src["duration"] != TICK
                or any(dst[key] != src[key] for key in ("duration", "size", "flags", "data_hash"))):
            raise ValueError(f"Videopaket oder Zeitstempel weicht ab: Index {i}, Offset {offset_frames}")
    if sorted(packet["pts"] for packet in reference) != list(range(0, len(reference) * TICK, TICK)):
        raise ValueError("Kein lückenloser 30-fps-PTS-Raster")


def verify_mux(tools, master, intro, outro, video, frames):
    extradata = tools.probe(master, "master-ffprobe")["streams"][0]["extradata_hash"]
    output = tools.probe(video, "output-ffprobe")
    streams = output["streams"]
    if [stream["codec_type"] for stream in streams] != ["video", "audio"]:
        raise ValueError("Erwartet genau eine Bild- und eine Tonspur")
    audio = streams[1]
    audio_fields = {"codec_name": "aac", "profile": "LC", "sample_rate": str(RATE), "channels": 2,
                    "channel_layout": "stereo", "time_base": "1/48000", "start_pts": 0,
                    "duration_ts": sum(frames) * SAMPLES_PER_FRAME}
    if any(audio.get(key) != value for key, value in audio_fields.items()):
        raise ValueError(f"Unerwartete AAC-Spur: {audio}")
    if output["format"]["duration"] != f"{sum(frames) / FPS:.6f}":
        raise ValueError("Containerdauer weicht von der Framezeitbasis ab")
    aac = tools.json_probe(video, "-select_streams", "a:0", "-show_packets",
                           "-show_entries", "packet=pts,dts,duration,side_data_list:packet_side_data",
                           log="output-aac-packets.json")["packets"]
    priming = aac[0]
    if (priming["pts"] != -1024 or priming["side_data_list"][0]["skip_samples"] != 1024
            or any(packet["pts"] != (i - 1) * 1024 or packet["pts"] != packet["dts"]
                   for i, packet in enumerate(aac))
            or any(packet["duration"] != 1024 for packet in aac[:-1])
            or aac[-1]["pts"] + aac[-1]["duration"] != audio_fields["duration_ts"]):
        raise ValueError("AAC-Priming, PTS-Raster oder Endpadding weicht ab")
    verify_video_stream(streams[0], sum(frames), extradata)
    actual = packets(tools, video, "output")
    if len(actual) != sum(frames) or any(b["dts"] - a["dts"] != TICK for a, b in zip(actual, actual[1:])):
        raise ValueError("Output-DTS-Grenze oder Framezahl fehlerhaft")
    offset = 0
    segments = []
    for path, length, label in zip((intro, master, outro), frames, ("intro", "master", "outro"), strict=True):
        verify_video_stream(tools.probe(path, label + "-ffprobe")["streams"][0], length, extradata)
        source = packets(tools, path, label)
        header_log = label + "-sps-pps-idr.log"
        tools.ffmpeg("-loglevel", "info", "-i", path, "-map", "0:v:0", "-c", "copy", "-frames:v", 1,
                     "-bsf:v", "trace_headers", "-f", "null", "-", log=header_log)
        trace = (tools.evidence / header_log).read_text()
        if not re.search(r"nal_unit_type\s+\d+ = 5\b", trace):
            raise ValueError("Erster Schnittzugriff ist kein IDR: " + label)
        verify_packets(source, actual[offset:offset + length], offset)
        first = actual[offset]
        segments.append({"label": label, "firstFrame": offset, "frames": length, "firstPts": first["pts"],
                         "firstDts": first["dts"], "packetsIdentical": True, "avcExtradataHash": extradata})
        offset += length
    tools.ffmpeg("-i", video, "-map", "0:v:0", "-map", "0:a:0", "-f", "null", "-", log="decode.log")
    return segments


def mux(tools, master, intro, outro, pcm, video, frames, *, language="deu"):
    # All streams share exactly the same AVCDecoderConfigurationRecord. Disable conversion
    # to Annex B so that even packet bytes can be checked against the master.
    body = tools.evidence / "body-video-only.mp4"
    tools.ffmpeg("-i", master, "-map", "0:v:0", "-c:v", "copy", "-video_track_timescale", 90000, body)
    paths = (intro, body, outro)
    concat = tools.evidence / "segments.ffconcat"
    concat.write_text("ffconcat version 1.0\n" + "".join(
        f"file {path.name}\nduration {length / FPS:.6f}\n"
        for path, length in zip(paths, frames, strict=True)
    ))
    tools.ffmpeg("-f", "concat", "-safe", 1, "-auto_convert", 0, "-i", concat,
                 "-f", "f32le", "-ar", RATE, "-ac", 2, "-i", pcm,
                 "-map", "0:v:0", "-map", "1:a:0", "-map_metadata", "-1",
                 "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-metadata:s:a:0", "language=" + language,
                 "-video_track_timescale", 90000, "-movflags", "+faststart", video)
    body.unlink()
