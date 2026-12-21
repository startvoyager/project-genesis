#!/usr/bin/env bash
# Encode the schooling film from frames written by `node atlas/school.mjs`.
set -euo pipefail
ffmpeg -y -loglevel error -framerate 30 -i /tmp/school/%04d.jpg \
  -c:v libx264 -preset veryfast -crf 22 -pix_fmt yuv420p -movflags +faststart plates/school.mp4
ffmpeg -y -loglevel error -framerate 30 -i /tmp/school/%04d.jpg \
  -vf "select='not(mod(n\,2))',setpts=N/15/TB,scale=880:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=80[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" \
  -r 15 plates/school.gif
