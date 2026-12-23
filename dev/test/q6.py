from h import *
from q2 import MK
def ps(g,n): g.screenshot(path=f'/tmp/w/{n}.jpg',type='jpeg',quality=85,timeout=90000)
with sync_playwright() as p:
    # ---- portrait, real touches, starter budget
    b,g=start(p,w=390,h=844,save=RICH.replace('money:90000','money:9000')); c=g.context.new_cdp_session(g)
    T=lambda t,pts:c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
    g.evaluate("HG.ui.do_land('')"); 
    g.evaluate("HG.ui.do_ranch?.('office')"); ps(g,'p_land')
    g.evaluate("HG.ui.do_land('dryfork');HG.ui.do_land('dryfork')"); ps(g,'p_office')
    g.evaluate("HG.ui.do_plan()"); g.wait_for_timeout(200); ps(g,'p_plan')
    g.tap("text=Pond"); g.wait_for_timeout(100)
    bx=g.evaluate("(()=>{let r=document.querySelector('.sheet canvas').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); print('canvas',bx)
    cx,cy=bx[0]+bx[2]*.45,bx[1]+bx[3]*.4
    tap=lambda x,y:(T('touchStart',[(1,x,y)]),T('touchEnd',[]))
    tap(cx,cy); g.wait_for_timeout(80); a=g.evaluate("[HG.ui.pl.it.x,HG.ui.pl.it.z,HG.ui.pl.err]"); T('touchStart',[(1,cx,cy)]); [T('touchMove',[(1,cx+i*6,cy+i*3)]) for i in range(1,8)]; T('touchEnd',[]); g.wait_for_timeout(80); print('drag item',a,g.evaluate("[HG.ui.pl.it.x,HG.ui.pl.it.z,HG.ui.pl.err]"))
    T('touchStart',[(1,cx-30,cy),(2,cx+30,cy)]); T('touchMove',[(1,cx-70,cy),(2,cx+70,cy)]); T('touchEnd',[]); print('zoom',g.evaluate("HG.ui.pl.zoom")); g.wait_for_timeout(80); ps(g,'p_pond')
    print('buttons under 40px:',g.evaluate("[...document.querySelectorAll('.sheet button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<40).map(b=>b.textContent.trim()+Math.round(b.getBoundingClientRect().height))"),'overflow',g.evaluate("document.documentElement.scrollWidth"))
    print(errs[:5]); b.close()
    # ---- plots and economy
    b,g=start(p,save=RICH.replace('money:90000','money:900000'))
    for k in ('dryfork','cedarbend','blackland','breaks'):
        g.evaluate("k=>{HG.save.ranch=null;HG.ui.do_land(k);HG.ui.do_land(k)}",k); g.evaluate("HG.visitRanch(9)"); g.wait_for_function("HG.hunt",timeout=60000,polling=100); g.evaluate("HG.hud.bEnd=0;HG.hud.q('#banner').hidden=true"); step(g,200)
        print(k,g.evaluate("[HG.world.animals.length,HG.world.animals.filter(a=>a.g.rid).length,HG.hunt.car.pos.toArray().map(Math.round),HG.renderer.info.render.triangles]")); shot(g,'q_'+k); g.evaluate("HG.endHunt()")
    print('econ',g.evaluate("""(()=>{let u=HG.ui,s=HG.save,out=[];for(let sp of ['whitetail','axis','blackbuck','oryx']){s.ranch=null;s.money=1e6;u.do_land('blackland');u.do_land('blackland');u.do_fence('high');u.do_fence('high');u.do_plan();let R=s.ranch,T=u.planBase(R);let ok=0;for(let i=0;i<60&&ok<4;i++){let n=R.items.length;u.do_ptool('plot');u.pl.it.size=u.pl.it.size??1;u.planPlace(-200+(i%10)*42,-200+Math.floor(i/10)*70,0);u.planPanel();u.do_pbuild();u.pl.it=null;R.items.length>n&&ok++}
       u.do_skip(1);R.animals=[];for(let q=0;q<4;q++){for(let m of [...R.market].filter(m=>m.s===sp&&(m.x==='f'||q===0)))u.do_buyani(m.id);u.do_skip(1)}let m0=s.money,sold=0,st=R.animals.length;for(let i=0;i<78;i++){u.do_skip(1);let L=R.animals.filter(a=>a.s===sp);if(L.length>24){let ms=L.filter(a=>a.x==='m'&&R.day-a.b>1000).sort((a,b)=>a.g.a-b.g.a);for(let a of ms.slice(0,Math.max(0,ms.length-2))){let n=R.animals.length;u.do_sellani(a.id);u.do_sellani(a.id);R.animals.length<n&&sold++}}}out.push([sp,'start',st,'end',R.animals.length,'sold',sold,'net 3 yrs',Math.round(s.money-m0)])}return out})()"""))
    print('flip land',g.evaluate("""(()=>{let u=HG.ui,s=HG.save;s.ranch=null;s.money=1e5;u.do_land('blackland');u.do_land('blackland');let a=s.money;u.do_sellranch();u.do_sellranch();return [a,s.money,s.ranch]})()"""))
    print('flip animal',g.evaluate("""(()=>{let u=HG.ui,s=HG.save;s.money=1e5;u.do_land('dryfork');u.do_land('dryfork');let best=-1e9;for(let k=0;k<40;k++){for(let m of [...s.ranch.market]){let a=s.money;u.do_buyani(m.id);if(!s.ranch.animals.find(q=>q.id===m.id))continue;u.do_sellani(m.id);u.do_sellani(m.id);best=Math.max(best,s.money-a)}s.money=1e5;u.do_skip(1)}return best})()"""))
    print(errs[:5]); b.close()
