#!/bin/sh
# Makes public/video/table.mp4, the silent loop in "How it works", from the phone
# video in .revamp-assets/ (not in git, the repo is public). Then run photos.py.
# Needs a Mac (avconvert turns iPhone HDR into normal color) and ffmpeg.
# Sound, location and every other bit of metadata are dropped.
set -e
cd "$(dirname "$0")/.."
SRC=.revamp-assets/IMG_1448.MOV
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
mkdir -p public/video
avconvert --source "$SRC" --preset Preset1280x720 --output "$TMP/sdr.mov" >/dev/null

# It is one continuous shot. Play 16.3s to 20.7s, fade back to 7.0s, and run up to
# 16.3s again, so the end of the loop meets its own beginning with no jump.
ffmpeg -v error -y -i "$TMP/sdr.mov" -filter_complex "
  [0:v]fps=30,crop=720:900:0:200,split[x][y];
  [x]trim=16.3:20.7,setpts=PTS-STARTPTS,settb=1/30[a];
  [y]trim=7.0:16.3,setpts=PTS-STARTPTS,settb=1/30[b];
  [a][b]xfade=transition=fade:duration=0.6:offset=3.8,format=yuv420p[v]" \
  -map "[v]" -an -map_metadata -1 -c:v libx264 -preset veryslow -profile:v high -crf 28 -movflags +faststart public/video/table.mp4

# The still shown before it plays is the loop's first frame, so the handoff is invisible.
ffmpeg -v error -y -i public/video/table.mp4 -frames:v 1 .revamp-assets/table.png
