#!/bin/sh
# A filmek kulcsképei és a hangulatfilm (docs/TERV_film3.md). Kell hozzá: pip install bpy scipy, ffmpeg.
set -e
cd "$(dirname "$0")"
node dec.mjs; python3 prep.py
for n in field dawn gro core; do python3 $n.py; done
python3 post.py field dawn gro core
for n in field dawn gro core; do OMP_NUM_THREADS=1 python3 mv.py $n & done; wait
python3 snd.py
cd out; for n in field dawn gro core; do echo "file $n.mp4"; done > l.txt
ffmpeg -y -loglevel error -f concat -i l.txt -i s.wav -vf "pad=1280:720:0:88" -c:v libx264 -crf 22 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart hangulat.mp4
