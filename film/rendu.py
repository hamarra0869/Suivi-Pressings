#!/usr/bin/env python3
"""Rendu du film : Chromium dessine des sous-images, OpenCV fait la post-production, ffmpeg encode.
  python3 rendu.py planche sortie.png 0.5 1.2 ...   (vérifier des instants)
  python3 rendu.py film sortie.mp4 [dossier_sons]   (film complet)"""
import sys,os,subprocess,json,tempfile,multiprocessing as mp
import numpy as np,cv2
from playwright.sync_api import sync_playwright
ICI=os.path.dirname(os.path.abspath(__file__));W,H,FPS=1080,1920,30
YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
VIG=1-.13*np.clip(np.hypot((XX-540)/900,(YY-960)/1300)-.45,0,1)[...,None]
def lin(i):return (i.astype(np.float32)/255)**2.2
def post(im,fx,n):
    dx=np.zeros((H,W),np.float32);dy=dx.copy();ring=None
    for x,y,r,a in fx['shock']:                      # onde de choc : l'image est déformée par un anneau
        ex,ey=XX-x,YY-y;d=np.hypot(ex,ey)+1e-3;an=np.arctan2(ey,ex)
        g=np.exp(-((d-r-9*np.sin(an*14+r*.01))/62)**2)*a;dx-=ex/d*g;dy-=ey/d*g;ring=g/500 if ring is None else ring+g/500
    mx,my=XX+dx,YY+dy
    if abs(fx['swirl'])>.004:                        # spirale
        ex,ey=mx-540,my-960;d=np.hypot(ex,ey);an=fx['swirl']*np.exp(-d/620);c,s=np.cos(an),np.sin(an)
        mx,my=540+ex*c-ey*s,960+ex*s+ey*c
    ch=[]
    for k,sg in ((0,1),(1,0),(2,-1)):                # aberration chromatique
        z=1+sg*fx['ca'];ch.append(cv2.remap(im[...,k],(mx-540)*z+540,(my-960)*z+960,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT))
    im=cv2.merge(ch)
    if ring is not None:im=im+ring[...,None]*(1-im)
    s=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA);s=cv2.GaussianBlur(np.maximum(s-.55,0),(0,0),14)
    im=im+fx['bloom']*cv2.resize(s,(W,H))            # halo doux des blancs
    im=np.clip(im*VIG,0,1)**(1/2.2)*255
    im+=np.random.default_rng(n).normal(0,1.5,(H,W,1)).astype(np.float32)   # grain, évite les aplats en bandes
    return np.clip(im+.5,0,255).astype(np.uint8)
CUTS=[7.82,12.14,16.4,18.7]
def frame(pg,n,dur):
    t=n/FPS;sh=.62/FPS                               # obturateur ouvert à 62 %
    for c in CUTS:
        if t<c<t+sh:sh=c-t-1e-4                       # ne jamais mélanger deux plans
    g=lambda x:cv2.imdecode(np.frombuffer(pg.evaluate("t=>seek(t)",x) or pg.screenshot(type='jpeg',quality=96),np.uint8),1)
    a,b=g(t),g(t+sh);d=cv2.absdiff(a[::4,::4],b[::4,::4]).mean()
    k=0 if d<.12 else 3 if d<1.2 else 6 if d<5 else 12 # plus ça bouge, plus il y a de sous-images
    acc=lin(a)+lin(b)
    for i in range(k):acc+=lin(g(t+sh*(i+1)/(k+1)))
    return post(acc/(k+2),pg.evaluate("t=>fx(t)",t),n)
def page(p):
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/opt/pw-browsers/chromium'),args=['--allow-file-access-from-files']);pg=b.new_page(viewport={'width':W,'height':H})
    pg.on('pageerror',lambda e:print('ERREUR',e,flush=True));pg.goto('file://'+ICI+'/film.html');return b,pg,pg.evaluate("ready")
def seg(a):
    i,n0,n1,out=a;cv2.setNumThreads(1)
    with sync_playwright() as p:
        b,pg,_=page(p)
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-qp','10','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
        for n in range(n0,n1):ff.stdin.write(frame(pg,n,0).tobytes())
        ff.stdin.close();ff.wait();b.close()
    return out
def une(t):
    with sync_playwright() as p:
        b,pg,f=page(p);r=[(x,frame(pg,round(x*FPS),0)) for x in t];b.close();return r
def audio(sons,out,ev,dur):

    sr=48000;mix=np.zeros(int(sr*dur));J=json.load(open(sons+'/synchro.json'))
    for t,nom,db in ev:
        raw=subprocess.run(['ffmpeg','-v','error','-i',f'{sons}/{nom}.wav','-f','f32le','-ac','1','-ar',str(sr),'-'],capture_output=True,check=True).stdout
        x=np.frombuffer(raw,np.float32)*10**(db/20);i=int((t-J[nom])*sr)
        if i<0:x=x[-i:];i=0
        x=x[:max(0,len(mix)-i)];mix[i:i+len(x)]+=x
    f=int(.25*sr);mix[-f:]*=np.linspace(1,0,f)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af','volume=9dB,alimiter=limit=0.84:level=false:attack=3:release=60','-ac','2',out],input=mix.astype(np.float32).tobytes(),check=True)
if __name__=='__main__':
    if sys.argv[1]=='planche':
        ts=[float(x) for x in sys.argv[3:]];P=min(4,len(ts))
        with mp.Pool(P) as q:r=dict(x for l in q.map(une,[ts[i::P] for i in range(P)]) for x in l)
        im=[cv2.resize(r[t],(360,640),interpolation=cv2.INTER_AREA) for t in ts]
        while len(im)%6:im.append(np.zeros_like(im[0]))
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(im[i:i+6]) for i in range(0,len(im),6)]))
    else:
        out=sys.argv[2];tmp=tempfile.mkdtemp()
        with sync_playwright() as p:b,pg,f=page(p);dur=pg.evaluate("DUR");ev=pg.evaluate("sfx");b.close()
        N=int(dur*FPS);step=24;jobs=[(i,s,min(N,s+step),f'{tmp}/{i:03}.mp4') for i,s in enumerate(range(0,N,step))]
        with mp.Pool(4) as q:fs=[(print(o[-7:-4],end=' ',flush=True),o)[1] for o in q.imap(seg,jobs)]
        open(tmp+'/l','w').write(''.join(f"file '{f}'\n" for f in fs))
        a=['-i',tmp+'/a.wav'] if len(sys.argv)>3 else []
        if a:audio(sys.argv[3],tmp+'/a.wav',ev,dur)
        subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',tmp+'/l',*a,'-map_metadata','-1','-c:v','libx264','-preset','medium','-crf','19','-maxrate','9M','-bufsize','18M','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',out],check=True)
