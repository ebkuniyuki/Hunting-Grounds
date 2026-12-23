from h import *
from q2 import MK
def ps(g,n): g.screenshot(path=f'/tmp/w/{n}.jpg',type='jpeg',quality=85,timeout=90000)
OFF="HG.hud.bEnd=0;HG.hud.q('#banner').hidden=true"
with sync_playwright() as p:
    b,g=start(p,save=RICH)
    g.evaluate(MK)
    g.evaluate("HG.ui.do_fence('high');HG.ui.do_fence('high');for(let k=0;k<3;k++){for(let s of ['axis','blackbuck','oryx'])for(let x of ['m','f']){let R=HG.save.ranch,a=R.market.find(m=>m.s===s&&m.x===x);a&&HG.ui.do_buyani(a.id)}HG.ui.do_skip(1)};HG.ui.do_skip(6)")
    ids=g.evaluate("HG.save.ranch.animals.length"); m0=g.evaluate("HG.save.money")
    print('road bridge ready', g.evaluate("HG.save.ranch.items.map(e=>e.t+':'+(e.ready<=HG.save.ranch.day))"))
    g.evaluate("HG.visitRanch(7)"); g.wait_for_function("HG.hunt",timeout=60000,polling=100); g.evaluate(OFF)
    print('herd',ids,g.evaluate("(()=>{let A=HG.world.animals;window.AA=[...A].filter(a=>a.g?.rid);return [A.length,AA.length,new Set(AA.map(a=>a.g.rid)).size]})()"))
    t=time.time(); step(g,1200,.05); print('60s sim',round(time.time()-t,1),'s; ms/frame',round((time.time()-t)/1.2,2))
    print(g.evaluate("(()=>{let w=HG.world,o=[],bad=0,far=0;for(let a of AA){let d=Math.abs(a.pos.y-w.groundAt(a.pos.x,a.pos.z,a.pos.y));if(d>.6)bad++;if(!isFinite(a.pos.x)||Math.abs(a.pos.x)>240||Math.abs(a.pos.z)>240)far++}return {bad,far,gone:AA.filter(a=>a.gone).length}})()"))
    # stand near animals
    for sp in ('oryx','axis','blackbuck'):
        g.evaluate("""s=>{let a=AA.find(a=>a.g.species===s&&!a.dead&&!a.gone&&!HG.world.terrain.waterDepth(a.pos.x,a.pos.z)),p=HG.player;p.ride&&p.unboard();let fx=Math.sin(a.yaw||0),fz=Math.cos(a.yaw||0);p.pos.set(a.pos.x+fz*9,0,a.pos.z-fx*9);p.pos.y=HG.world.groundAt(p.pos.x,p.pos.z);let dx=a.pos.x-p.pos.x,dz=a.pos.z-p.pos.z;p.cam.yaw=p.view.yaw=Math.atan2(dx,dz);p.cam.dist=p.view.dist=3;p.cam.pitch=p.view.pitch=.08}""",sp)
        g.evaluate("HG.frame(.016)"); g.evaluate("HG.frame(.016)"); shot(g,'z_'+sp)
    # tower blind: how high are you, are you hidden
    g.evaluate("(()=>{let i=HG.save.ranch.items.find(e=>e.t==='tower'),p=HG.player;p.pos.set(i.x,HG.world.groundAt(i.x,i.z)+0,i.z+3.2)})()"); step(g,5)
    print('prompt',g.evaluate("[...document.querySelectorAll('#hud *')].filter(e=>e.children.length==0&&e.offsetParent&&e.textContent.trim()).map(e=>e.textContent.trim()).slice(0,14)"))

    g.evaluate("(()=>{let i=HG.save.ranch.items.find(e=>e.t==='tower'),p=HG.player;HG.hunt.action?.do?.()||HG.hunt.action?.run?.()})()"); print('action',g.evaluate("(()=>{let a=HG.hunt.action;return a&&Object.keys(a).map(k=>k+':'+String(a[k]).slice(0,60))})()"))
    # thermal on an axis at night
    g.evaluate("(()=>{HG.world.sky.hour=22})()")
    r=g.evaluate("""(()=>{let q=HG.renderer.render;HG.renderer.render=()=>{};HG.settings.killcam=false;HG.world.sky.hour=9;let p=HG.player,w=HG.world,t=w.terrain,out=[],R=HG.save.ranch;
      for(let a of AA.filter(a=>a.g.sex==='m'&&a.g.species!=='whitetail').slice(0,5)){if(a.dead)continue;p.ride&&p.unboard();p.setMode('walk');for(let k=0;k<80;k++){let an=k*.7,d=45+k,x=a.pos.x+Math.sin(an)*d,z=a.pos.z+Math.cos(an)*d,y=t.heightAt(x,z)+1.62;if(t.waterDepth(x,z)>0||w.veg.sightBlock(x,y,z,a.pos.x,a.pos.y+.8,a.pos.z)>.05)continue;p.pos.set(x,t.heightAt(x,z),z);break}
        p.mode='aim';p.ammo=4;p.cool=0;for(let i=0;i<12;i++){let v=a.body.zones().find(z=>z.zone==='vital').c;p.cam.yaw=Math.atan2(v.x-p.eye.x,v.z-p.eye.z);p.pitch=Math.atan2(v.y-p.eye.y,Math.hypot(v.x-p.eye.x,v.z-p.eye.z));HG.input.hold.add('breath');HG.frame(.03)}
        HG.hunt.fire();for(let i=0;i<400;i++)HG.frame(.05);if(a.dead){p.mode='walk';p.aimT=0;p.pos.set(a.pos.x+1.5,t.heightAt(a.pos.x+1.5,a.pos.z),a.pos.z);for(let i=0;i<30;i++)HG.frame(.05);let n=R.animals.length;HG.hunt.harvest(a);out.push([a.g.species,a.g.scoreText,a.info?.zone,'herd',n,'->',R.animals.length,HG.hunt.haul.at(-1).score]);break}else out.push([a.g.species,a.state,a.info?.zone])}
      HG.renderer.render=q;return out})()"""); print('shot',r)
    step(g,3); shot(g,'z_card')
    g.evaluate("HG.ui.do_tagged&&HG.ui.name==='harvest'&&HG.ui.do_tagged()")
    d=g.evaluate("[HG.save.ranch.day,HG.save.stats.hunts,HG.save.money,HG.save.ranch.animals.length,HG.save.journal.length]"); 
    # plan from inside the ranch, build a blind, come back
    g.evaluate("HG.input.emit('pause')"); ps(g,'z_pause')
    g.evaluate("HG.ui.do_plan();HG.ui.do_pcat&&0;PUT('ladder',-30,20)"); print('ladder',g.evaluate("HG.save.ranch.items.at(-1)")); ps(g,'z_plan2')
    g.evaluate("window.OLD=HG.hunt;HG.ui.do_planback()"); g.wait_for_function("HG.hunt&&HG.hunt!==OLD",timeout=60000,polling=100); g.wait_for_timeout(300)
    print('before',d,'back',g.evaluate("[HG.hunt.haul.length,HG.hunt.stat.money,HG.save.ranch.day,HG.save.stats.hunts,HG.save.money,HG.save.ranch.animals.length,HG.save.journal.length,HG.ui.name,!!HG.world.region.ranch]"))
    g.evaluate("HG.endHunt()"); g.wait_for_timeout(300); ps(g,'z_sum'); print('after',g.evaluate("[HG.save.ranch.day,HG.save.stats.hunts,HG.ui.name]"))
    # go to an ordinary mission from the ranch, then check the region
    g.evaluate("HG.ui.do_menu?.()"); g.wait_for_timeout(200); ps(g,'z_menu')
    g.evaluate("HG.ui.do_board()"); g.wait_for_timeout(1500); ps(g,'z_board'); print('region',g.evaluate("[HG.world.region.ranch||0,HG.world.region.name,HG.ui.name]"))
    # reload with the ranch as last place
    g.evaluate("HG.persist()"); s1=g.evaluate("JSON.stringify(HG.save.ranch).length"); g.reload(); g.wait_for_function("window.HG&&HG.ui&&HG.ui.name==='menu'",timeout=120000,polling=100); print('reload',s1,g.evaluate("[JSON.stringify(HG.save.ranch).length,HG.world.region.name]"))
    g.evaluate("HG.visitRanch(15)"); g.wait_for_function("HG.hunt",timeout=60000,polling=100); g.evaluate(OFF)
    g.evaluate("(()=>{let a=HG.world.animals.find(a=>a.g.species==='axis'&&a.g.age>2),b=HG.world.animals.find(a=>a.g.species==='oryx'&&a.g.age>2),p=HG.player;HG.world.terrain.region.ponds[0];let o=HG.world.region.ponds[0];window.F=()=>{a.pos.x=o.x-3;a.pos.z=o.z;a.yaw=1.5;a.speed=1;b.pos.x=o.x+3;b.pos.z=o.z+2;b.yaw=1.5;b.speed=1};F();p.pos.set(o.x,0,o.z-o.r-6);p.pos.y=HG.world.groundAt(p.pos.x,p.pos.z);p.cam.yaw=p.view.yaw=0;p.cam.dist=p.view.dist=2;p.cam.pitch=p.view.pitch=.2;})()"); [g.evaluate("F();HG.frame(.016)") for i in range(6)]; shot(g,'z_swim')
    print(errs[:6]); b.close()
