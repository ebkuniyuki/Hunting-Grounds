from h import *
import sys,json
VIEWS=json.loads(sys.argv[1]) if len(sys.argv)>1 else [["camp",20,270,0,8,.15,9],["pan",-140,244,-2.4,7,.2,7],["bed",-40,34,1.2,7,.2,12],["plain",120,-40,2.6,6,.15,17.6],["bush",-60,120,.6,6,.1,8],["baob",60,186,2.3,9,.02,10]]
with sync_playwright() as p:
    b,g=start(p,save=RICH.replace("v:1,","v:1,region:'bushveld',africa:{paid:1},"))
    print(g.evaluate("[HG.world.region.name,HG.world.veg.items.length]")); g.screenshot(path='/tmp/w/l_menu.jpg',type='jpeg')
    g.evaluate("HG.startHunt({mission:'free',weapon:'lever3030',hour:9,weather:'clear'});HG.hud.bEnd=0;HG.hud.q('#banner').hidden=true"); step(g,20)
    from collections import Counter
    print(g.evaluate("(()=>{let c={};HG.world.animals.forEach(a=>c[a.g.species]=(c[a.g.species]||0)+1);return c})()"))
    for n,x,z,yaw,d,pit,hr in VIEWS:
        g.evaluate("([x,z,yaw,d,pit,hr])=>{let p=HG.player;HG.world.sky.hour=hr;p.pos.set(x,99,z);p.pos.y=HG.world.groundAt(x,z);p.cam.yaw=p.view.yaw=yaw;p.cam.dist=p.view.dist=d;p.cam.pitch=p.view.pitch=pit}",[x,z,yaw,d,pit,hr]); [g.evaluate("HG.frame(.02)") for i in range(5)]; shot(g,'l_'+n)
        print(n,g.evaluate("[HG.renderer.info.render.triangles,HG.renderer.info.render.calls]"))
    print(errs[:5]); b.close()
