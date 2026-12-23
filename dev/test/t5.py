from h import *
SV=RICH.replace("v:1,","v:1,region:'colorado',scopes:{bolt308:'scope416',bolt243:'thermal'},").replace("'grunt']","'grunt','drone','dronetherm','range1','thermal','bolt308','scope416','bolt243','scope39']").replace("weapon:'lever3030'","weapon:'bolt308'")
with sync_playwright() as p:
    b,g=start(p,save=SV); c=g.context.new_cdp_session(g)
    T=lambda t,pts:c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
    g.evaluate("HG.ui.do_board()"); g.screenshot(path='/tmp/w/e_board.jpg',type='jpeg')
    g.evaluate("HG.ui.do_shop('scope')"); g.screenshot(path='/tmp/w/e_shop.jpg',type='jpeg')
    g.evaluate("HG.startHunt({mission:'free',weapon:'bolt308',hour:9,weather:'clear'});HG.hud.bEnd=0;HG.hud.q('#banner').hidden=true"); step(g,5)
    # real two-thumb aiming: walk with left thumb, tap aim with right, left becomes the steady hand
    T('touchStart',[(1,120,300)]); T('touchMove',[(1,120,262)]); step(g,20)
    st=lambda:g.evaluate("(()=>{let p=HG.player,i=HG.input;return {mode:p.mode,speed:+p.speed.toFixed(2),steady:+(p.steady??1).toFixed(3),breath:+p.breath.toFixed(2),yaw:+p.cam.yaw.toFixed(4),pitch:+p.pitch.toFixed(4),ammo:p.ammo,held:i.held('breath'),zoom:p.scopeZoom}})()")
    print('walk',st())
    T('touchStart',[(1,120,262),(2,788,332)]); T('touchEnd',[(1,120,262)]); step(g,30); print('aim, left held',st()); shot(g,'e_steady')
    T('touchMove',[(1,150,250)]); step(g,2); print('left drag',st())
    T('touchStart',[(1,150,250),(3,560,150)]); T('touchMove',[(1,150,250),(3,590,150)]); step(g,2); print('right drag',st()); T('touchEnd',[(1,150,250)])
    T('touchStart',[(1,150,250),(4,788,332)]); step(g,1); print('fired with left held',st()); T('touchEnd',[(1,150,250)])
    step(g,20); T('touchEnd',[]); step(g,20); print('released',st())
    sw=g.evaluate("""(()=>{let p=HG.player,q=HG.renderer.render;HG.renderer.render=()=>{};let f=(h)=>{HG.input.hold[h?'add':'delete']('breath');for(let i=0;i<30;i++)HG.frame(.033);let a=[];for(let i=0;i<100;i++){HG.frame(.033);a.push(Math.atan2(p.dir.x,p.dir.z))}return (Math.max(...a)-Math.min(...a))*3438};let r=[f(0),f(1)];HG.input.hold.delete('breath');HG.renderer.render=q;return r.map(v=>v.toFixed(1)+' MOA wobble')})()"""); print(sw)
    # shoot an elk
    r=g.evaluate("""(()=>{let q=HG.renderer.render;HG.renderer.render=()=>{};HG.settings.killcam=false;let p=HG.player,t=HG.world.terrain,out=[];
      for(let tr=0;tr<12;tr++){let a=HG.world.animals.filter(a=>a.g.species==='elk'&&a.g.sex==='m'&&!a.dead)[tr%3];if(!a)break;p.setMode('walk');for(let k=0;k<80;k++){let an=k*.7,d=60+k,x=a.pos.x+Math.sin(an)*d,z=a.pos.z+Math.cos(an)*d,y=t.heightAt(x,z)+1.62;if(HG.world.veg.sightBlock(x,y,z,a.pos.x,a.midY,a.pos.z)<.05){p.pos.set(x,t.heightAt(x,z),z);break}}
        p.mode='aim';p.ammo=4;p.cool=0;for(let i=0;i<12;i++){let v=a.body.zones().find(z=>z.zone==='vital').c;p.cam.yaw=Math.atan2(v.x-p.eye.x,v.z-p.eye.z);p.pitch=Math.atan2(v.y-p.eye.y,Math.hypot(v.x-p.eye.x,v.z-p.eye.z));HG.input.hold.add('breath');HG.frame(.03)}
        HG.hunt.fire();for(let i=0;i<260;i++)HG.frame(.05);out.push([a.state,a.info&&a.info.zone,a.info&&Math.round(a.info.dist)]);if(a.dead){p.mode='walk';p.aimT=0;p.pos.set(a.pos.x+1.5,t.heightAt(a.pos.x+1.5,a.pos.z),a.pos.z);for(let i=0;i<30;i++)HG.frame(.05);out.push(HG.hunt.action?.text);HG.hunt.use();break}}
      HG.renderer.render=q;return out})()"""); print(r)
    step(g,3); shot(g,'e_card'); g.evaluate("HG.ui.do_tagged&&HG.ui.name==='harvest'&&HG.ui.do_tagged()")
    # drone marks in the open, night thermal
    r=g.evaluate("""(()=>{let q=HG.renderer.render;HG.renderer.render=()=>{};HG.world.sky.hour=22;let p=HG.player,a=HG.world.animals.filter(a=>!a.dead&&a.g.species==='elk'&&!a.known)[0]||HG.world.animals.find(a=>!a.dead);p.pos.set(a.pos.x-120,0,a.pos.z);p.pos.y=HG.world.terrain.heightAt(p.pos.x,p.pos.z);p.setMode('walk');p.aimT=0;HG.hunt.toggleDrone();let f=HG.hunt.fly;f.lift=0;f.thermal=true;for(let i=0;i<40;i++){f.pos.set(a.pos.x-30,a.pos.y+45,a.pos.z-30);f.yaw=Math.PI/4;f.pitch=-.8;HG.frame(.033)}HG.renderer.render=q;return [a.known,a.state,f.found]})()"""); print('drone',r); shot(g,'e_night')
    g.evaluate("HG.input.emit('map')"); g.wait_for_timeout(100); g.screenshot(path='/tmp/w/e_map.jpg',type='jpeg'); g.evaluate("HG.ui.do_resume()")
    g.evaluate("HG.endHunt()"); print(errs[:6]); b.close()
