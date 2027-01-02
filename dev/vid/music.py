import numpy as np, sys; sys.path.insert(0,'vid'); from edl import *
SR=48000; b=int(SR*B/30); N=58*b; rng=np.random.default_rng(4); L=np.zeros((N+SR*3,2))
def add(x,t,g=1,pan=0):
    i=int(t*b); x=x[:len(L)-i]; L[i:i+len(x),0]+=x*g*(1-max(0,pan)); L[i:i+len(x),1]+=x*g*(1+min(0,pan))
def lp(x,f):
    X=np.fft.rfft(x); w=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(w/f)**4)**.5,len(x))
def hp(x,f):
    X=np.fft.rfft(x); w=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*(1-1/(1+(w/f)**4)**.5),len(x))
def t_(s): return np.arange(int(SR*s))/SR
def kick():
    t=t_(.4); return np.tanh(2.2*np.sin(2*np.pi*(48*t+ 95*(1-np.exp(-t*32))/32*1.6))*np.exp(-t*8))+.25*hp(rng.normal(size=len(t)),3000)*np.exp(-t*220)
def clap():
    t=t_(.3); n=hp(lp(rng.normal(size=len(t)),6500),900); e=sum(np.where(t>=d,np.exp(-(t-d)*(120 if d<.02 else 20)),0) for d in(0,.01,.021)); return n*e*.55+.35*np.sin(2*np.pi*190*t)*np.exp(-t*26)
def hat(o=0):
    t=t_(.3 if o else .07); return hp(rng.normal(size=len(t)),7500)*np.exp(-t*(14 if o else 70))*.35
def tom(f):
    t=t_(.5); return np.sin(2*np.pi*(f*t+f*.5*(1-np.exp(-t*18))/18))*np.exp(-t*7)+.1*lp(rng.normal(size=len(t)),900)*np.exp(-t*30)
def pluck(f,s,damp=.996,bright=6000):
    n=int(SR*s); p=int(SR/f); buf=lp(np.tile(rng.uniform(-1,1,p),3),bright)[p:2*p]; out=np.empty(n); i=0
    while i<n:
        k=min(p,n-i); out[i:i+k]=buf[:k]; buf=damp*.5*(buf+np.roll(buf,1)); i+=k
    return out-out.mean()
def chord(root,s,mute=False,drive=5):
    x=sum(pluck(root*r,s,.985 if mute else .9985) for r in(1,1.5,2)); t=np.arange(len(x))/SR; x=np.tanh(drive*x/np.abs(x).max()); x=hp(lp(x,3600),90); return x*np.exp(-t*(13 if mute else 1.3))*np.minimum(1,(len(x)-np.arange(len(x)))/600)
def bass(f,s):
    t=t_(s); x=np.tanh(1.8*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))); return x*np.exp(-t*3)*np.minimum(1,(len(t)-np.arange(len(t)))/400)
def riser(beats):
    n=int(beats*b); k=np.linspace(0,1,n); x=rng.normal(size=n); return (lp(x,1200)*(1-k)+hp(x,3000)*k)*k**2.4*.55
def boom():
    t=t_(1.8); return np.sin(2*np.pi*(36*t+50*(1-np.exp(-t*9))/9))*np.exp(-t*2.3)+.5*lp(rng.normal(size=len(t)),2500)*np.exp(-t*5)
E1,G1,A1,D1,C1=82.41,98.0,110.0,73.42,65.41
K,C,H,O=kick(),clap(),hat(),hat(1)
def groove(a,z,big=False):
    for h in range(int(a*2),int(z*2)):
        t=h/2; k=(h-int(a*2))
        if k%2==0: add(K,t,.95)
        if k%4==2: add(C,t,.75)
        add(O if k%2 and big else H,t,.55 if k%2 else .35,.3)
        if big: add(H,t+.25,.3,-.3); add(H,t+.75-.5,.0)
        if k%8==5: add(K,t,.7)
def riff(a,z,prog,lead=False):
    for h in range(int(a*2),int(z*2)):
        k=h-int(a*2); r=prog[(k//8)%len(prog)]; acc=k%8 in(0,3,6)
        add(chord(r,b/SR*(1.4 if acc else .5),not acc),h/2,.34 if acc else .26,-.35); add(chord(r*1.003,b/SR*(1.4 if acc else .5),not acc),h/2+.01,.34 if acc else .26,.35); add(bass(r/2,b/SR*.48),h/2,.5)
    if lead:
        pat=[4,3.56,3,2.67,3,3.56,4,4.76]
        for h in range(int(a*2),int(z*2)): add(np.tanh(3*pluck(E1*pat[(h-int(a*2))%8],.5,.997))*np.exp(-t_(.5)*4),h/2,.13,.1)
# opening: a low note and a rise into the break
add(chord(E1,2*b/SR),0,.35); add(riser(2),0,.8); add(boom(),2,.95); groove(2,20); riff(2,20,[E1,E1,G1,A1])
for i,f in enumerate((150,120,95,75)): add(tom(f),19+i*.25,.6,(-.4,-.1,.2,.4)[i])
# the dog: claps and a picked guitar, then almost nothing
for i in range(5): add(C,20+i,.7); add(tom(80),20+i,.5); add(H,20.5+i,.5)
for i,f in enumerate([2,3,4,3,2.38,3,4,4.76,4,3]): add(pluck(E1*f,1.2,.9975,4000),20+i*.5,.42,(-.3,.3)[i%2])
for i in range(3): add(tom(52),25+i,.75); add(tom(52),25.3+i,.45)
add(riser(2.2),25.8,.95); add(boom(),28,1); groove(28,44,True); riff(28,44,[E1,C1*2,G1,D1*2]) if False else riff(28,44,[E1,G1,A1,D1])
for i in range(8): add(C,43+i/8,.25+.07*i)
add(boom(),44,1); groove(44,52,True); riff(44,52,[E1,G1],True)
add(boom(),52,1); add(chord(E1,5*b/SR),52,.5,-.3); add(chord(E1*1.003,5*b/SR),52,.5,.3); add(bass(E1/2,1.5),52,.6); add(C,52,.6)
for i,f in enumerate([4,6,8]): add(pluck(E1*f,2.4,.998,5000),53+i*.5,.3,(-.2,.2,0)[i])
np.save('/tmp/v/music.npy',L[:N].astype(np.float32)); print('music',np.abs(L).max())
