from h import *
SV=RICH.replace("v:1,","v:1,region:'colorado',scopes:{bolt308:'scope416',bolt243:'thermal'},").replace("'grunt']","'grunt','drone','dronetherm','range1','thermal','bolt308','scope416','bolt243','scope39']").replace("weapon:'lever3030'","weapon:'bolt308'")
OLD="{v:1,name:'Old',money:812,xp:900,rep:14,owned:['lever3030','binos6','grunt','pump20'],weapon:'pump20',missions:{firstlight:{done:1}},journal:[],landmarks:['camp','mill1'],best:{},stats:{hunts:6,shots:9},seenHelp:true}"
with sync_playwright() as p:
    b,g=start(p,save=SV); c=g.context.new_cdp_session(g)
    def T(t,pts,n=3): c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]}); g.wait_for_timeout(60); step(g,n)
    st=lambda:g.evaluate("(()=>{let p=HG.player,i=HG.input;return [p.mode,'spd',+p.speed.toFixed(2),'steady',+(p.steady??1).toFixed(2),'br',+p.breath.toFixed(2),'yaw',+p.cam.yaw.toFixed(4),'ammo',p.ammo,i.held('breath'),'z',+p.scopeZoom.toFixed(1)]})()")
    g.evaluate("HG.settings.assist=false;HG.startHunt({mission:'free',weapon:'bolt308',hour:9,weather:'clear'});HG.hud.bEnd=0;HG.hud.q('#banner').hidden=true"); step(g,5)
    T('touchStart',[(1,120,300)]); T('touchMove',[(1,120,262)],20); print('walk',st())
    T('touchStart',[(1,120,262),(2,788,332)],30); print('tap aim',st())
    T('touchMove',[(1,120,262)],20); print('left still down',st()); shot(g,'f_steady')
    T('touchMove',[(1,170,262)]); print('left drag 50px',st())
    T('touchStart',[(1,170,262),(3,560,150)]); T('touchMove',[(1,170,262),(3,610,150)]); print('right drag 50px',st()); T('touchMove',[(1,170,262)])
    T('touchStart',[(1,170,262),(4,788,332)],1); print('fire, left still down',st()); T('touchMove',[(1,170,262)])
    T('touchEnd',[],20); print('up',st())
    T('touchStart',[(5,653,315)]); T('touchEnd',[]); print('zoom',st())
    T('touchStart',[(5,789,254)]); T('touchEnd',[],10); print('close',st())
    r=g.evaluate("""(()=>{let q=HG.renderer.render;HG.renderer.render=()=>{};HG.world.sky.hour=22;let p=HG.player,a=HG.world.animals.filter(a=>!a.dead&&a.g.species==='elk')[0];p.pos.set(a.pos.x-120,0,a.pos.z);p.pos.y=HG.world.terrain.heightAt(p.pos.x,p.pos.z);HG.hunt.toggleDrone();let f=HG.hunt.fly;f.lift=0;f.thermal=true;for(let i=0;i<60;i++){f.pos.set(a.pos.x-30,a.pos.y+45,a.pos.z-30);f.yaw=Math.PI/4;f.pitch=-.8;HG.frame(.033)}HG.renderer.render=q;return [a.known,a.state,f.found]})()"""); print('drone',r); shot(g,'f_night')
    T('touchStart',[(1,120,300)]); T('touchMove',[(1,120,240)],20); print('drone stick',g.evaluate("[HG.hunt.fly.v.x,HG.hunt.fly.v.z].map(v=>+v.toFixed(1))")); T('touchStart',[(1,120,240),(2,797,330)],10); print('up btn',g.evaluate("+HG.hunt.fly.v.y.toFixed(1)")); T('touchEnd',[]); T('touchStart',[(2,721,272)]); T('touchEnd',[]); print('home',g.evaluate("HG.hunt.fly"))
    g.evaluate("HG.endHunt()")
    # every mission in both maps, two sim minutes each
    for reg in ('colorado','texas'):
        if g.evaluate("HG.world.region.name").startswith('Texas')!=(reg=='texas'): g.evaluate("r=>HG.travel(r)",reg)
        ids=g.evaluate("(HG.ui.do_board(),[...document.querySelectorAll('.mis')].map(e=>e.dataset.do?.split(':')[1]))")
        for m in ids:
            print(reg,g.evaluate("""m=>{HG.ui.sel=m;HG.ui.do_start();let w=HG.world,q=HG.renderer.render,bad=0,t=performance.now(),c={};HG.renderer.render=()=>{};w.animals.forEach(a=>c[a.g.species]=(c[a.g.species]||0)+1);for(let i=0;i<1500;i++){HG.frame(.05);if(HG.state!=='hunt')HG.resume();for(let a of w.animals)if(!isFinite(a.pos.x+a.pos.y+a.speed))bad++}let r=[m,HG.player.weapon.name,HG.player.weapon.sc?.name||'factory',bad,((performance.now()-t)/1500).toFixed(2)+'ms',JSON.stringify(c)];HG.renderer.render=q;HG.endHunt();return r}""",m))
    b.close()
    b,g=start(p,390,844,save=OLD); 
    print('old save',g.evaluate("[HG.save.region,JSON.stringify(HG.save.scopes),HG.save.money,HG.save.journal.length,HG.world.region.name]"))
    g.evaluate("HG.ui.do_board()"); g.screenshot(path='/tmp/w/p_board.jpg',type='jpeg'); g.evaluate("HG.ui.do_buy;HG.ui.do_shop('scope');HG.ui.do_buy('dot1')"); g.screenshot(path='/tmp/w/p_shop.jpg',type='jpeg'); print(g.evaluate("JSON.stringify([HG.save.scopes,HG.save.money])"))
    g.evaluate("HG.startHunt({mission:'free',weapon:'pump20',hour:9,weather:'clear'});HG.hud.bEnd=0;HG.hud.q('#banner').hidden=true;HG.player.setMode('aim')"); step(g,14); shot(g,'p_aim')
    g.evaluate("HG.save.owned.push('drone','dronetherm');HG.player.setMode('walk')"); step(g,20); shot(g,'p_walk'); g.evaluate("HG.hunt.toggleDrone()"); step(g,60); shot(g,'p_drone')
    g.evaluate("HG.hunt.landDrone();HG.player.pos.set(HG.hunt.car.pos.x+2,0,HG.hunt.car.pos.z);HG.frame(.03);HG.hunt.use()"); step(g,30); shot(g,'p_car')
    print(errs[:6]); b.close()
