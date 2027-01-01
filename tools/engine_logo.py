#!/usr/bin/env python3
"""A motor logója (DensityCore, tulajdonosi döntés): egyszínű medvefej, amelynek az alja fúrófej. A jel egyetlen útvonal, színátmenet nélkül, 16 képponton is olvasható;
mellette a név és a „GAME ENGINE” sor görbékből (IBM Plex Sans 600).
Kimenet: docs/densitycore/*.svg, assets/logo/densitycore.svg és a beágyazott kép a ui/theme/boot.css-ben. A PNG-k: node tools/engine_logo_png.js.
Használat: pip install fonttools brotli shapely; python3 tools/engine_logo.py"""
import os,re,urllib.parse
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from shapely.geometry import Point,Polygon
from shapely.ops import unary_union
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/';D=R+'docs/densitycore/'
NAME='DensityCore';SUB='GAME ENGINE';WHITE,BLACK,GREY_L,GREY_D,BG='#FFFFFF','#111111','#A7A9AE','#5B5E64','#0D0D0F'
def rd(f):
    with open(f,encoding='utf8') as h:return h.read()
def wr(f,s):
    with open(f,'w',encoding='utf8') as h:h.write(s)
def mark():
    """512×512-es mezőben, a tengelye x = 256"""
    ears=[Point(x,100).buffer(68,quad_segs=24) for x in(112,400)]
    head=Polygon([(140,72),(372,72),(448,148),(448,264),(256,502),(64,264),(64,148)])
    eye=[(122,172),(226,212),(226,250),(164,250)]
    cut=[Polygon(eye),Polygon([(512-x,y) for x,y in eye])]
    for y,w in((342,36),(434,34)):cut.append(Polygon([(0,y+8.1),(512,y-96.3),(512,y-96.3+w),(0,y+8.1+w)]))  # a menet két ferde hornya
    g=unary_union(ears+[head]).difference(unary_union(cut)).simplify(.15)
    ring=lambda r:'M'+'L'.join(f'{x:.1f} {y:.1f}'.replace('.0','') for x,y in list(r.coords)[:-1])+'Z'
    return ''.join(ring(r) for p in sorted(g.geoms,key=lambda p:p.bounds[1]) for r in[p.exterior,*p.interiors])
def text(s,x,y,size,track):
    t=TTFont(R+'assets/fonts/IBMPlexSans-600-lat.woff2');gs,cm,k=t.getGlyphSet(),t.getBestCmap(),size/t['head'].unitsPerEm;pen=SVGPathPen(gs,lambda v:('%.1f'%v).rstrip('0').rstrip('.'))
    for c in s:
        n=cm[ord(c)];gs[n].draw(TransformPen(pen,(k,0,0,-k,x,y)));x+=gs[n].width*k+track
    return pen.getCommands(),x-track
def svg(w,body,t=NAME):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 512" role="img" aria-label="{t}"><title>{t}</title>{body}</svg>\n'
def main():
    m=mark();p=lambda d,c:f'<path fill-rule="evenodd" d="{d}" fill="{c}"/>'
    a,x=text(NAME,536,306,250,-4);b,_=text(SUB,548,420,62,15);w=round(x+10)
    logo=lambda c,g:svg(w,p(m,c)+p(a,c)+p(b,g),NAME+' Game Engine')
    dark=logo(WHITE,GREY_L);wr(D+'logo-on-dark.svg',dark);wr(D+'logo-on-light.svg',logo(BLACK,GREY_D))
    for f in(D+'mark.svg',R+'assets/logo/densitycore.svg'):wr(f,svg(512,p(m,WHITE)))
    wr(D+'mark-black.svg',svg(512,p(m,BLACK)))
    wr(D+'icon.svg',svg(512,f'<rect width="512" height="512" rx="96" fill="{BG}"/><g transform="translate(76.8 73) scale(.7)">{p(m,WHITE)}</g>'))
    u='data:image/svg+xml,'+urllib.parse.quote(dark.strip(),safe=" =:/;,.-_'()").replace('%22',"'")
    s,k=re.subn(r'url\("data:image/svg\+xml,[^"]*"\)',lambda _:'url("'+u+'")',rd(R+'ui/theme/boot.css'));assert k==1;wr(R+'ui/theme/boot.css',s)
if __name__=='__main__':main()
