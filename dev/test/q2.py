from h import *
def ps(g,n): g.screenshot(path=f'/tmp/w/{n}.jpg',type='jpeg',quality=80,timeout=90000)
MK="""(()=>{let u=HG.ui,s=HG.save;s.money=9e5;u.do_land('cedarbend');u.do_land('cedarbend');s.ranch.name="Kuniyuki Ranch";let R=s.ranch;u.do_plan();let T=()=>u.planBase(R),out=[];
 window.PUT=(t,x,z,o={})=>{u.do_ptool(t);let it=u.pl.it;if(o.size!==undefined)it.size=o.size;if(o.pts)for(let p of o.pts)u.planPlace(p[0],p[1],0);else u.planPlace(x,z,0);if(o.a!==undefined)it.a=o.a;let n=R.items.length;u.planPanel();let e=u.pl.err;u.do_pbuild();u.pl.it=null;out.push([t,R.items.length>n?'ok':e])};
 let c=x=>T().creekZ(x);
 PUT('timber',4,c(4));PUT('steel',-90,c(-90));PUT('stone',95,c(95));PUT('ford',-160,c(-160));
 PUT('road',0,0,{pts:[[4,182],[4,120],[4,c(4)+16],[4,c(4)-16],[20,-60],[60,-110]]});
 PUT('trail',0,0,{pts:[[4,110],[-50,60],[-90,c(-90)+16],[-90,c(-90)-20]]});
 PUT('clear',-70,-110,{size:2});PUT('plot',60,-150,{size:1});PUT('pond',-130,-150,{size:1});PUT('pond',110,110,{size:0});
 PUT('xhigh',0,0,{pts:[[-60,-60],[-60,-200]]});PUT('xlow',0,0,{pts:[[40,60],[120,60]]});PUT('gate',-60,-120);
 PUT('feeder',20,-130);PUT('tower',20,-40);PUT('box',95,-90);PUT('ladder',-20,-150);PUT('ground',60,100);PUT('trough',-30,90);PUT('entrance',4,214,{a:0});PUT('stonegate',4,150,{a:0});
 return out})()"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=start(p,save=RICH)
    print(g.evaluate(MK)); g.wait_for_timeout(200); ps(g,'w_plan')
    g.evaluate("HG.ui.do_fence('high');HG.ui.do_fence('high');for(let s of ['axis','blackbuck','oryx'])for(let k=0;k<4;k++){let R=HG.save.ranch,a=R.market.find(m=>m.s===s);a&&HG.ui.do_buyani(a.id)}")
    ps(g,'w_office0')
    g.evaluate("HG.visitRanch(9)"); g.wait_for_function("HG.hunt",timeout=60000); g.evaluate("HG.hud.bEnd=0;HG.hud.q('#banner').hidden=true"); 
    g.evaluate("(()=>{let p=HG.player,b=HG.save.ranch.items[0].span;p.pos.set(b.x2+1,0,b.z2+9);p.cam.yaw=p.view.yaw=Math.PI})()"); step(g,10); shot(g,'w_site'); g.evaluate("HG.endHunt()")
    g.evaluate("HG.ui.do_skip(6)"); ps(g,'w_office')
    t=time.time(); g.evaluate("HG.visitRanch(9)"); g.wait_for_function("HG.hunt",timeout=60000); print('load',round(time.time()-t,1)); g.evaluate("HG.hud.bEnd=0;HG.hud.q('#banner').hidden=true")
    r=g.evaluate("""(()=>{let out=[],w=HG.world,h=HG.hunt,p=HG.player,rr=HG.renderer.render,P=HG.input.poll;HG.renderer.render=()=>{};
      for(let b of w.bridges)for(let dir of [1,-1])for(let off of [0,.9]){let c=h.car,s=dir>0?1:-1,ex=dir>0?[b.x1,b.z1]:[b.x2,b.z2];p.ride||p.board(c);let nx=b.dz,nz=-b.dx;c.pos.set(ex[0]-b.dx*s*9+nx*off,0,ex[1]-b.dz*s*9+nz*off);c.pos.y=w.terrain.heightAt(c.pos.x,c.pos.z);c.yaw=Math.atan2(b.dx*s,b.dz*s);c.v=0;c.steer=0;c.px=c.pz=0;
        let maxGap=0,maxLat=0,minClear=9,on=0,stuck=0,wet=0,tilt=0;HG.input.poll=function(){let a=(c.pos.x-b.x1)*b.dx+(c.pos.z-b.z1)*b.dz,l=(c.pos.x-b.x1)*b.dz-(c.pos.z-b.z1)*b.dx;this.my=1;this.mx=0};
        let k=0,done=0;for(;k<500;k++){HG.frame(1/60);let q=w.onBridge(c.pos.x,c.pos.z,c.pos.y);let along=((c.pos.x-b.x1)*b.dx+(c.pos.z-b.z1)*b.dz);let prog=s>0?along:b.L-along;
          if(prog>1&&prog<b.L-1){if(!q)out.push(['OFF',b.t,prog.toFixed(1),c.pos.y.toFixed(2),b.at(along).toFixed(2)]);else{on++;maxGap=Math.max(maxGap,Math.abs(c.pos.y-q.top));maxLat=Math.max(maxLat,Math.abs(q.lat));tilt=Math.max(tilt,Math.abs(c.px))}wet=Math.max(wet,w.wetAt(c.pos.x,c.pos.z,c.pos.y))}
          if(prog>b.L+4){done=1;break}}
        out.push([b.t,b.L.toFixed(1),'dir'+dir,'off'+off,done?'crossed':'STUCK '+(((c.pos.x-b.x1)*b.dx+(c.pos.z-b.z1)*b.dz)).toFixed(1),(k/60).toFixed(1)+'s','gap',maxGap.toFixed(2),'lat',maxLat.toFixed(2),'wet',wet.toFixed(2),'tilt',tilt.toFixed(2)])}
      HG.input.poll=P;HG.renderer.render=rr;return out})()"""); print(*r,sep='\n')
    # rails, gate and fences
    r=g.evaluate("""(()=>{let out=[],w=HG.world,h=HG.hunt,c=h.car,rr=HG.renderer.render,P=HG.input.poll,p=HG.player;HG.renderer.render=()=>{};let run=(x,z,yaw,n,mx=0)=>{c.pos.set(x,w.terrain.heightAt(x,z),z);let q=w.onBridge(x,z);q&&(c.pos.y=q.top);c.yaw=yaw;c.v=0;c.steer=0;HG.input.poll=function(){this.my=1;this.mx=mx};for(let i=0;i<n;i++)HG.frame(1/60)};
      let b=w.bridges[0],mx=(b.x1+b.x2)/2,mz=(b.z1+b.z2)/2;run(mx,mz,Math.atan2(b.dz,-b.dx),120);out.push(['rail holds',!!w.onBridge(c.pos.x,c.pos.z,c.pos.y)||Math.hypot(c.pos.x-mx,c.pos.z-mz).toFixed(1)]);
      run(-70,-90,-Math.PI/2,200);out.push(['high fence stops car x(>-60)',c.pos.x.toFixed(1)]);run(-70+20,-90,-Math.PI/2,200);out.push(['from other side',c.pos.x.toFixed(1)]);
      run(-50,-120,-Math.PI/2,200);out.push(['gate passes x(<-60)',c.pos.x.toFixed(1)]);run(80,72,Math.PI,200);out.push(['low fence stops car z(>60)',c.pos.z.toFixed(1)]);
      HG.input.poll=P;HG.renderer.render=rr;return out})()"""); print(*r,sep='\n')
    v=lambda n,x,z,yaw,d=8,pit=.2:(g.evaluate("([x,z,yaw,d,pit])=>{let p=HG.player;p.ride&&p.unboard();p.pos.set(x,99,z);p.pos.y=HG.world.groundAt(x,z);p.cam.yaw=p.view.yaw=yaw;p.cam.dist=p.view.dist=d;p.cam.pitch=p.view.pitch=pit}",[x,z,yaw,d,pit]),step(g,6,.02),shot(g,n))
    sp=g.evaluate("HG.world.bridges.map(b=>[b.x1,b.z1,b.x2,b.z2,b.dx,b.dz])")
    for i,n in enumerate(['w_timber','w_steel','w_stone','w_ford']):
        x1,z1,x2,z2,dx,dz=sp[i]; v(n,x2+dz*7+dx*2,z2-dx*7+dz*2,__import__('math').atan2(-dz*7-dx*9,dx*7-dz*9),5,.12)
    v('w_ent',4,203,0,7,.1); v('w_stonegate',4,158,3.14,7,.1); v('w_tower',30,-28,3.9,7,.1); v('w_plot',60,-118,3.14,8,.3); v('w_fence',-50,-105,-2.1,6,.15); v('w_pond',-108,-128,-2.4,8,.25)
    print(errs[:6]); b.close()
