from h import *
with sync_playwright() as p:
    b,g=start(p,save=RICH)
    g.evaluate("HG.travel('colorado')"); g.evaluate("HG.ui.menu()")
    for i in (1,2,6):
        for k in range(i): g.evaluate("HG.frame(1/60)")
        g.screenshot(path=f'/tmp/w/b{i}.jpg',type='jpeg')
    # lineup
    g.evaluate("HG.ui.do_pick('free');HG.ui.time=12;HG.startHunt({mission:'free',weapon:'lever3030',hour:10,weather:'clear'})"); step(g,40); shot(g,'c_spawn')
    # animals up close
    for sp,sex,d in (('elk','m',5.2),('elk','f',5),('muley','m',3.6),('bear','m',3.6)):
        r=g.evaluate("""([sp,sex,d])=>{let a=HG.world.animals.filter(a=>a.g.species===sp&&a.g.sex===sex).sort((x,y)=>y.g.age-x.g.age)[0];HG.peek(a,d,1.2,1.5);return [a.g.detail,a.g.scoreText,a.g.rating,a.g.weight|0,a.g.age,a.body.scale]}""",[sp,sex,d]); print(r); 
        g.evaluate("HG.hunt.p.pos.set(9999,0,9999)") if 0 else None
        shot(g,f'c_{sp}{sex}'); g.evaluate("HG.peekAt=null")
    print(errs[:5]); b.close()
