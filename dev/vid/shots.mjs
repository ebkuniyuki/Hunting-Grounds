// Each shot: o = the round, pre = run unseen until this is true, bot = plays each 1/60 s, film = per picture, gives speed; n = pictures at 30 a second
const LK = `const look=(c,p,t,fov)=>{ q.gun.group.visible=false; c.fov=fov; c.position.set(p.x,Math.max(p.y,q.ground(p.x,p.z)+0.25),p.z); c.up.set(0,1,0); c.lookAt(t.x,t.y,t.z); }; const lit=(yaw)=>{ const s=SUN(); return (s.x*Math.cos(yaw)-s.z*Math.sin(yaw))>0?1:-1; };`;
const Z = (a, b, f0, f1) => `q.fov=${a}+(${b}-${a})*Math.min(1,Math.max(0,(f-${f0})/${f1 - f0}))**2*(3-2*Math.min(1,Math.max(0,(f-${f0})/${f1 - f0})));`;
const clay = (o, call, launch, fire, n, zoom, film = '', x = {}) => ({ o: { level: 'easy', ...o }, n, hud: 0, ...x,
  pre: `(q,i)=>{ if(!i){ q.L={...q.L,wait:0}; q.i=${call}; q.goto(q.calls[${call}].st,1); q.fov=${zoom[0]};} return q.phase==='ready'&&q.pt>0.3; }`,
  bot: `(q,f,j)=>{ if(f===${launch}&&!j) q.press(); const t=q.fly.find(c=>!c.out&&!c.down&&c.lead); if(t&&t.t>0.1) at(t.lead,0.25); if((${JSON.stringify([].concat(fire))}).includes(f)&&!j) q.shoot(); }`,
  film: `(q,f)=>{ ${Z(...zoom)} ${film} }` });
const DOG = { breed: 'gsp', coat: 0, name: 'Dixie', finds: 0, steady: 0, fetch: 0 };
const PH = { sport: 'pheasant', club: 'kansas', hour: 8.3, seed: 6, dog: DOG };
const walkUp = (d = 7.5) => `(q)=>{ const h=q.cur||q.hid[0]; if(h){ h.cock=1; h.n=1; at({x:h.p.x,y:h.p.y+1.2,z:h.p.z},0.05);} const near=h&&dist(h.p)<${d}; q.keys[near?'delete':'add']('KeyW'); return q.dog.st==='point'&&q.dog.t-q.dog.st0>0.8&&near; }`;
const breed = (b, coat, hour = 17.3) => ({ o: { ...PH, hour, dog: { ...DOG, breed: b, coat } }, n: 16, max: 20, pre: `(q,i)=>{ q.hid=[]; q.keys.add('KeyW'); return i>90&&q.dog.v>4.5&&Math.abs(q.dog.turn||0)<0.3&&q.dog.st==='hunt'; }`, bot: `(q)=>{ q.hid=[]; }`,
  film: `(q,f)=>{ ${LK} window.cam=(c)=>{ const D=q.dog,p=D.pos,s=Math.sin(D.yaw),k=Math.cos(D.yaw),w=(window.sd??=lit(D.yaw)); look(c,{x:p.x+s*1.7+k*2.7*w,y:D.y+0.7,z:p.z+k*1.7-s*2.7*w},{x:p.x+s*0.2,y:D.y+0.82,z:p.z+k*0.2},48); }; return 0.85; }` });
