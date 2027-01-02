import sys,json,subprocess,wave; sys.path.insert(0,'vid'); import numpy as np
from PIL import Image,ImageEnhance; from edl import *; from multiprocessing import Pool
V='/tmp/v/'; W,H=1080,1920; SR=48000
TI={k:Image.open(f'{V}t_{k}.png').convert('RGBA') for _,_,_,T in EDL for k,_,_ in T}; BOX={k:i.getbbox() for k,i in TI.items()}
F=[];n=0;titles=[];hits=[];cuts=[];snd=[]
for c,o,beats,T in EDL:
    cuts.append(n)
    for k,a,z in T: titles.append((k,n+round(a*B),n+round(z*B)))
    if c!='END':
        snd.append((c,o,n,beats*B))
        for e in json.load(open(f'{V}{c}.json')):
            f=e[1]-o
            if 0<=f<beats*B: hits.append((e[0],n+f))
    F+=[(c,o+i) for i in range(beats*B)]; n+=beats*B
def frame(i):
    c,k=F[i]
    if c=='END':
        im=Image.open(V+'t_end.png').convert('RGB'); a=min(1,k/8); z=1+.03*k/84
        if a<1: im=Image.blend(Image.new('RGB',(W,H),(14,23,19)),im,a)
    else: im=Image.open(f'{V}{c}/{k:04d}.jpg').convert('RGB'); im=ImageEnhance.Color(im).enhance(1.1); im=ImageEnhance.Contrast(im).enhance(1.05); z=1
    for kind,f in hits:
        d=i-f
        if 0<=d<7 and kind in('shot','break'): z+=(.035 if kind=='shot' else .03)*(1-d/7)**2
    if i in cuts or i-1 in cuts or i-2 in cuts: z+=.02*(1-min(2,min(i-c0 for c0 in cuts if i>=c0))/3)
    if z>1.0005: w,h=W/z,H/z; im=im.resize((W,H),Image.BICUBIC,box=((W-w)/2,(H-h)/2,(W+w)/2,(H+h)/2))
    for t,a,b in titles:
        if a<=i<b:
            k=i-a; s=1+.22*(1-min(1,(k+1)/5))**2 if a else 1; x0,y0,x1,y1=BOX[t]; g=TI[t].crop((x0,y0,x1,y1)); 
            if s>1.001: g=g.resize((int(g.width*s),int(g.height*s)),Image.BICUBIC)
            im.paste(g,((x0+x1-g.width)//2,(y0+y1-g.height)//2),g)
    return im.tobytes()
def audio():
    m=np.load(V+'music.npy').astype(float); N=int(n/30*SR); m=m[:N]; m/=np.abs(m).max(); s=np.zeros((N+SR*3,2)); G={'hogs':.62,'pheasant':1,'point':1.3,'fetch':1.3,'flush':1.3,'duckland':1}
    for c,o,at,L in snd:
        w=wave.open(f'{V}{c}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32768; x=x[int(o/30*SR):int((o+L)/30*SR)+SR//4].copy(); f=min(len(x),SR//4); x[-f:]*=np.linspace(1,0,f)[:,None]; x[:200]*=np.linspace(0,1,200)[:,None]; p=int(at/30*SR); s[p:p+len(x)]+=x*G.get(c,1)
    s=s[:N]; duck=np.ones(N)
    for k,f in hits:
        if k=='shot': p=int(f/30*SR); q=min(N-p,int(.28*SR)); duck[p:p+q]=np.minimum(duck[p:p+q],.5+.5*np.linspace(0,1,q))
    print('levels music %.3f game %.3f'%(np.sqrt((m**2).mean()),np.sqrt((s**2).mean()))); x=np.tanh(1.15*(m*1.0*duck[:,None]+s*.85)); f=int(.5*SR); x[-f:]*=np.linspace(1,0,f)[:,None]; x/=max(1,np.abs(x).max())
    w=wave.open(V+'mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32000).astype(np.int16).tobytes()); w.close()
if __name__=='__main__':
    print(n,'pictures',n/30,'s',hits[:40]); audio(); out=sys.argv[1]
    p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 30 -i - -i {V}mix.wav -af loudnorm=I=-14:TP=-2.5:LRA=9,alimiter=limit=0.78:level=0 -ar 48000 -c:v libx264 -preset medium -crf 20 -maxrate 10M -bufsize 20M -vf scale=out_color_matrix=bt709:out_range=tv -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -shortest -movflags +faststart {out}'.split(),stdin=subprocess.PIPE)
    with Pool(4) as P:
        for b in P.imap(frame,range(n),chunksize=4): p.stdin.write(b)
    p.stdin.close(); p.wait()
