#!/usr/bin/env bash
# Full build of one episode: sound cues -> mix -> two parallel render halves -> join -> mux -> fit under 30 MB -> flash check.
#   tools/build.sh EPISODE_DIR VOICEOVER.mp3 [OUT.mp4]
set -euo pipefail
cd "$(dirname "$0")/.."
EP=$(realpath "$1"); VO=$(realpath "$2"); OUT=${3:-$EP/episode_9x16.mp4}
DUR=$(node -e "const s=require('fs').readFileSync('$EP/episode.js','utf8');console.log(+s.match(/duration:\s*([\d.]+)/)[1])")
FR=$(python3 -c "print(int(round($DUR*30)))"); HALF=$((FR/2))
node render.js cues "$EP"
python3 tools/audio.py "$EP" "$VO"
node render.js range 0 $HALF "$EP/part1.mp4" "$EP" > "$EP/r1.log" 2>&1 &
node render.js range $HALF $FR "$EP/part2.mp4" "$EP" > "$EP/r2.log" 2>&1 &
wait; tail -n1 "$EP/r1.log" "$EP/r2.log"
printf "file '%s'\nfile '%s'\n" "$EP/part1.mp4" "$EP/part2.mp4" > "$EP/parts.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$EP/parts.txt" -c copy "$EP/raw.mp4"
VB=$(python3 -c "print(int((29.0*8*1024*1024/$DUR - 200000)/1000))")k   # video bitrate that keeps the file near 29 MB
ffmpeg -v error -y -i "$EP/raw.mp4" -t "$DUR" -c:v libx264 -b:v $VB -preset slow -pass 1 -passlogfile "$EP/x264" -an -f null /dev/null
ffmpeg -v error -y -i "$EP/raw.mp4" -i "$EP/final_mix.wav" -map 0:v -map 1:a -t "$DUR" -c:v libx264 -b:v $VB -preset slow -pass 2 -passlogfile "$EP/x264" -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
ls -la "$OUT"; ffmpeg -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
python3 tools/flashcheck.py "$OUT"
