#!/usr/bin/env bash
# Build the animated cover from the generated clip in media/hero-source.mp4.
# The clip was made with Higgsfield from media/cover-art.png. Type is set here.
# media/hero-type.png is the transparent title layer.
set -euo pipefail
TYPE=${1:-media/hero-type.png}
ffmpeg -y -loglevel error -i media/hero-source.mp4 -i "$TYPE" \
  -filter_complex "[0:v][1:v]overlay=0:0,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1,fps=12,scale=1200:-2:flags=lanczos[v]" \
  -map "[v]" -c:v libwebp_anim -loop 0 -q:v 62 -compression_level 4 -an plates/hero.webp
ffmpeg -y -loglevel error -i media/hero-source.mp4 -i "$TYPE" -filter_complex "[0:v][1:v]overlay=0:0[v]" \
  -map "[v]" -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart -an plates/hero.mp4
