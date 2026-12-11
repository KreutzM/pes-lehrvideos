#!/usr/bin/env python3
"""Build a local English publishing candidate from the pinned EN-C render."""
import argparse
import base64
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
import time
import wave

import numpy as np

from audio import build_pcm, compare, decode_pcm, loudness, verify_audio
from fan_control import checked_path, digest, read_json, reserve_output, verify_hash, write_json
from media import MediaTools, RATE, SAMPLES_PER_FRAME, encode_card, mux, verify_mux, verify_video_stream

ROOT = Path(__file__).resolve().parents[2]
SOURCES = ROOT / "docs/episodes/fan-control-01/en"
EN_B = ROOT / "out/en-b"
EN_C = ROOT / "out/en-c"
MASTER = ROOT / "out/render-jobs/fan-en-master/fan-control-en-fachmaster-kandidat.mp4"
HD = ROOT / "out/render-jobs/fan-en-production-review-hd/fan-control-en-hd-review.mp4"
BODY = 35019
FRAMES = (150, BODY, 1140)
BODY_SRT = EN_B / "audio/episode.en.srt"
MASTER_PROPS = EN_B / "audio/props.json"
FUNDING = EN_C / "funding"
REQUEST = SOURCES / "tts-requests.json"
OLD_FUNDING = ROOT / "public/assets/audio/timer-pwm-01-en/foerderhinweis.wav"
THUMBNAIL_FRAME = 1948
THUMBNAIL_CROP = "520:588:256:144"
PINS = {
    HD: "b1040d9b987b3a12d2986b01d33808b2d9f9c86603a33ec61f9af62cb1f94f41",
    Path(str(HD)+".provenance.json"): "fb1c14ad3480f4759f203a878e5e2acf8fba636672ffa584f44f86b5d5eecec6",
    BODY_SRT: "f66698a5decc508d026f7e9d54670c59d4fc7c794ba6b710f08aa1229a0cbed0",
    MASTER_PROPS: "ece6b9ee8d69afdbe8c38e82c6624cf6a72e52ddccbf92589a8c1733d173171b",
    EN_B / "audio/evidence.json": "af77f7c2b42ce1e1b6308d30c667b7136e873a94249a60a729aff0121a6c7726",
    OLD_FUNDING: "0eaeffcef163b1ccb62653d047cfbbd8f2a07e970f705172e42824d794582797",
    ROOT / "public/assets/branding/inclulearn-ai_dark.svg": "662d30d21d7235d806276f64fef2bae5934d08fa44a6a549c8ddda0d79392d73",
    ROOT / "public/assets/branding/thm-logo.png": "73123af53f41c0eb3f1d2e599e6c41bf0181e8b440a90aab557b45c631aab7e1",
    ROOT / "public/assets/branding/eu-cofunded-en-horizontal-negative.png": "aaffa0627540898b020cff68caa0f342c355f49cea238664766c936dea0451fd",
}
FILES = {"video.mp4", "subtitles.srt", "thumbnail.jpg", "description.txt", "chapters.txt",
         "youtube.json", "transcript.html", "release-checklist.md", "checksums.sha256"}


def require_pins(pins):
    for path, sha in pins.items():
        verify_hash(checked_path(path, ROOT), sha)


def master_inputs():
    sidecar = checked_path(Path(str(MASTER)+".provenance.json"), ROOT)
    record = read_json(sidecar)
    job = record["inputs"]["job"]
    fields = {"frameCount": BODY, "frameStart": 0, "frameEnd": BODY-1, "width": 1920, "height": 1080,
              "scale": 1, "fps": 30, "locale": "en", "profile": "fan-en-master", "gl": "angle-egl",
              "concurrency": 4, "publicationAuthorized": False, "artifactRole": "master-candidate",
              "isProduction": False, "composition": "FanControlEpisode01D2EnMaster"}
    if (any(job[key] != value for key, value in fields.items()) or job["d2Narration"]["synthetic"]
            or job["d2Narration"]["srtSha256"] != PINS[BODY_SRT]
            or len(job["d2Narration"]["intervals"]) != 46 or len(job["d2Narration"]["audio"]) != 17
            or not record["checks"]["webgl"] or any("radeonsi" not in row["renderer"] for row in record["checks"]["webgl"])):
        raise ValueError("The native English master does not match the authorized render contract.")
    captured = {ROOT / row["path"]: row["sha256"] for row in record["inputs"]["files"]}
    required = {path: PINS[path] for path in (HD, Path(str(HD)+".provenance.json"), BODY_SRT, MASTER_PROPS, EN_B/"audio/evidence.json")}
    if any(captured.get(p) != sha for p, sha in required.items()):
        raise ValueError("Reviewed inputs are not bound to the master.")
    billing = {p: sha for p, sha in captured.items() if p.name.endswith(".billing.json")}
    if len(billing) != 17:
        raise ValueError("Expected 17 receipt fingerprints in the master sidecar.")
    sources = {row["path"]: {**row, "resolved": ROOT / row["path"]} for row in job["d2Narration"]["audio"]}
    pins = {**PINS, **billing, MASTER: record["outputSha256"], sidecar: digest(sidecar)}
    for entry in sources.values():
        pins[entry["resolved"]] = entry["sha256"]
    require_pins(pins)
    return record, job, sources, pins


