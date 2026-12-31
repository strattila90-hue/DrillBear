#!/bin/bash
# A kész képekből és kockákból a teljes nyitófilm: jelenetenként film.py, hang filmsnd.py, összefűzés → out/nyito.mp4
cd "$(dirname "$0")"; N=$(python3 -c "from cut import SEG;print(*[s[0] for s in SEG])")
[ $# -gt 0 ] && M="$*" || M="$N"
echo $M | tr ' ' '\n' | OMP_NUM_THREADS=1 xargs -P 4 -I{} python3 film.py {}
python3 filmsnd.py; cd out; for n in $N; do echo "file seg/$n.mp4"; done > nyito.txt
ffmpeg -y -loglevel error -f concat -i nyito.txt -i film.wav -c:v libx264 -preset fast -tune grain -crf 20 -maxrate 2300k -bufsize 7M -pix_fmt yuv420p -af alimiter=limit=0.8:level=false:attack=3:release=60:latency=1 -c:a aac -b:a 192k -shortest -movflags +faststart nyito.mp4
