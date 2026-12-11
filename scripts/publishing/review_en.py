"""Generate and validate the images and browser-independent evidence for EN-C."""
import argparse
import json
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile, ZipInfo

import numpy as np
from PIL import Image, ImageDraw

from fan_control import checked_path, digest, read_json, write_json
from fan_control_en import ROOT, EN_B, MASTER, FILES, FRAMES, extract_frame, verify_text_files
from media import MediaTools

# Adjacent reviewed frames include the onset and release of modelling events.
BODY_FRAMES = [0,1948,4839,4969,6890,6891,8824,8825,8826,8988,8989,8990,9154,9155,9156,
               9464,9465,9466,15078,15079,15574,15575,15662,15663,20741,20742,20743,20744,
               20757,20891,26281,26282,26283,28937,28938,29023,29872,29873,29874,31321,
               31641,31861,32294,32424,33446,33447,33647,35018]


def png_frames(tools, source, frames, dest):
    dest.mkdir(exist_ok=True)
    for frame in sorted(set(frames)):
        extract_frame(tools,source,frame,dest/f"frame-{frame:05}.png")


def sheet(path, title, labels):
    columns = 2
    height = 345
    canvas = Image.new("RGB",(1160,26+height*((len(labels)+columns-1)//columns)),(10,25,36))
    draw = ImageDraw.Draw(canvas)
    draw.text((10,7),title,fill="white")
    for pos,(label,source) in enumerate(labels):
        x,y = 10+580*(pos%columns),28+height*(pos//columns)
        with Image.open(source) as image:
            image.thumbnail((560,315),Image.Resampling.LANCZOS)
            canvas.paste(image,(x,y))
        draw.text((x,y+318),label,fill="white")
    canvas.save(path,quality=93,optimize=True)


def verify_images(package, qa):
    video=package/"video.mp4"
    out=qa/"visual"
    out.mkdir(exist_ok=False)
    tools=MediaTools(out)
    master, delivered=out/"master",out/"package"
    limit=FRAMES[0]+FRAMES[1]
    boundaries=[0,75,148,149,150,151,152,limit-2,limit-1,limit,limit+1,limit+2,limit+600,sum(FRAMES)-1]
    png_frames(tools,MASTER,BODY_FRAMES,master)
    take=boundaries+[FRAMES[0]+n for n in (1948,8825,9155,15575,20743,26282,29023,29873,31321,33647)]
    png_frames(tools,video,take,delivered)
    def still(folder, n):
        return folder/f"frame-{n:05}.png"
    prior = EN_B/"encoded-hd"
    differences=[]
    for frame in BODY_FRAMES:
        with Image.open(still(master,frame)) as orig, Image.open(still(prior,frame)) as hd:
            if orig.size!=(1920,1080) or hd.size!=(1280,720):
                raise ValueError("Unexpected native master or reference resolution")
            rescaled=np.asarray(orig.convert("RGB").resize(hd.size,Image.Resampling.LANCZOS),dtype="int16")
            reference=np.asarray(hd.convert("RGB"),dtype="int16")
            mae=float(np.abs(rescaled-reference).mean())
            # Fractional-scale Chromium text and native FHD text rasterize
            # differently. Use RGB differences to prioritize paired inspection.
            differences.append({"frame":frame,"fhdToDecodedHdRgbMae":mae,
                                "prioritizeVisualCheck":frame!=0 and mae>3})
    same=[]
    for frame in take:
        n=frame-FRAMES[0]
        if n in BODY_FRAMES:
            with Image.open(still(master,n)) as source, Image.open(still(delivered,frame)) as result:
                if not np.array_equal(np.asarray(source),np.asarray(result)):
                    raise ValueError(f"Stream-copied image differs at package frame {frame}")
            same.append(frame)
    plan=read_json(qa/"timeline-and-captions.json")
    srt=str(package/"subtitles.srt").replace("\\","\\\\").replace("'","'\\''").replace(":", "\\:")
    for label, cue in (("body-opening",plan["captions"][0]),("body-formula",plan["captions"][106]),
                       ("funding",plan["captions"][232]),("funding-last",plan["captions"][-1])):
        ms=(cue["startMs"]+cue["endMs"])//2
        tools.ffmpeg("-ss",f"{ms/1000:.3f}","-copyts","-i",video,"-an",
                     "-vf",f"subtitles=filename='{srt}':force_style='FontSize=17,Outline=1,MarginV=15'",
                     "-frames:v",1,"-update",1,out/(label+".png"))
    ranges={"S01–S03":[0,1948,4839,4969,6890,6891],"S04-load":[8824,8825,8826,8988,8989,8990],
            "S04-feedback":[9154,9155,9156,9464,9465,9466],"S05":[15078,15079,15574,15575,15662,15663],
            "S06":[20741,20742,20743,20744,20757,20891],"S07":[26281,26282,26283],
            "S08":[28937,28938,29023,29872,29873,29874,31321],"S09":[31641,31861,32294,32424,33446,33447,33647,35018]}
    for i,(label,group) in enumerate(ranges.items(),1):
        sheet(out/f"master-{i:02}.jpg",f"{label} · native FHD master",[(f"Master f{n}",still(master,n)) for n in group])
    flagged = [row['frame'] for row in differences if row['prioritizeVisualCheck']]
    for i in range(0,len(flagged),4):
        sheet(out/f"resolution-comparison-{i//4+1:02}.jpg","FHD master and independently reviewed HD",
              [item for n in flagged[i:i+4] for item in ((f"FHD f{n}",still(master,n)),(f"HD f{n}",still(prior,n)))])
    sheet(out/"branding-early.jpg","Packaged intro and first teaching frames",
          [(f"Package f{n}",still(delivered,n)) for n in (0,75,148,149,150,151)])
    sheet(out/"branding-late.jpg","Packaged teaching outro cut",
          [(f"Package f{n}",still(delivered,n)) for n in (limit-2,limit-1,limit,limit+1,limit+600,sum(FRAMES)-1)])
    sheet(out/"captions.jpg","External SRT rendered in libass",
          [(label,out/(label+".png")) for label in ("body-opening","body-formula","funding","funding-last")])
    report={"nativeFhdFrames":differences,"decodedPackageMatchesMasterFrames":same,
            "brandingBoundaryFrames":boundaries,"externalSrtLibassFrames":4,
            "humanPlayerAndScreenReaderReview":"pending"}
    write_json(out/"media-images.json",report)
    return report


def reproducibility(package, repeated):
    def contents(p):
        return {f.name:digest(f) for f in p.iterdir() if f.is_file()}
    left,right=contents(package),contents(repeated)
    if left!=right or set(left)!=FILES:
        raise ValueError(f"Rebuild diverges: {[key for key,sha in left.items() if right.get(key)!=sha]}")
    return {"package":str(package),"repeatedBuild":str(repeated),"allNineByteIdentical":True,"hashes":left}


def archive(package, target):
    if target.exists() or target.is_symlink() or set(p.name for p in package.iterdir())!=FILES:
        raise ValueError("Expected the nine release files and a new ZIP path.")
    candidate=target.with_suffix(".tmp")
    with ZipFile(candidate,"x",compression=ZIP_STORED) as out:
        for name in sorted(FILES):
            info = ZipInfo(name,date_time=(2026,12,11,0,0,0))
            out.writestr(info,(package/name).read_bytes())
    with ZipFile(candidate) as out:
        if out.testzip() is not None or any(out.read(name)!=(package/name).read_bytes() for name in FILES):
            raise ValueError("ZIP CRC or byte checks failed.")
    # Claim the final path without allowing another build's ZIP to be overwritten.
    target.hardlink_to(candidate)
    candidate.unlink()
    return {"path":str(target),"sha256":digest(target),"files":len(FILES),"bytes":target.stat().st_size,"crc":"passed"}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package",type=Path,required=True)
    parser.add_argument("--repeat",type=Path)
    parser.add_argument("--zip",type=Path)
    parser.add_argument("--images",action="store_true")
    args=parser.parse_args()
    package=checked_path(args.package.absolute(),ROOT,directory=True)
    qa=checked_path(package.with_name(package.name+"-qa"),ROOT,directory=True)
    report=verify_text_files(package,read_json(qa/"timeline-and-captions.json"))
    if args.images:
        image_check=verify_images(package,qa)
        print(f"{len(image_check['nativeFhdFrames'])} native master frames; {len(image_check['decodedPackageMatchesMasterFrames'])} decoded package identities.")
    if args.repeat:
        repeat=checked_path(args.repeat.absolute(),ROOT,directory=True)
        report["reproducibility"]=reproducibility(package,repeat)
    if args.zip:
        target=args.zip.absolute()
        checked_path(target.parent,ROOT,directory=True)
        report["zip"]=archive(package,target)
    write_json(qa/"delivery-verification.json",report)
    print(json.dumps(report,indent=2))


if __name__=="__main__":
    main()
