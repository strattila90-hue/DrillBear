#!/bin/bash
# A teljes nyitófilm: hiányzó képek, jelenetek, hang, összefűzés → out/nyito.mp4 (félbeszakítható: a kész kockákat kihagyja)
cd "$(dirname "$0")"
R(){ python3 "$@" 2>&1 | grep -iE "Trace|line [0-9]|Error:"; }
[ -f out/konyv.png ] || R lapok.py; python3 asztal.py konyv
[ -f out/fulke.png ] || R paper.py fulke
[ -f out/varos4.png ] || R fold.py varos
[ -f out/z_field.png ] && [ -f out/field.png ] || R field.py szel
for x in muszer; do R paper.py $x; done
for x in ful hangar szikla akna; do R fold.py $x; done
for s in muszer ful szikla hangar akna; do echo "$s $(ls out/mech/$s | wc -l)"; done
