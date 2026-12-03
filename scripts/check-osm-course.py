# Checks a course being mapped on OpenStreetMap before it is built into the app.
# Lists every hole (par, stroke index), unclosed areas, the green each hole line ends in,
# tees near the start, fairways/bunkers/water nearby, greens with no hole, and draws a PNG.
#
#   curl -A golfbru-app 'https://api.openstreetmap.org/api/0.6/map.json?bbox=W,S,E,N' > map.json
#   python3 scripts/check-osm-course.py map.json out.png
#
# Zimbali bbox: 31.1800,-29.5720,31.2160,-29.5340. Needs Pillow (run from a folder without
# a stray json.py; python3 -I hides the user-installed Pillow).

import json,math,sys
from PIL import Image,ImageDraw
els=json.load(open(sys.argv[1]))['elements']; N={e['id']:(e['lat'],e['lon']) for e in els if e['type']=='node'}
W=[e for e in els if e['type']=='way' and 'golf' in e.get('tags',{})]
pts=lambda w:[N[n] for n in w['nodes']]
def m(a,b): return math.hypot((a[0]-b[0])*110540,(a[1]-b[1])*111320*math.cos(math.radians(a[0])))
cen=lambda p:(sum(a for a,_ in p)/len(p),sum(b for _,b in p)/len(p))
def inside(p,poly):
    c=False
    for (y0,x0),(y1,x1) in zip(poly,poly[1:]+poly[:1]):
        if (y0>p[0])!=(y1>p[0]) and p[1]<(x1-x0)*(p[0]-y0)/(y1-y0)+x0: c=not c
    return c
holes=sorted([w for w in W if w['tags']['golf']=='hole'],key=lambda w:int(w['tags'].get('ref','0')))
areas=[w for w in W if w['tags']['golf']!='hole']
print('golf ways:',len(W),'holes:',[w['tags'].get('ref') for w in holes])
open_=[ (w['id'],w['tags']['golf']) for w in areas if w['nodes'][0]!=w['nodes'][-1]]
print('unclosed areas:',open_)
greens=[w for w in areas if w['tags']['golf']=='green']
for h in holes:
    t=h['tags']; line=pts(h)
    g=[x for x in greens if inside(line[-1],pts(x))]
    near=lambda kind,r: [x for x in areas if x['tags']['golf']==kind and min(m(q,p) for q in line for p in pts(x))<r]
    tees=[x for x in areas if x['tags']['golf']=='tee' and min(m(line[0],p) for p in pts(x))<60]
    print('hole %s par %s SI %s | %d m | ends in green: %s (%s m to centre) | tees near start: %s | fairways %d bunkers %d water %d | user %s %s'%(
        t.get('ref'),t.get('par'),t.get('handicap'),sum(m(a,b) for a,b in zip(line,line[1:])),bool(g),
        round(m(line[-1],cen(pts(g[0])))) if g else '-', [x['tags'].get('tee','?') for x in tees],
        len(near('fairway',30)),len(near('bunker',40)),len([x for x in els if x['type']=='way' and x.get('tags',{}).get('natural')=='water' and min(m(q,p) for q in line for p in pts(x) if True)<40]),h.get('user'),h.get('timestamp')))
# orphans: greens not hit by any hole
for x in greens:
    if not any(inside(pts(h)[-1],pts(x)) for h in holes): print('green with no hole line ending in it:',x['id'])
# draw
allp=[q for w in W for q in pts(w)]
la0=min(a for a,_ in allp);la1=max(a for a,_ in allp);lo0=min(b for _,b in allp);lo1=max(b for _,b in allp)
sc=900/max((la1-la0)*110540,(lo1-lo0)*96900); P=lambda q:(50+(q[1]-lo0)*96900*sc, 50+(la1-q[0])*110540*sc)
img=Image.new('RGB',(1000,1000),'white'); d=ImageDraw.Draw(img)
col={'fairway':'#cdeccd','green':'#5cc27f','bunker':'#f0d9a0'}
for k in ['fairway','bunker','green','tee']:
    for w in areas:
        if w['tags']['golf']==k: d.polygon([P(q) for q in pts(w)],fill=col.get(k),outline='#333' if k=='tee' else None)
for w in [x for x in els if x['type']=='way' and x.get('tags',{}).get('natural')=='water']:
    p=[N[n] for n in w['nodes'] if n in N]
    if p and any(la0-0.001<a<la1+0.001 and lo0-0.001<b<lo1+0.001 for a,b in p): d.polygon([P(q) for q in p],outline='#2F7DF6')
for h in holes:
    d.line([P(q) for q in pts(h)],fill='red',width=2); x,y=P(pts(h)[0]); d.text((x-14,y-14),h['tags'].get('ref'),fill='black')
img.save(sys.argv[2])