def pcm24(path):
    with wave.open(str(path)) as f:
        if (f.getframerate(), f.getnchannels(), f.getsampwidth(), f.getcomptype()) != (24000, 1, 2, "NONE"):
            raise ValueError("Expected 24 kHz mono signed 16-bit PCM.")
        samples = np.frombuffer(f.readframes(f.getnframes()), dtype="<i2")
    clipped = int(np.count_nonzero((samples == 32767) | (samples == -32768)))
    return len(samples), clipped


def prepare_funding(tools, pins):
    manifest = FUNDING / "raw/manifest.json"
    alignment = FUNDING / "whisperx-words.json"
    take, = read_json(manifest)["passages"]
    request, = [r for r in read_json(REQUEST)["requests"] if r["id"] == "en-funding" and r["optional"]]
    body_sha = "a3d16f9e2ecc03557d0dc1a0328475f86805942069b7473ad298cc855ec07907"
    text_sha = "2b50b0bac8da4ce90852717b18bd93514368bbb55285e5c2569c58bf4d3f947d"
    if (take["id"] != "en-funding" or take["slot"] != "en-funding" or take["file"] != f"en-funding-{take['audioHash']}.wav"
            or take["text"] != request["body"]["input"] or take["bodySha256"] != body_sha
            or request["bodySha256"] != body_sha or request["textSha256"] != text_sha
            or hashlib.sha256(take["text"].encode()).hexdigest() != text_sha):
        raise ValueError("Funding selection does not match the authorized request.")
    raw = checked_path(manifest.parent / take["file"], ROOT)
    verify_hash(raw, take["audioHash"])
    audit = EN_B / "audit"
    attempt, result, bill = audit / "en-funding.attempt.json", audit / "en-funding.result.json", audit / "en-funding.billing.json"
    a, r, b = [read_json(p) for p in (attempt, result, bill)]
    attempts = sorted(audit.glob("*.attempt.json"))
    if (len(attempts) != 18 or a["slot"] != "en-funding" or (a["bodySha256"], a["textSha256"]) != (body_sha,text_sha)
            or r["status"] != 200 or r["error"] is not None or r["duration"] != take["duration"]
            or r["audioHash"] != take["audioHash"] or r["file"] != take["file"] or r["generationId"] != b["generationId"]
            or b["provider"] != "Google AI Studio" or not 0 < b["confirmedUsd"] <= .7731075):
        raise ValueError("Funding request ledger or billing does not match.")
    words = read_json(alignment)
    if (words["identity"]["audioHash"] != take["audioHash"] or words["identity"]["text"] != take["text"]
            or len(words["words"]) != 59 or not words["asr"]):
        raise ValueError("The newly measured alignment does not match the funding WAV.")
    count, clipped = pcm24(raw)
    if clipped or count != round(24000*take["duration"]):
        raise ValueError("New funding original has clipped samples or a duration mismatch.")
    original = loudness(tools, raw, "funding-original")
    gain = round(-19.3-original["lufs"], 3)
    normalized = tools.evidence / "funding-normalized.en.wav"
    tools.ffmpeg("-i", raw, "-af", f"volume={gain}dB", "-c:a", "pcm_s16le", normalized)
    after = loudness(tools, normalized, "funding-normalized")
    if pcm24(normalized) != (count,0) or not -20 <= after["lufs"] <= -18 or after["truePeak"] > -2.5:
        raise ValueError("Funding normalized PCM length or levels are invalid.")
    total = round(.2268925+b["confirmedUsd"],7)
    report = {"original":original, "normalized":after, "normalizationGainDb":gain, "durationSeconds":take["duration"],
              "rawClippedSamples":clipped, "samples24k":count, "audioHash":take["audioHash"],
              "normalizedSha256":digest(normalized), "alignmentSha256":digest(alignment), "generationId":b["generationId"],
              "fundingUsd":b["confirmedUsd"], "totalUsd":total, "remainingUsd":round(1-total,7),
              "paidAttempts":len(attempts)}
    for path in (raw, manifest, alignment, attempt, result, bill, REQUEST):
        pins[path] = digest(checked_path(path, ROOT))
    pins[normalized] = report["normalizedSha256"]
    return normalized, alignment, report


