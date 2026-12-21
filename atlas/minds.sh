#!/usr/bin/env bash
# Encode the arena film from frames written by `node atlas/minds-show.mjs`.
set -euo pipefail
ffmpeg -y -loglevel error -framerate 30 -i /tmp/minds/%04d.jpg -c:v libx264 -preset veryfast -crf 22 -pix_fmt yuv420p -movflags +faststart plates/arena.mp4
ffmpeg -y -loglevel error -framerate 30 -i /tmp/minds/%04d.jpg \
  -vf "select='not(mod(n\,2))',setpts=N/15/TB,scale=880:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=72[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" -r 15 plates/arena.gif