export const SHOTS = {
  trap: clay({ sport: 'trap', club: 'dryfork', hour: 18.3 }, 12, 4, 27, 58, [46, 24, 9, 27]),
  skeet: clay({ sport: 'skeet', club: 'dryfork', hour: 8 }, 9, 4, 27, 44, [52, 28, 6, 26]),
  five: clay({ sport: 'five', club: 'caney', hour: 8 }, 4, 4, 27, 44, [50, 24, 6, 26]),
  sporting: clay({ sport: 'sporting', club: 'highpark', hour: 9 }, 28, 5, [27], 44, [52, 26, 8, 26]),
  rabbit: clay({ sport: 'sporting', club: 'highpark', hour: 9 }, 12, 1, [26], 60, [50, 26, 4, 24]),
  long: clay({ sport: 'long', club: 'highpark', hour: 18 }, 11, 0, 27, 44, [46, 15, 4, 26]),
  // the clay from close by, slowed down as it breaks
  smash: clay({ sport: 'sporting', club: 'highpark', hour: 9 }, 12, 0, [25], 76, [40, 40, 0, 1], `${LK} const t=q.fly[0]; if(t&&!window.hold){ window.tp={x:t.p.x,y:t.p.y,z:t.p.z}; } window.cam=(c)=>{ const p=window.tp; if(!p){ return; } const dx=q.eye.x-p.x,dz=q.eye.z-p.z,l=Math.hypot(dx,dz); look(c,{x:p.x+dx/l*1.5+dz/l*0.8,y:p.y-0.45,z:p.z+dz/l*1.5-dx/l*0.8},p,40); }; return f<25?1:0.14;`),
  hogs: { o: { sport: 'hogs', club: 'brazos', hour: 18, seed: 6 }, n: 116, max: 90,
    pre: `(q)=>{ q.fov=44; const b=q.target(); b&&at(b.ahead(0.05),0.12); return q.sounders.some(s=>s.st==='run'&&s.m.length>4&&Math.hypot(s.cx-q.H.x,s.cz-q.H.z)<34); }`,
    bot: `(q,f,j)=>{ let b=window.tg; if(!b||b.down||b.cow){ window.S0??=q.target().s; const L=q.birds.filter(h=>!h.down&&h.s===window.S0); b=window.tg=L.sort((a,c)=>{ const d=(h)=>{const [y,p]=ang(h.p); return Math.hypot(Math.atan2(Math.sin(y-q.yaw),Math.cos(y-q.yaw)),p-q.pitch);}; return d(a)-d(c); })[0]; } if(!b) return; at(b.ahead(0.05),0.22); if(f>2&&!j&&f%7===0){ if(f%28===0||f===98||f===112) at(b.ahead(0.035),1); q.shoot(); } if(q.tr){q.tr.scale.x=q.tr.scale.y=0.4;} }`, film: `(q,f)=>{ q.fov=38-4*Math.min(1,f/60); return 0.68; }` },
  hogrun: { o: { sport: 'hogs', club: 'brazos', hour: 18, seed: 6 }, n: 70, max: 90,
    pre: `(q)=>{ const b=q.target(); b&&at(b.ahead(0.05),0.12); return q.sounders.some(s=>s.st==='run'&&s.t>0.5); }`,
    bot: `(q,f,j)=>{ let b=window.tg; if(!b||b.down||b.cow) b=window.tg=q.target(); if(!b) return; const d=at(b.ahead(0.05),0.3);  }`,
    film: `(q,f)=>{ ${LK} q.cab.visible=q.rotor.visible=false; const L=q.birds.filter(h=>!h.cow&&!h.down); let x=0,z=0,vx=0,vz=0; for(const h of L){x+=h.p.x/L.length;z+=h.p.z/L.length;vx+=h.v.x;vz+=h.v.z;} const l=Math.hypot(vx,vz)||1; vx/=l;vz/=l; if(L.length>1) window.hg={x,z,vx,vz}; const g=window.hg; window.cam=(c)=>{ const y=q.ground(g.x,g.z); window.fx??={x:g.x+g.vx*26+g.vz*3*lit(Math.atan2(g.vx,g.vz)),z:g.z+g.vz*26-g.vx*3*lit(Math.atan2(g.vx,g.vz))}; look(c,{x:fx.x,y:q.ground(fx.x,fx.z)+0.8,z:fx.z},{x:g.x,y:y+0.9,z:g.z},36); }; }` },
  dove: { o: { sport: 'dove', club: 'sunflower', hour: 18.3, seed: 6 }, n: 90, max: 150,
    pre: `(q)=>{ q.fov=34; const b=q.target(); b&&at(b.p,0.12); return q.fly.filter(b=>b.id==='dove'&&dist(b.p)<30).length>1; }`,
    bot: `(q,f,j)=>{ const b=q.target(); if(!b||!b.lead) return; const d=at(b.lead,0.25); if(f>10&&!j&&d<0.02&&dist(b.p)<36&&++n%5===0) q.shoot(); }`, film: `(q,f)=>{ q.fov=34-8*Math.min(1,f/24); }` },
  doveclose: { o: { sport: 'dove', club: 'sunflower', hour: 18, seed: 6 }, n: 60, max: 150,
    pre: `(q)=>{ const b=q.target(); b&&at(b.p,0.12); return q.fly.filter(b=>b.id==='dove'&&dist(b.p)<30).length>1; }`,
    bot: `(q,f,j)=>{ const b=(window.tg??=q.target()); if(!b||b.down||b.out) return; b.lead&&at(b.lead,0.3); if(f===27&&!j){ b.lead&&at(b.lead,1); q.shoot(); } }`,
    film: `(q,f)=>{ ${LK} const b=window.tg||q.target(),p=b.p; window.o3??=(()=>{ const l=Math.hypot(b.v.x,b.v.z)||1; return {x:b.v.x/l,z:b.v.z/l}; })(); const v=o3; if(!b.down&&b.st!=='fall'&&!window.hd) window.pp={x:p.x,y:p.y,z:p.z}; else window.hd=1; const P=window.pp; window.cam=(c)=>{ look(c,{x:P.x+v.x*2.4+v.z*1.7,y:P.y-0.7,z:P.z+v.z*2.4-v.x*1.7},P,42); }; return 0.7; }` },
  duck: { o: { sport: 'duck', club: 'marsh', hour: 7.1, seed: 6, dog: { ...DOG, breed: 'lab' } }, n: 120, max: 150,
    pre: `(q)=>{ q.fov=40; const f=q.flocks[0]; if(f){ f.want=0.95; f.m[0]&&at(f.m[0].p,0.1);} return q.flocks.some(f=>f.now&&f.m.length>2); }`,
    bot: `(q,f,j)=>{ const b=q.fly.filter(c=>!c.out&&c.lead).sort((a,b)=>dist(a.p)-dist(b.p))[0]; if(!b) return; const d=at(b.lead,0.16); if(f>24&&!j&&d<0.03&&++n%8===0) q.shoot(); }`, film: `(q,f)=>{ q.fov=40-12*Math.min(1,f/30); }` },
  duckland: { o: { sport: 'duck', club: 'marsh', hour: 7.1, seed: 6, dog: { ...DOG, breed: 'lab' } }, n: 60, max: 150,
    pre: `(q)=>{ const f=q.flocks[0]; if(f){ f.want=0.95; f.m[0]&&at(f.m[0].p,0.1);} return q.flocks.some(f=>f.now&&f.m.length>2)&&(window.w8=(window.w8||0)+1)>70; }`, bot: `(q,f,j)=>{ const b=q.fly.filter(c=>!c.out&&c.lead).sort((a,b)=>dist(a.p)-dist(b.p))[0]; if(!b) return; at(b.lead,0.2); if((f===27||f===41)&&!j){ at(b.lead,1); q.shoot(); } }`,
    film: `(q,f)=>{ ${LK} const L=q.flocks.find(f=>f.now&&f.m.length)?.m||[]; if(L.length){ let x=0,y=0,z=0; for(const b of L){x+=b.p.x/L.length;y+=b.p.y/L.length;z+=b.p.z/L.length;} window.dk={x,y,z}; } const g=window.dk; window.cam=(c)=>{ look(c,{x:q.eye.x+2.5,y:q.wl+0.7,z:q.eye.z-9},{x:g.x,y:g.y-0.3,z:g.z},34); }; return 0.8; }` },
  point: { o: PH, n: 46, max: 150, pre: walkUp(6.5), bot: `(q)=>{ q.held=9; }`,
    film: `(q,f)=>{ ${LK} window.cam=(c)=>{ const D=q.dog,p=D.pos,w=(window.sd??=lit(D.yaw)),a=D.yaw+(0.95-f*0.005)*w,r=3.2-f*0.01; look(c,{x:p.x+Math.sin(a)*r,y:D.y+1.15,z:p.z+Math.cos(a)*r},{x:p.x+Math.sin(D.yaw)*0.42,y:D.y+0.78,z:p.z+Math.cos(D.yaw)*0.42},48); }; }` },
  flush: { o: PH, n: 46, max: 150, pre: walkUp(6.5), bot: `(q,f,j)=>{ if(f===6&&!j) q.act(); }`,
    film: `(q,f)=>{ ${LK} const D=q.dog; window.h0??={...(q.cur||q.hid[0]).p}; const h=window.h0,b=q.birds[0]; window.cam=(c)=>{ const dx=D.pos.x-h.x,dz=D.pos.z-h.z,l=Math.hypot(dx,dz),t=b?{x:h.x+(b.p.x-h.x)*0.93,y:h.y+0.6+(b.p.y-h.y-0.6)*0.9,z:h.z+(b.p.z-h.z)*0.93}:{x:h.x+dx*0.35,y:h.y+0.7,z:h.z+dz*0.35}; look(c,{x:h.x-dx/l*3.2+dz/l*1.6,y:h.y+1.15,z:h.z-dz/l*3.2-dx/l*1.6},t,56); }; return f<8?1:0.42; }` },
  pheasant: { o: { ...PH, hour: 17.3 }, n: 56, max: 150, pre: walkUp(7.5) .replace('{ const', '{ q.fov=48; const'), bot: `(q,f,j)=>{ if(f===4&&!j) q.act(); const b=q.fly.find(c=>!c.out&&c.lead); if(b){ const d=at(b.t>0.4?b.lead:b.p,0.2); if(f===38&&!j) q.shoot(); } }`, film: `(q,f)=>{ q.fov=48-20*Math.min(1,Math.max(0,(f-6)/28)); }` },
  fetch: { o: PH, n: 46, max: 60, pre: `(q,i)=>{ if(!window.up1){ const h=q.cur||q.hid[0]; h.cock=1; h.n=1; at({x:h.p.x,y:h.p.y+1.2,z:h.p.z},0.05); const near=dist(h.p)<7.5; q.keys[near?'delete':'add']('KeyW'); if(q.dog.st==='point'&&near){ q.act(); window.up1=i; } } else { const b=q.fly.find(c=>!c.out&&c.lead); if(b){ const d=at(b.lead,0.2); if(i-window.up1>64&&d<0.03) q.shoot(); } } return q.dog.st==='bring'&&q.dog.t-q.dog.st0>0.35; }`, bot: `(q)=>{}`,
    film: `(q,f)=>{ ${LK} window.cam=(c)=>{ const D=q.dog,p=D.pos,a=D.yaw+1.15*(window.sd??=lit(D.yaw)); look(c,{x:p.x+Math.sin(a)*3.4,y:D.y+0.75,z:p.z+Math.cos(a)*3.4},{x:p.x+Math.sin(D.yaw)*0.35,y:D.y+0.78,z:p.z+Math.cos(D.yaw)*0.35},42); }; return 0.8; }` },
  b_pointer: breed('pointer', 0), b_gsp: breed('gsp', 0), b_lab: breed('lab', 2), b_setter: breed('setter', 0), b_brittany: breed('brittany', 0),
};