def still(tools, composition, target, frame, props=None):
    empty = tools.evidence / "render.env"
    if not empty.exists():
        empty.write_text("", encoding="utf-8")
    options = [] if props is None else ["--props", props]
    tools.run(ROOT/"node_modules/.bin/remotion", "still", composition, target,
              f"--frame={frame}", "--image-format="+("jpeg" if target.suffix==".jpg" else "png"),
              "--gl=angle-egl", "--is-production=false", "--bundle-cache=false", "--env-file="+str(empty),
              *options,log=target.stem+"-remotion.log")


def extract_frame(tools, source, frame, target, *filters):
    # Round down to the microsecond so a frame on the exact boundary is retained.
    seconds = (frame*1000000//30)/1000000
    tools.ffmpeg("-ss", f"{seconds:.6f}", "-i", source, "-frames:v", 1, *filters, target)


def create_thumbnail(tools, package):
    crop = tools.evidence / "thumbnail-master-crop.png"
    extract_frame(tools, MASTER, THUMBNAIL_FRAME, crop, "-vf", "crop="+THUMBNAIL_CROP)
    props = tools.evidence / "thumbnail-props.json"
    write_json(props, {"artwork":"data:image/png;base64,"+base64.b64encode(crop.read_bytes()).decode()})
    thumbnail = package / "thumbnail.jpg"
    still(tools,"FanPublishingThumbnailEn",thumbnail,0,props)
    stream = tools.json_probe(thumbnail,"-show_streams",log="thumbnail-ffprobe.json")["streams"][0]
    if (stream["codec_name"],stream["width"],stream["height"]) != ("mjpeg",1280,720):
        raise ValueError("Thumbnail must be a 1280 × 720 JPEG.")
    tools.ffmpeg("-i", thumbnail, "-frames:v", 1, "-vf", "scale=320:180", tools.evidence/"thumbnail-mobile.png")


def master_audio_verification(tools, plan):
    def packets(path,label):
        return tools.json_probe(path,"-select_streams","a:0","-show_packets","-show_data_hash","sha256",
                                "-show_entries","packet=pts,dts,duration,size,flags,data_hash",
                                log=label+"-aac-packets.json")["packets"]
    master, hd = packets(MASTER,"master"), packets(HD,"review")
    pcm_master, pcm_hd = decode_pcm(tools, MASTER), decode_pcm(tools, HD)
    if (len(pcm_master)!=len(pcm_hd) or len(master)!=len(hd)
            or any((a["pts"],a["dts"],a["duration"])!=(b["pts"],b["dts"],b["duration"])
                   for a,b in zip(master,hd,strict=True))):
        raise ValueError("AAC durations or packet timing differ from the independently reviewed HD cut.")
    equal_pcm = np.array_equal(pcm_master,pcm_hd)
    evidence = {"aacPackets":len(master),"equalAacPackets":sum(a==b for a,b in zip(master,hd,strict=True)),
        "decodedPcmSamplesPerChannel":len(pcm_master),"equalDecodedFloatPcm":bool(equal_pcm),
        "decodedMasterPcmSha256":hashlib.sha256(pcm_master.tobytes()).hexdigest(),
        "decodedReviewPcmSha256":hashlib.sha256(pcm_hd.tobytes()).hexdigest()}
    if not equal_pcm:
        measurements=[]
        for clip in plan["audio"]:
            start, end = [clip[k]*SAMPLES_PER_FRAME for k in ("start","end")]
            row = compare(pcm_hd,pcm_master,start,end)
            if row.get("lagSamples")!=0 or row.get("correlation",0)<.999 or abs(row.get("levelDeltaDb",1))>.1:
                raise ValueError("English master speech differs from the EN-B review: "+clip["id"])
            measurements.append({"id":clip["id"],**row})
        evidence["clipComparison"]=measurements
    write_json(tools.evidence/"master-review-audio.json",evidence)
    tools.ffmpeg("-i",MASTER,"-map","0:v:0","-map","0:a:0","-f","null","-",log="master-full-decode.log")
    return evidence


class Transcript(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.rows = []
        self.active = None
        self.text = ""
        self.started_text = False
        self.main = False
        self.nav_links = []
        self.nav = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag=="html":
            self.lang = attrs.get("lang")
        if tag=="main" and attrs.get("id")=="content":
            self.main = True
        if tag=="nav":
            self.nav = True
        if tag=="p" and attrs.get("class") in ("speech","visual","pause"):
            self.active = {"type":attrs["class"],"id":attrs.get("data-id")}
            self.text = ""
            self.started_text = False
        if tag=="a" and self.nav:
            self.nav_links.append(attrs.get("href"))
        if tag=="a" and self.active:
            self.active["link"] = attrs.get("href")
        if tag=="br" and self.active:
            self.started_text = True

    def handle_endtag(self, tag):
        if tag=="nav":
            self.nav = False
        if tag=="p" and self.active:
            self.rows.append({**self.active,"text":self.text})
            self.active = None

    def handle_data(self, data):
        if self.active and self.started_text:
            self.text += data


def package_files(package, plan, metadata_path, video_sha):
    metadata = read_json(metadata_path)
    description = (SOURCES/"publishing-description.en.txt").read_text().rstrip()
    description += "\n\n"+plan["chapters"]+"\n\n"+" ".join(metadata["hashtags"])+"\n"
    if not 0 < len(metadata["title"]) <= 100 or len(description.encode()) > 5000:
        raise ValueError("Title or description exceeds the YouTube bounds.")
    captions = package/"subtitles.srt"
    captions.write_text(plan["srt"],encoding="utf-8")
    (package/"chapters.txt").write_text(plan["chapters"]+"\n",encoding="utf-8")
    (package/"transcript.html").write_text(plan["transcript"],encoding="utf-8")
    (package/"description.txt").write_text(description,encoding="utf-8")
    shutil.copyfile(SOURCES/"release-checklist.en.md",package/"release-checklist.md")
    write_json(package/"youtube.json",{
        **{key:value for key,value in metadata.items() if key not in ("status","aiGeneratedAudioPlanned")},
        "status":"local EN-C candidate", "variant":"d2-en-inklulearn", "aiGeneratedAudio":True, "playlists":[],
        "privacyStatus":"private", "publicationStatus":"draft","publicationAuthorized":False,
        "manifest":str(REQUEST.relative_to(ROOT)), "manifestSha256":digest(REQUEST),
        "metadataSha256":digest(metadata_path),"description":description, "videoSha256":video_sha,
        "subtitlesSha256":digest(captions),"sourceSubtitlesSha256":PINS[BODY_SRT],"thumbnailFile":"thumbnail.jpg",
        "durationSeconds":sum(FRAMES)/30,"captionCount":len(plan["captions"]),
    })
    files = sorted(package.iterdir())
    if {p.name for p in files}!=FILES-{"checksums.sha256"}:
        raise ValueError("Unexpected publishing files.")
    (package/"checksums.sha256").write_text("".join(f"{digest(p)}  {p.name}\n" for p in files))


def verify_text_files(package, plan):
    entries = {}
    for line in (package/"checksums.sha256").read_text().splitlines():
        sha,name = line.split("  ",1)
        if name in entries or name not in FILES-{"checksums.sha256"}:
            raise ValueError("Unexpected checksum entry.")
        entries[name] = sha
    if set(entries)!=FILES-{"checksums.sha256"} or {p.name for p in package.iterdir()}!=FILES:
        raise ValueError("The checksum manifest or package inventory is incomplete.")
    for name, sha in entries.items():
        verify_hash(package/name,sha)
    parser = Transcript()
    parser.feed((package/"transcript.html").read_text())
    exact = [{"type":row["type"],"id":row["id"],"link":f"video.mp4#t={row['startMs']/1000:.3f}","text":row["text"]}
             for row in plan["events"]]
    if (parser.lang!="en" or not parser.main or parser.rows!=exact or parser.nav_links!=["#"+m["id"] for m in plan["marks"]]
            or sum(r["type"]=="visual" for r in parser.rows)!=84 or sum(r["type"]=="speech" for r in parser.rows)!=77
            or sum(r["type"]=="pause" for r in parser.rows)!=7):
        raise ValueError("Published accessible transcript differs from the exact English events.")
    def time_ms(value):
        h,m,s,ms = map(int,re.split("[:,]",value))
        return 3600000*h+60000*m+1000*s+ms
    def srt(path):
        result=[]
        for i, block in enumerate(path.read_text().strip().split("\n\n"),1):
            number, stamp, *lines = block.split("\n")
            start,end = map(time_ms,stamp.split(" --> "))
            if int(number)!=i or not lines or len(lines)>2 or max(map(len,lines))>42 or len(" ".join(lines))*1000>(end-start)*24:
                raise ValueError("Invalid SRT formatting")
            result.append((start,end,lines))
        if any(a[1]>b[0] for a,b in zip(result,result[1:])):
            raise ValueError("Overlapping cues")
        return result
    body, mixed = srt(BODY_SRT),srt(package/"subtitles.srt")
    if (len(body)!=232 or [(a+5000,b+5000,text) for a,b,text in body]!=mixed[:232]
            or len(mixed[232:])!=plan["fundingCueCount"] or mixed[232][0] < plan["fundingStartMs"]
            or mixed[-1][1] > plan["fundingStartMs"]+plan["fundingSamples"]/48):
        raise ValueError("The package does not preserve the approved teaching subtitles at +5 s.")
    return {"bodyCues":len(body), "fundingCues":len(mixed)-len(body), "maxCps":max(len(" ".join(t))*1000/(b-a) for a,b,t in mixed),
            "imageDescriptions":84,"speechParagraphs":77,"thinkingPauses":7,"chapterCount":len(plan["marks"])}


def build(output, *, reproduce=False):
    started = time.monotonic()
    record, job, sources, pins = master_inputs()
    checked_path(ROOT/"out",ROOT,directory=True)
    (ROOT/"out/publishing").mkdir(exist_ok=True)
    qa = reserve_output(ROOT,output)
    stage = qa/"package-stage"
    stage.mkdir()
    tools = MediaTools(qa)
    metadata = SOURCES/"publishing-metadata.en.json"
    visuals = SOURCES/"visual-descriptions.en.txt"
    source_files = [metadata,visuals,SOURCES/"publishing-description.en.txt",SOURCES/"release-checklist.en.md",
                    Path(__file__),Path(__file__).with_name("editorial-en.ts"),Path(__file__).with_name("editorial.ts"),
                    Path(__file__).with_name("audio.py"),Path(__file__).with_name("media.py")]
    for path in source_files:
        pins[path] = digest(checked_path(path, ROOT))
    # The design and logo bytes used for cards are also recorded by the master.
    for row in record["inputs"]["files"]:
        if row["path"] in ("package.json","package-lock.json","remotion.config.ts") or row["path"].startswith("src/"):
            pins[ROOT/row["path"]] = row["sha256"]
    require_pins(pins)
    funding, alignment, funding_log = prepare_funding(tools,pins)
    write_json(qa/"funding-verification.json",funding_log)
    plan_file = qa/"timeline-and-captions.json"
    tools.run("node","--experimental-strip-types",Path(__file__).with_name("editorial-en.ts"),
              MASTER_PROPS,BODY_SRT,alignment,funding_log["samples24k"]*2,visuals,metadata,plan_file,log="editorial.log")
    plan = read_json(plan_file)
    (qa/"funding.en.srt").write_text(plan["standalone"],encoding="utf-8")
    if ([{k:v for k,v in c.items() if k!="gainDb"} for c in plan["audio"]]!=job["d2Narration"]["intervals"]
            or (plan["introFrames"],plan["outroStart"]-plan["introFrames"],plan["outroFrames"])!=FRAMES):
        raise ValueError("The body cut or branding times differ from the approved render.")
    master_stats = {} if reproduce else master_audio_verification(tools,plan)
    extradata = tools.probe(MASTER,"master-ffprobe")["streams"][0]["extradata_hash"]
    verify_video_stream(read_json(qa/"master-ffprobe.json")["streams"][0],BODY,extradata)
    cards=[]
    for role, length in (("Intro",FRAMES[0]),("Outro",FRAMES[-1])):
        first, last = qa/(role.lower()+"-first.png"),qa/(role.lower()+"-last.png")
        still(tools,"FanPublishing"+role+"En",first,0)
        still(tools,"FanPublishing"+role+"En",last,length-1)
        if digest(first)!=digest(last):
            raise ValueError("The static branding card changes over its displayed duration.")
        card = qa/(role.lower()+".mp4")
        encode_card(tools,first,card,length)
        verify_video_stream(tools.probe(card,role.lower()+"-ffprobe")["streams"][0],length,extradata)
        cards.append(card)
    create_thumbnail(tools,stage)
    print("Branding and English transcript ready. Encoding the continuous AAC track and copying AVC packets.",flush=True)
    pcm_path = qa/"mix.f32le"
    pcm = build_pcm(tools,pcm_path,sources,plan["audio"],funding,plan,-10*np.log10(2))
    video = stage/"video.mp4"
    mux(tools,MASTER,*cards,pcm_path,video,FRAMES,language="eng")
    mix_report = verify_audio(tools,MASTER,video,pcm,plan,normalize_lag=True)
    del pcm
    pcm_path.unlink()
    levels = {"program":loudness(tools,video,"package-program"),
              "body":loudness(tools,video,"package-body",5,BODY/30),
              "funding":loudness(tools,video,"package-funding",plan["fundingStartMs"]/1000,funding_log["durationSeconds"])}
    if (levels["program"]["truePeak"] > -2 or any(not -20<=levels[name]["lufs"]<=-18 for name in ("body","funding"))
            or abs(levels["funding"]["lufs"]-levels["body"]["lufs"])>1):
        raise ValueError(f"Package loudness is outside approval range: {levels}")
    write_json(qa/"audio-verification.json",{**mix_report,"loudness":levels})
    segments = verify_mux(tools,MASTER,*cards,video,FRAMES)
    if read_json(qa/"output-ffprobe.json")["streams"][1].get("tags",{}).get("language")!="eng":
        raise ValueError("The English AAC language tag is missing.")
    output_hash = digest(video)
    package_files(stage,plan,metadata,output_hash)
    text_report = verify_text_files(stage,plan)
    require_pins(pins)
    write_json(qa/"video.mp4.provenance.json",{
        "schemaVersion":1,"artifactRole":"local-publishing-draft","publicationAuthorized":False,"locale":"en",
        "builderCommit":tools.run("git","rev-parse","HEAD").decode().strip(),"masterCommit":record["inputs"]["gitCommit"],
        "versions":{name:tools.run(name,"-version" if name.startswith("ff") else "--version").decode().splitlines()[0]
                    for name in ("ffmpeg","ffprobe","node")},
        "remotion":read_json(ROOT/"node_modules/remotion/package.json")["version"],
        "chromium":record["inputs"]["tools"]["browser"],"segments":segments,
        "inputs":{str(p.relative_to(ROOT)):sha for p,sha in sorted(pins.items())},"outputs":{p.name:digest(p) for p in sorted(stage.iterdir())},
        "videoSha256":output_hash,"durationInFrames":sum(FRAMES),"durationSeconds":sum(FRAMES)/30,
        "masterAudio":master_stats,"levels":levels,"text":text_report,"funding":funding_log,
        "thumbnail":{"frame":THUMBNAIL_FRAME,"crop":THUMBNAIL_CROP,"sourceCropSha256":digest(qa/"thumbnail-master-crop.png")},
        "audio":{"aac":"new continuous 256 kbps stereo AAC from approved PCM clips",
                 "introOffsetSamples":mix_report["introOffsetSamples"],"fundingOffsetSamples":plan["outroStart"]*SAMPLES_PER_FRAME},
        "elapsedSeconds":round(time.monotonic()-started,2),
    })
    output.mkdir(exist_ok=False)
    stage.rename(output)
    print(f"Package {output} ({output_hash}) · QA {qa}",flush=True)


if __name__=="__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--output",type=Path,required=True)
    args.add_argument("--reproduce",action="store_true",help="Rebuild the package from the same verified master.")
    cli = args.parse_args()
    if Path.cwd()!=ROOT:
        args.error("Run from the existing English builder worktree.")
    build(cli.output.absolute(),reproduce=cli.reproduce)
