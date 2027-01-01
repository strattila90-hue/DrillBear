#!/usr/bin/env python3
"""A motor logója (DensityCore): a medvefej mellé a név és a „GAME ENGINE” sor görbékből (Zilla Slab 700, IBM Plex Sans 600).
Forrás: docs/densitycore/mark.svg, assets/fonts/. Kimenet: docs/densitycore/logo-on-*.svg, assets/logo/densitycore.svg és a beágyazott kép a ui/theme/boot.css-ben.
Használat: pip install fonttools brotli; python3 tools/engine_logo.py"""
import os,re,urllib.parse
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/';D=R+'docs/densitycore/'
NAME=('Density','Core');SUB='GAME ENGINE'
def rd(f):
    with open(f,encoding='utf8') as h:return h.read()
def wr(f,s):
    with open(f,'w',encoding='utf8') as h:h.write(s)
def font(f):
    t=TTFont(R+'assets/fonts/'+f);return t,t.getGlyphSet(),t.getBestCmap(),t['head'].unitsPerEm
def text(F,s,x,y,size,track=0):
    t,gs,cm,u=F;k=size/u;pen=SVGPathPen(gs,lambda v:('%.1f'%v).rstrip('0').rstrip('.'))
    for c in s:
        n=cm[ord(c)];gs[n].draw(TransformPen(pen,(k,0,0,-k,x,y)));x+=gs[n].width*k+track
    return pen.getCommands(),x
Z=font('ZillaSlab-700-lat.woff2');P=font('IBMPlexSans-600-lat.woff2')
def logo(mark,a,b,c):
    p1,x=text(Z,NAME[0],560,318,250);p2,x=text(Z,NAME[1],x,318,250);p3,_=text(P,SUB,566,424,68,13)
    w=round(x+12);body=re.sub(r'^.*?</title>|</svg>\s*$','',mark,flags=re.S)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 512" role="img" aria-label="DensityCore Game Engine"><title>DensityCore Game Engine</title>{body}<path d="{p1}" fill="{a}"/><path d="{p2}" fill="{b}"/><path d="{p3}" fill="{c}"/></svg>\n'
def main():
    m=rd(D+'mark.svg');dark=logo(m,'#F7EFE2','#F0B44A','#C9A774')
    old=rd(D+'logo-on-light.svg');lm=re.sub(r'<path d="[^"]{900,}"[^>]*/>','',old);f=re.findall(r'<path d="[^"]{900,}" fill="(#\w+)"/>',old);assert len(f)==3,f
    wr(D+'logo-on-dark.svg',dark);wr(D+'logo-on-light.svg',logo(lm,*f));wr(R+'assets/logo/densitycore.svg',m)
    u='data:image/svg+xml,'+urllib.parse.quote(dark.strip(),safe=" =:/;,.-_'()").replace('%22',"'")
    b=rd(R+'ui/theme/boot.css');n,k=re.subn(r'url\("data:image/svg\+xml,[^"]*"\)',lambda _:'url("'+u+'")',b);assert k==1;wr(R+'ui/theme/boot.css',n)
if __name__=='__main__':main()
