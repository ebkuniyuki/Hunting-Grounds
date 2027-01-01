// Same as build.py, for computers without Python. Run from dev/: npm i esbuild && node build.mjs
//   node build.mjs          the web game: ../index.html and ../sw.js
//   node build.mjs app      the iPhone app: ../app/www/index.html, without developer mode, the test store and the browser's install parts
//   node build.mjs preview  the web page with a pretend App Store, for showing the paid parts: test/out/preview.html
//   node build.mjs apptest  the same page with window.HG, for tests on a computer: test/out/app.html
import { readFileSync as rf, writeFileSync as wf, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
// Two files using one name would silently break each other (it broke the ranch in the app builds 7 to 11), so every build looks for that, website and app
const names = () => { try { execFileSync('node', [new URL('test/names.mjs', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), 'quiet'], { stdio: 'inherit', cwd: new URL('.', import.meta.url) }); } catch { process.exitCode = 1; } };
const need = (d) => { try { return createRequire(new URL(d, import.meta.url))('esbuild'); } catch { return null; } }, { transformSync } = need('./x.js') || need('../app/x.js') || (console.error('Run npm install in app/ or npm i esbuild in dev/ first.'), process.exit(1));
const MODE = process.argv[2] || 'web', TRY = MODE === 'preview', APP = MODE !== 'web' && !TRY;
const r = (p) => rf(new URL(p, import.meta.url), 'utf8');
const ADDONS = rf(new URL('build.py', import.meta.url), 'utf8').match(/r\('src\/(?!game|vendor|extra)[a-z_]+\.js'\)/g).map((s) => s.slice(3, -2));
if (APP) ADDONS.splice(ADDONS.indexOf('src/dev.js'), 1, 'src/host.js', 'src/packs.js', 'src/tester.js');
if (TRY) ADDONS.splice(ADDONS.indexOf('src/dev.js'), 0, 'src/pretend.js');
const info = APP ? JSON.parse(rf(new URL('../app/app.json', import.meta.url), 'utf8')) : null;
const once = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('expected once: ' + a); return t.replace(a, () => b); };
let full = r('src/vendor.js') + r('src/game.js').replace('/*ADDONS*/', () => ADDONS.map(r).join(''));
if (APP) { full = once(full, 'var GAME = {', `var DEV = { o: {} }, GAME = ${JSON.stringify({ name: info.name, version: info.version, privacy: info.privacyUrl })}, WEBGAME = {`); if (MODE === 'app') full = once(full, '((window.HG = l6),', '('); }
const js = transformSync(full, { minify: true, charset: 'utf8', target: 'safari15', logLevel: 'error', define: { __APP__: String(APP), __PAID__: String(APP || TRY) } }).code.replaceAll('</script', '<\\/script');
const swap = r('build.py').match(/\.replace\('(a Texas ranch\. .*?)','(.*?)'\)/);
let head = r('shell_head.html').replace(swap[1], () => swap[2]);
if (APP) head = head.replace(/<meta name="claude:search"[^>]*>\s*/, '').replace(/<link rel="manifest"[\s\S]*?<\/script>/, '').replace(/<meta name="(apple-)?mobile-web-app[^>]*>\s*/g, '');
const css = r('src/extra.css') + r('src/theme.css') + r('src/grounds.css');
const tail = r('shell_tail.html').replace('</style>', () => (APP ? css.replace(/\/\*[\s\S]*?\*\//g, '') : css) + '</style>');
let page = head + '<script type="module">' + js + '</script>' + tail;
if (APP) {
  if (info.name !== 'Tinestead') page = page.replaceAll('Tinestead', info.name);
  const bad = ['GODMODE', 'Developer mode', 'gold tags', 'Test store', 'beforeinstallprompt', 'serviceWorker', 'manifest.webmanifest', 'claude:search', ...(MODE === 'app' ? ['window.HG'] : [])].filter((w) => page.includes(w));
  if (bad.length) { console.error('These must not be in the app: ' + bad.join(', ')); process.exit(1); }
  const to = new URL(MODE === 'app' ? '../app/www/index.html' : 'test/out/app.html', import.meta.url); mkdirSync(new URL('.', to), { recursive: true }); wf(to, page); console.log(MODE, page.length); names(); process.exit();
}
if (TRY) { wf(new URL('test/out/preview.html', import.meta.url), page); console.log(MODE, page.length); process.exit(); }
wf(new URL('../index.html', import.meta.url), page);
const v = createHash('sha256').update(page).digest('hex').slice(0, 10), sw = new URL('../sw.js', import.meta.url);
wf(sw, rf(sw, 'utf8').replace(/[0-9a-f]{10}/g, v));
console.log(page.length, v, ADDONS.join(' '));
names();
