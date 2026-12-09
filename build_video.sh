#!/usr/bin/env bash
# build_video.sh — rebuilds video.mp4 + keyframes.jpg for the Astral Age entry.
# Run on this machine (needs the stickman-animator skill, Playwright + Chromium,
# ffmpeg, and /opt/hatch/bin/tts). The video was made with this exact pipeline.
set -e
cd "$(dirname "$0")"

# 1. Narration (English, voice avocado_v2:TruthTeller) — one wav per shot,
#    placed at each shot's start, mixed over an original synth-pad bed.
#    (Segments + pad already live in ../work/; regenerate with:
#      /opt/hatch/bin/tts --text "$(cat narration/sN.txt)" --voice avocado_v2:TruthTeller \
#        --language en --format wav --output narration/sN.wav)
#    Pad: four 15s sine chords (Am9 / Fmaj7 / Cmaj7 / G6) with tremolo + echo,
#    synthesized with ffmpeg — no borrowed music. Mixed to audio/mix.wav (60s).

# 2. Render the 60s vertical video (720x1280, 30fps) from scene.js and mux audio.
PYTHONPATH=/home/hatch/.local/lib/python3.12/site-packages python3 \
  ~/workspace/custom-skills/stickman-animator/scripts/render.py \
  --scene scene.js --out video.mp4 --w 720 --h 1280 --fps 30 --crf 20 \
  --audio ../work/audio/mix.wav

# 3. Make the 8-still sheet exactly as RULES.txt specifies.
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4)
for i in 0 1 2 3 4 5 6 7; do
  T=$(awk -v i=$i -v d="$D" 'BEGIN { printf "%.3f", (i + 0.5) * d / 8 }')
  ffmpeg -v error -y -ss "$T" -i video.mp4 -frames:v 1 \
    -vf "scale=248:441:force_original_aspect_ratio=decrease,pad=248:441:(ow-iw)/2:(oh-ih)/2:black" still-$i.png
done
ffmpeg -v error -y -i still-%d.png -vf "tile=4x2:padding=4:color=black" -frames:v 1 -q:v 3 keyframes.jpg
rm -f still-*.png

ffprobe -v error -show_entries format=duration,size \
  -show_entries stream=codec_name,codec_type,width,height \
  -of default=noprint_wrappers=1 video.mp4
ls -la video.mp4 keyframes.jpg
