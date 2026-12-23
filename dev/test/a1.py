from h import *
import sys
SP=sys.argv[1].split(',')
with sync_playwright() as p:
    b,g=start(p,w=640,h=420,save=RICH)
    g.evaluate("document.querySelector('#ui').style.display='none';HG.showT=0")
    for k in SP:
        s,x=(k.split(':')+['m'])[:2]
        r=g.evaluate("""([s,x])=>{let e={species:s,seed:4242,sex:x,ro:{age:9,quality:1.12}};HG.showcase(e);HG.showT=2.45;let o=HG.orbit;HG.orbit=function(p,t,n,r,i){o.call(this,p,t*.8,n*.62,r,i*.6);this.world.camera.clearViewOffset()};for(let i=0;i<8;i++)HG.frame(1/60);HG.orbit=o;let v=HG.show.g;return [s,v.scoreText,v.rating,Math.round(v.weight),v.size.toFixed(2),HG.show.mesh.geometry.index.count/3]}""",[s,x])
        print(r); g.screenshot(path=f'/tmp/w/a_{s}{x}.jpg',type='jpeg',quality=85)
    print(errs[:5]); b.close()
