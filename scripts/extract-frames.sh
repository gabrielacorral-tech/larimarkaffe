#!/usr/bin/env bash
# Turns a clip into a WebP frame sequence for scroll-scrubbing.
# usage: scripts/extract-frames.sh <clip.mp4> <name> <fps> <width> [quality] [crop-filter]
# output: public/seq/<name>/0001.webp … + poster.webp + count in manifest
set -euo pipefail
clip=$1; name=$2; fps=$3; width=$4; q=${5:-62}; crop=${6:-}
out=public/seq/$name
rm -rf "$out"; mkdir -p "$out"
vf="fps=$fps,${crop:+$crop,}scale=$width:-2:flags=lanczos"
ffmpeg -v error -y -i "$clip" -vf "$vf" -c:v libwebp -quality "$q" -compression_level 6 "$out/%04d.webp"
cp "$out/0001.webp" "$out/poster.webp"
n=$(ls "$out" | grep -c '^[0-9]\{4\}\.webp$')
size=$(du -sh "$out" | cut -f1)
echo "$name: $n frames, $size"
