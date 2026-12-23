from playwright.sync_api import sync_playwright
import sys,time,os
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
errs=[]
def start(p,w=844,h=390,save=None,touch=True):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch); g=c.new_page()
    g.on('pageerror',lambda e:errs.append('PE '+str(e)[:400])); g.on('console',lambda m:errs.append(m.text[:500]) if m.type in('error','warning') and 'ERR_' not in m.text and 'GPU stall' not in m.text else None)
    g.add_init_script("const R=requestAnimationFrame;window.requestAnimationFrame=f=>window.__stop?0:R(f);"+(f"if(!localStorage.hg_save_1){{localStorage.hg_save_1=JSON.stringify({save});localStorage.hg_last='1'}}" if save else ''))
    g.goto('file://'+ROOT+'/index.html')
    try: g.wait_for_function("window.HG&&HG.ui&&HG.ui.name==='menu'",timeout=45000)
    except Exception: print('BOOT FAIL',errs[:4],g.evaluate("document.body.innerText.slice(0,200)")); sys.exit(1)
    g.evaluate("window.__stop=true;document.head.insertAdjacentHTML('beforeend','<style>*{animation:none!important;transition:none!important}</style>')"); g.wait_for_timeout(900)
    return b,g
def step(g,n,dt=.05,draw=False):
    g.evaluate("([n,dt])=>{const r=HG.renderer,o=r.render;r.render=()=>{};for(let i=0;i<n;i++)HG.frame(dt);r.render=o;}",[n,dt])
def shot(g,n):
    g.evaluate("HG.frame(1/60)"); g.screenshot(path=f'/tmp/w/{n}.jpg',type='jpeg',quality=80,timeout=90000)
RICH="{v:1,name:'Erik',money:90000,xp:30000,rep:120,owned:['lever3030','binos6','grunt'],weapon:'lever3030',missions:{firstlight:{done:2}},journal:[],landmarks:['camp'],best:{},stats:{hunts:3},seenHelp:true}"
