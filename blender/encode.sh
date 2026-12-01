#!/usr/bin/env bash
# Encodes rendered PNG frames into looping MP4 clips and poster images.
# Usage: blender/encode.sh <frames-root> <media-out>
set -euo pipefail
ROOT="${1:-out}"
DEST="${2:-media}"
mkdir -p "$DEST"
for exdir in "$ROOT"/*/; do
  ex=$(basename "$exdir")
  for viewdir in "$exdir"*/; do
    view=$(basename "$viewdir")
    [ -f "$viewdir/f_0001.png" ] || continue
    ffmpeg -y -loglevel error -framerate 24 -i "$viewdir/f_%04d.png" \
      -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 27 -preset slow \
      -movflags +faststart -an "$DEST/${ex}_${view}.mp4"
    ffmpeg -y -loglevel error -i "$viewdir/f_0001.png" -vf scale=320:-1 -q:v 70 "$DEST/${ex}_${view}.webp" 2>/dev/null || \
      cp "$viewdir/f_0001.png" "$DEST/${ex}_${view}.png"
    echo "encoded $ex $view"
  done
done
du -sh "$DEST"
