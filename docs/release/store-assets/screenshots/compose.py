import os
HERE = os.path.dirname(os.path.abspath(__file__))
COLORS = {'cover': ((17,35,61),(8,18,34)), 'lifestyle': ((193,74,94),(105,34,49)), 'elevation': ((92,75,138),(44,33,73)), 'adboard': ((30,58,94),(17,35,61)), 'wellbeing': ((193,74,94),(105,34,49)),
 'foundation': ((38,86,104),(17,42,56)), 'campus': ((184,92,62),(98,46,30)), 'course': ((44,110,98),(20,56,50))}
SL = [
 ('cover','Ireland 2026,<br>Issue 1.','The Weekly Blueprint, our first magazine'),
 ('adboard','Read the Weekly Blueprint.','A weekly magazine for students and workers'),
 ('elevation','Find a coach in a swipe.','Fitness, careers, creative and more'),
 ('foundation','Checked by a real person.','Career documents: evidence bank, outputs and blueprints'),
 ('campus','Find your people.','Boards, notes and events from your own community'),
 ('course','One network across Ireland.','Notes, guides and links shared by members nationwide'),
 ('lifestyle','Show your code.<br>Save money.','Discount cards from Irish businesses'),
 ('wellbeing','Need to talk?','Irish helplines, free for everyone'),
]
SIZES = {
 'apple': dict(W=1290,H=2796,padx=110,hs=132,ss=56,top=170,PT=1010,bez=18,rad=150),
 'google': dict(W=1080,H=1920,padx=85,hs=100,ss=42,top=110,PT=560,bez=16,rad=112),
}
def html(name,head,sub,cfg,c1,c2):
    W,H,PT,bez=cfg['W'],cfg['H'],cfg['PT'],cfg['bez']
    PW = W-2*cfg['padx']-(cfg['padx']//2 if cfg['W']>1200 else 0)*0
    PW = 1090 if W>1200 else 780
    left=(W-PW)//2
    return f"""<!doctype html><html><head><meta charset=utf-8><style>
@font-face{{font-family:S;src:url(file://{HERE}/fonts/DMSerifDisplay_400Regular.ttf)}}
@font-face{{font-family:D;font-weight:400;src:url(file://{HERE}/fonts/DMSans_400.ttf)}}
@font-face{{font-family:D;font-weight:600;src:url(file://{HERE}/fonts/DMSans_600SemiBold.ttf)}}
*{{margin:0;box-sizing:border-box}}
body{{width:{W}px;height:{H}px;overflow:hidden;position:relative;background:linear-gradient(180deg,rgb{c1} 0%,rgb{c2} 100%)}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.10) 2px,transparent 2.4px);background-size:44px 44px;opacity:.55}}
.glow{{position:absolute;left:50%;top:{PT-260}px;width:{PW*1.3:.0f}px;height:{PW*1.3:.0f}px;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(255,255,255,.18),transparent 72%)}}
.txt{{position:absolute;left:{cfg['padx']}px;right:{cfg['padx']}px;top:{cfg['top']}px;height:{cfg['PT']-cfg['top']-70}px;display:flex;flex-direction:column;justify-content:center}}
h1{{font:400 {cfg['hs']}px/1.04 S,serif;color:#F5F0E8;letter-spacing:-.5px}}
p{{margin-top:{cfg['ss']*0.6:.0f}px;font:400 {cfg['ss']}px/1.25 D,sans-serif;color:rgba(245,240,232,.84)}}
.ph{{position:absolute;left:{left}px;top:{PT}px;width:{PW}px;height:{H-PT+300}px;background:#0E1A2C;border-radius:{cfg['rad']}px;padding:{bez}px;box-shadow:0 0 0 3px rgba(255,255,255,.10) inset,0 40px 120px rgba(0,0,0,.45)}}
.sc{{width:100%;height:{H-PT-bez}px;overflow:hidden;border-radius:{cfg['rad']-bez}px {cfg['rad']-bez}px 0 0;background:#fff}}
.sc img{{width:100%;display:block}}
</style></head><body><div class=dots></div><div class=glow></div><div class=txt><h1>{head}</h1><p>{sub}</p></div>
<div class=ph><div class=sc><img src="file://{HERE}/source/{name}.png"></div></div></body></html>"""
def corner(n):
    return COLORS[n]
for kind,cfg in SIZES.items():
    for name,head,sub in SL:
        c1,c2=corner(name)
        open(os.path.join(HERE,f'tmp_{kind}_{name}.html'),'w').write(html(name,head,sub,cfg,c1,c2))
print('ok')
