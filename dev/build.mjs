// Same as build.py, for computers without Python. Run from dev/: npm i esbuild && node build.mjs
import { readFileSync as rf, writeFileSync as wf } from 'node:fs';
import { createHash } from 'node:crypto';
import { transformSync } from 'esbuild';
const r = (p) => rf(new URL(p, import.meta.url), 'utf8');
const ADDONS = rf(new URL('build.py', import.meta.url), 'utf8').match(/r\('src\/(?!game|vendor|extra)[a-z_]+\.js'\)/g).map((s) => s.slice(3, -2));
const full = r('src/vendor.js') + r('src/game.js').replace('/*ADDONS*/', () => ADDONS.map(r).join(''));
const js = transformSync(full, { minify: true, charset: 'utf8', target: 'safari15', logLevel: 'error' }).code.replaceAll('</script', '<\\/script');
const swap = r('build.py').match(/\.replace\('(a Texas ranch\. .*?)','(.*?)'\)/);
const head = r('shell_head.html').replace(swap[1], () => swap[2]);
const tail = r('shell_tail.html').replace('</style>', () => r('src/extra.css') + '</style>');
const page = head + '<script type="module">' + js + '</script>' + tail;
wf(new URL('../index.html', import.meta.url), page);
const v = createHash('sha256').update(page).digest('hex').slice(0, 10), sw = new URL('../sw.js', import.meta.url);
wf(sw, rf(sw, 'utf8').replace(/[0-9a-f]{10}/g, v));
console.log(page.length, v, ADDONS.join(' '));
// Two files using one name would silently break each other, so look for that every time
try { (await import('node:child_process')).execFileSync('node', [new URL('test/names.mjs', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), 'quiet'], { stdio: 'inherit', cwd: new URL('.', import.meta.url) }); } catch { process.exitCode = 1; }
