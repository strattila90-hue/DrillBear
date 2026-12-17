#!/usr/bin/env python3
"""DrillUp – ásvány-atlaszok előkészítése (v7.09). Bemenet: 4×2-es rácsú, átlátszó hátterű képek (bármekkora méretben).
Kimenet: assets/ores/<név>.webp, 1024×512, cellánként 256×256 (a tartalom kivágva, arányosan 240 px-be igazítva, középre).
Használat: python3 tools/ores_atlas.py <bemenet.webp> <kimenet.webp>"""
import sys
from PIL import Image
COLS, ROWS, CELL, FIT = 4, 2, 256, 240
def build(src, dst):
    im = Image.open(src).convert('RGBA')
    W, H = im.size
    out = Image.new('RGBA', (COLS * CELL, ROWS * CELL), (0, 0, 0, 0))
    for r in range(ROWS):
        for c in range(COLS):
            box = (round(c * W / COLS), round(r * H / ROWS), round((c + 1) * W / COLS), round((r + 1) * H / ROWS))
            cell = im.crop(box)
            a = cell.split()[3].point(lambda v: 255 if v > 8 else 0)  # a halvány szegély-maradék nem számít tartalomnak
            bb = a.getbbox()
            if not bb:
                raise SystemExit('üres cella: %s (%d, %d)' % (src, c, r))
            cell = cell.crop(bb)
            k = FIT / max(cell.size)
            cell = cell.resize((max(1, round(cell.size[0] * k)), max(1, round(cell.size[1] * k))), Image.LANCZOS)
            out.alpha_composite(cell, (c * CELL + (CELL - cell.size[0]) // 2, r * CELL + (CELL - cell.size[1]) // 2))
    out.save(dst, 'WEBP', quality=88, method=6)
if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2])
