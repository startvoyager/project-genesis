#!/usr/bin/env bash
set -euo pipefail
node atlas/studio.mjs
node atlas/studio.mjs --film | ffmpeg -loglevel error -y -f image2pipe -framerate 24 -vcodec mjpeg -i - -vf scale=1280:720 -pix_fmt yuv420p -c:v libx264 -crf 24 -movflags +faststart plates/atlas.mp4
ffmpeg -loglevel error -y -ss 13.65 -t 3.9 -i plates/atlas.mp4 -filter_complex 'fps=10,scale=720:-2,split[a][b];[a]palettegen=max_colors=80[p];[b][p]paletteuse=dither=bayer:bayer_scale=4' plates/orbit.gif
