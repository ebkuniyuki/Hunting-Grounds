# Run from dev/:  npm i esbuild && python3 build.py   (writes ../index.html and ../sw.js)
import subprocess,hashlib,re,os,tempfile
r=lambda p:open(p,encoding='utf8').read()
T=tempfile.mkdtemp()
game=r('src/game.js')
full=r('src/vendor.js')+game.replace('/*ADDONS*/',r('src/look.js')+r('src/colorado.js')+r('src/gear.js')+r('src/ranch.js')+r('src/safari_animals.js')+r('src/safari_land.js')+r('src/safari.js')+r('src/safari_field.js')+r('src/wetlands_land.js')+r('src/wetlands.js')+r('src/drone.js')+r('src/outfit.js')+r('src/estate.js')+r('src/career.js')+r('src/safari_beasts.js')+r('src/safari_lands.js')+r('src/safari_life.js')+r('src/store.js')+r('src/kit.js')+r('src/home.js')+r('src/hud.js')+r('src/lodge.js')+r('src/fx.js')+r('src/app.js')+r('src/wild.js')+r('src/season.js')+r('src/camp.js')+r('src/mud.js')+r('src/events.js')+r('src/acreage.js')+r('src/stead.js')+r('src/exotics.js')+r('src/hand.js')+r('src/office.js')+r('src/ammo.js')+r('src/trail.js')+r('src/listen.js')+r('src/finds.js')+r('src/scout.js')+r('src/family.js')+r('src/shows.js')+r('src/reviews.js')+r('src/living.js')+r('src/notices.js')+r('src/safe.js')+r('src/phone.js')+r('src/polish.js')+r('src/clay_sim.js')+r('src/clay_land.js')+r('src/clay_teach.js')+r('src/clay_play.js')+r('src/field_life.js')+r('src/field_play.js')+r('src/heli.js')+r('src/covers.js')+r('src/grounds.js')+r('src/dev.js'))
open(T+'/full.js','w').write(full)
subprocess.run(['npx','esbuild',T+'/full.js','--minify','--charset=utf8','--target=safari15','--outfile='+T+'/min.js','--log-level=error','--define:__APP__=false','--define:__PAID__=false'],check=True)
js=r(T+'/min.js').replace('</script','<\\/script')
head=r('shell_head.html').replace('a Texas ranch. Track whitetail deer, hogs, coyotes, bobcats, turkeys and rabbits','a Texas ranch and in the Colorado high country. Track whitetail and mule deer, elk, black bear, hogs, coyotes, bobcats, turkeys and rabbits')
tail=r('shell_tail.html').replace('</style>',r('src/extra.css')+r('src/theme.css')+r('src/grounds.css')+'</style>',1)
page=head+'<script type="module">'+js+'</script>'+tail
open('../index.html','w',encoding='utf8').write(page)
v=hashlib.sha256(page.encode()).hexdigest()[:10]
old=r('../sw.js')
open('../sw.js','w').write(re.sub(r'[0-9a-f]{10}',v,old))
print(len(page),v)
