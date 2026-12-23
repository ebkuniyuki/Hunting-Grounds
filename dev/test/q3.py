from h import *
from q2 import MK
def ps(g,n): g.screenshot(path=f'/tmp/w/{n}.jpg',type='jpeg',quality=80,timeout=90000)
with sync_playwright() as p:
    b,g=start(p,save=RICH)
    g.evaluate(MK); g.evaluate("HG.ui.do_fence('high');HG.ui.do_fence('high')")
    # long simulation through the real buttons: one pair of each exotic
    print(g.evaluate("""(()=>{let u=HG.ui,s=HG.save,base=JSON.stringify(s.ranch),res=[],t0=performance.now(),ticks=0;
      for(let run=0;run<30;run++){s.ranch=JSON.parse(base);let R=s.ranch;R.fence='high';R.fenceJob=null;R.day=100;
        R.market=[];u.do_skip(1);let first={};for(let sp of ['axis','blackbuck','oryx'])for(let x of ['m','f']){let a=R.market.find(m=>m.s===sp&&m.x===x);u.rtab='buy';u.do_ranch('buy');u.do_buyani(a.id)}
        s.money=1e6;let m0=s.money;for(let y=0;y<65;y++){s.money=1e6;u.do_skip(1);ticks++;let o=R.animals.filter(a=>a.s==='oryx').length;if(o>2&&!first.oryx)first.oryx=y*2}
        let c={};R.animals.forEach(a=>c[a.s]=(c[a.s]||0)+1);res.push([R.animals.length,c.whitetail||0,c.axis||0,c.blackbuck||0,c.oryx||0,first.oryx||-1,+(R.animals.reduce((q,a)=>q+a.h,0)/R.animals.length).toFixed(2)])}
      let avg=i=>+(res.reduce((q,r)=>q+r[i],0)/res.length).toFixed(1);return {after2_5yr:{total:avg(0),white:avg(1),axis:avg(2),bb:avg(3),oryx:avg(4),health:avg(6)},firstCalfWeeks:res.map(r=>r[5]).sort((a,b)=>a-b).filter((_,i)=>i%5==0),max:Math.max(...res.map(r=>r[0])),oryxGone:res.filter(r=>r[4]==0).length,bytes:JSON.stringify(s.ranch).length,msPerTick:+((performance.now()-t0)/ticks).toFixed(1)}})()"""))
    # selection: does keeping good bucks raise antlers?
    print(g.evaluate("""(()=>{let u=HG.ui,s=HG.save,R=s.ranch,gen=[];s.money=1e6;R.animals=R.animals.filter(a=>a.s==='axis').slice(0,8);R.news=[];for(let y=0;y<8;y++){let ax=R.animals.filter(a=>a.s==='axis');gen.push([ax.length,+(ax.reduce((q,a)=>q+a.g.a,0)/Math.max(1,ax.length)).toFixed(3)]);let ms=ax.filter(a=>a.x==='m').sort((a,b)=>b.g.a-a.g.a);R.animals=R.animals.filter(a=>a.s==='axis'&&(a.x==='f'||ms.indexOf(a)<2));for(let k=0;k<26;k++){s.money=1e6;u.do_skip(1);if(k%6===0){let f=R.market.find(m=>m.s==='axis'&&m.x==='f');R.animals.length<26&&f&&u.do_buyani(f.id)}}}return gen})()"""))
    g.evaluate("HG.ui.hsp='axis';HG.ui.do_ranch('herd')"); ps(g,'x_herd')
    # showcase each new species
    g.evaluate("HG.save.money=1e6;HG.save.ranch.animals=[];HG.ui.do_skip(1)")
    for sp,x in (('axis','m'),('blackbuck','m'),('oryx','m'),('blackbuck','f'),('axis','f')):
        g.evaluate("([s,x])=>{let R=HG.save.ranch,a=R.market.filter(m=>m.s===s&&m.x===x).pop();a.b=R.day-365*4.5;HG.ui.do_look(String(a.id),'1');HG.showT=3.2}",[sp,x])
        for k in range(6): g.evaluate("HG.frame(1/60)")
        ps(g,'x_'+sp+x)
    g.evaluate("(()=>{let R=HG.save.ranch,a=R.market.filter(m=>m.s==='oryx'&&m.x==='f').pop();a.b=R.day-40;HG.ui.do_look(String(a.id),'1');HG.showT=3.2})()"); [g.evaluate("HG.frame(1/60)") for k in range(6)]; ps(g,'x_calf')
    print(errs[:6]); b.close()
