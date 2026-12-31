"""Az itch.io két oldalának leírása: angol fent, magyar alatta. Forrás: itch/en, itch/hu (page.md, demo.md); eredmény: itch/leiras-teljes.html, itch/leiras-demo.html.
Használat: python3 tools/itchdesc.py  (a szövegekben használt jelölést ismeri: címsor, felsorolás, táblázat, félkövér, link, kód)"""
import html,os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','itch')
def inl(s):
    s=html.escape(s,quote=False)
    s=re.sub(r'\[([^\]]+)\]\((https?://[^)\s]+)\)',r'<a href="\2">\1</a>',s)
    s=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',s)
    return re.sub(r'`([^`]+)`',r'<code>\1</code>',s)
def conv(md):
    o=[]
    for b in re.split(r'\n\s*\n',md.strip()):
        L=b.split('\n')
        if b.startswith('## '):o.append('<h2>'+inl(b[3:])+'</h2>')
        elif b.startswith('- '):o.append('<ul>\n'+'\n'.join('<li>'+inl(l[2:])+'</li>' for l in L)+'\n</ul>')
        elif b.startswith('|'):
            C=[[inl(c.strip()) for c in l.strip('|').split('|')] if i else [inl(c.strip()) for c in l[1:-1].split('|')] for i,l in enumerate(L) if i!=1]
            o.append('<table>\n'+'\n'.join('<tr>'+''.join(('<th>%s</th>' if not i else '<td>%s</td>')%c for c in r)+'</tr>' for i,r in enumerate(C))+'\n</table>')
        else:o.append('<p>'+inl(' '.join(L))+'</p>')
    return '\n'.join(o)
for src,out in(('page','leiras-teljes'),('demo','leiras-demo')):
    P=[open(os.path.join(R,l,src+'.md'),encoding='utf8').read().split('\n---\n',1) for l in('en','hu')]
    head=' | '.join(x.replace('**','').strip() for x in P[0][0].split('\n') if x.startswith('**'))
    open(os.path.join(R,out+'.html'),'w',encoding='utf8').write('<!-- '+head+' -->\n<p><em>Magyar leírás lejjebb.</em></p>\n'+conv(P[0][1])+'\n<hr>\n'+conv(P[1][1])+'\n')
