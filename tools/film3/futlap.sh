#!/bin/sh
# Próbakép a kilövés jeleneteiből: ./futlap.sh "szem 28" "roham 24" … → out/pt.jpg
cd "$(dirname "$0")";for a in "$@";do echo $a;done | xargs -P 4 -L1 sh -c 'python3 fut.py "$@" 2>&1 | grep -E "Error:|line [0-9]"' _
python3 - "$@" <<'P'
import sys;from PIL import Image
F=[a.replace(' ','_') for a in sys.argv[1:]];S=Image.new('RGB',(1920,272*((len(F)+2)//3)))
for i,f in enumerate(F):S.paste(Image.open(f'out/tf_{f}.png').convert('RGB').resize((640,272)),(i%3*640,i//3*272))
S.save('out/pt.jpg')
P
