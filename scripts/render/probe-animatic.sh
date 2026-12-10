#!/usr/bin/env bash
# Diagnostic only; safe wrapper performs all rendering. Run via bash, no execute bit needed.
set -euo pipefail
item="$1"
name="${item%%:*}"; range="${item#*:}"
profile=fan-animatic-hd; variant=normal
case "$name" in s03-wrap|s05-high|s06-zoom|s07-mcu|s09-normalized) profile=fan-animatic-fhd; variant=long;; esac
case "$name" in *-fhd-long) profile=fan-animatic-fhd; variant=long;; *-fhd) profile=fan-animatic-fhd; variant=normal;; *-hd-long) profile=fan-animatic-hd; variant=long;; esac
dest="out/fan-animatic-ci/$name"
mkdir -p "$dest" "out/render-jobs/$profile"
target="out/render-jobs/$profile/$name.mp4"
npm run render:episode -- --composition FanControlEpisode01Animatic --profile "$profile" --props "fixtures/fan-episode-$variant.json" --out "$target" --frames "$range" --gl swangle --concurrency 2 2>&1 | tee "$dest/render.log"
ffprobe -v error -show_streams -show_format -of json "$target" > "$dest/ffprobe.json"
ffmpeg -v error -xerror -i "$target" -f null -
last=$((${range#*-}-${range%-*}))
node -e 'const fs=require("node:fs"),p=JSON.parse(fs.readFileSync(process.argv[1])),v=p.streams.find(s=>s.codec_type==="video"),fhd=process.argv[2]==="fan-animatic-fhd"; if(!v||v.width!==(fhd?1920:1280)||v.height!==(fhd?1080:720)||v.r_frame_rate!=="30/1"||Number(v.nb_frames)!==Number(process.argv[3])) process.exit(1)' "$dest/ffprobe.json" "$profile" "$((last+1))"
ffmpeg -v error -i "$target" -vf "select='eq(n,0)+eq(n,$last)'" -fps_mode vfr "$dest/still-%02d.png"
ffmpeg -v error -i "$target" -vf "select='eq(n,0)+eq(n,$last)',hue=s=0" -fps_mode vfr "$dest/still-gray-%02d.png"
test -s "$target.provenance.json"
node -e 'const fs=require("node:fs"),crypto=require("node:crypto"); const p=process.argv[1],j=JSON.parse(fs.readFileSync(p+".provenance.json")); if(j.schemaVersion!==1 || j.outputSha256!==crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex") || j.inputs.gitCommit!==process.argv[2] || j.inputs.job.publicationAuthorized!==false || j.inputs.job.artifactRole!=="diagnostic") process.exit(1)' "$target" "$(git rev-parse HEAD)"
cp "$target" "$target.provenance.json" "$dest/"


# Small preview evidence from ACTUAL generated PNGs, not extra renders.
# Bound log volume; the untouched original/color/gray PNGs remain in artifacts.
case "$name" in
  c34-s01-rig-hd-long|c34-s02-wiring-fhd-long|c34-s02-moment-fhd-long|c34-s03-first-freeze-fhd-long|c34-s03-ask-fhd-long|c34-s06-negative-fhd-long|c34-s06-band-reveal|c34-s06-peaks-fhd-long|c34-s06-tradeoff-fhd-long|c34-s07-old-hd-long|c34-s07-delta-fhd-long|c34-s07-new-fhd-long|c34-s07-mcu-hd|c34-s07-mcu-fhd-long|c34-s07-mcu-hd-long|c34-s07-mcu-fhd|c34-s08-return-fhd-long|c34-s08-aw|c34-s09-summary-final)
    # JPEG thumbnails are only a reading aid. Native-size PNG originals are retained.
    for still in "$dest/still-02.png" "$dest/still-gray-02.png"; do
      preview="$dest/$(basename "$still" .png)-preview.jpg"
      ffmpeg -v error -i "$still" -vf "scale=960:-1" -frames:v 1 -q:v 5 "$preview"
      label="$name/$(basename "$still")"
      # Record only small images, as bounded line fragments suitable for log readers.
      if [ "$(wc -c < "$preview")" -le 90000 ]; then
        echo "C34_STILL_BEGIN:$label"
        base64 -w 2048 "$preview" | sed 's/^/C34_STILL_DATA:/'
        echo
        echo "C34_STILL_END:$label"
      fi
    done
    ;;
esac
