from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True,is_mobile=True)
    g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    g.add_init_script("const R=requestAnimationFrame;window.__raf=R;window.requestAnimationFrame=f=>window.__stop?0:R(f)")
    g.goto('file:///home/claude/hunting-grounds/index.html')
    g.wait_for_function("window.HG&&HG.ui&&HG.ui.name==='menu'",timeout=120000)
    g.evaluate("window.__stop=true"); g.wait_for_timeout(800)
    def shot(n):
        g.evaluate("HG.frame(1/60)"); g.screenshot(path=n+'.jpg',type='jpeg',timeout=90000)
    shot('menu')
    def do(a): g.evaluate("a=>{const [r,...i]=a.split(':');HG.ui['do_'+r](...i)}",a)
    do('board'); g.screenshot(path='board.jpg',type='jpeg',timeout=90000)
    print(g.evaluate("({q:HG.quality,region:HG.world.region.name,place:HG.world.region.place,size:HG.world.region.size,save:JSON.stringify(HG.save).slice(0,700)})"))
    # simulate every mission headless: population, time to encounter
    g.evaluate("void(HG.__r=HG.renderer.render.bind(HG.renderer))")
    for m in ['free','firstlight','readsign','hogs','longbeard','stick','ghost','predator','slam','wallhanger','mossy']:
        r=g.evaluate("""m=>{HG.ui.sel=m;HG.startHunt({mission:m,weapon:HG.save.weapon,hour:6.6});const h=HG.hunt,w=HG.world;
        const cnt={};w.animals.forEach(a=>cnt[a.g.species]=(cnt[a.g.species]||0)+1);
        const best=Math.max(...w.animals.filter(a=>a.g.species=='whitetail').map(a=>a.g.rating|0));
        HG.renderer.render=()=>{};let near=9e9,t0=performance.now(),bad=0;
        for(let i=0;i<1200;i++){HG.frame(.05);for(const a of w.animals){if(!isFinite(a.pos.x+a.pos.y+a.speed))bad++;if(!a.dead)near=Math.min(near,Math.hypot(a.pos.x-HG.player.pos.x,a.pos.z-HG.player.pos.z))}}
        HG.renderer.render=HG.__r;
        return {m,cnt,best,near:Math.round(near),bad,ms:Math.round((performance.now()-t0)/1200*100)/100,known:[...h.known].length}}""",m)
        print(r)
        if m in('firstlight','hogs','ghost'): shot('h_'+m)
        if m=='firstlight':
            g.evaluate("HG.player.setMode('aim')")
            for i in range(20): g.evaluate("HG.frame(.05)") if i%7==0 else None
            shot('aim'); g.evaluate("HG.player.setMode('walk')")
        g.evaluate("HG.endHunt()")
    g.screenshot(path='sum.jpg',type='jpeg',timeout=90000)
    do('shop:weapon'); g.screenshot(path='shop.jpg',type='jpeg',timeout=90000)
    print('errs',errs[:8]); b.close()
