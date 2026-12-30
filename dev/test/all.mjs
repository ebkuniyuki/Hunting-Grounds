// Runs the regular tests with the right arguments and enough time, and ends with one list.
//   node build.mjs && node build.mjs app && node build.mjs apptest
//   node test/all.mjs [quick|game|packs|full] [app|web] [--jobs 2] [--only word]
// quick: files and rules, a few minutes. game: quick and every part of the game. packs: only the purchases, up to 9 minutes for each part.
// full: everything. The app page is the default, because that is what players get. A test that this branch does not have is named, not counted.
// A test counts as passed only if it ends by itself, in time, with no BAD or FAIL line, no page error and its own closing line.
// "ran" means the test judges nothing: it prints values and only a crash or a page error can fail it. Read its log in test/out/all/.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path'; import { cpus } from 'node:os';
const HERE = resolve(import.meta.dirname, '..'), args = process.argv.slice(2), opt = (k) => { const i = args.indexOf('--' + k); return i < 0 ? null : args.splice(i, 2)[1]; };
const jobs = Math.max(1, +(opt('jobs') || Math.min(2, cpus().length))), only = opt('only'), page = args.includes('web') ? 'web' : 'app', left = args.filter((a) => a !== 'web' && a !== 'app'), set = left[0] || 'quick';
if (left.length > 1 || !['quick', 'game', 'packs', 'full'].includes(set)) { console.log('Say one of quick, game, packs or full, and app or web. Not understood:', left.join(' ')); process.exit(2); }
// [call, seconds, closing line]. The closing line is what the test prints when it got to its end.
const END = /no page errors|all good/, QUICK = [
  ['names', 60, /./], ['polish --quick', 120, /./], ['rules', 240], ['facts', 240, /./], ['messages', 240], ['keys1', 240],
], GAME = [
  ['family 844 390', 300], ['named', 240], ['guests', 240], ['office tap', 300], ['bigherd', 300], ['day0', 240], ['plan', 300], ['crew', 300], ['talk', 300], ['gates', 300], ['cross', 300], ['guided', 300],
  ['estate all', 540], ['yard', 300], ['career field', 240], ['career client', 240], ['career2 rules', 240], ['career2 new', 240], ['career2 broken', 240], ['kit use', 240], ['home use', 540],
  ['ammo use', 300], ['ammo bows', 300], ['camp shop', 240], ['camp use texas', 300], ['lodge use', 300], ['fest dates', 240], ['fest goals texas', 300], ['mix', 300], ['living', 300],
  ['trail kinds', 300], ['trail pay', 300], ['listen play', 300], ['finds play', 300], ['scout', 300], ['drone', 300], ['wild2 age', 300], ['mud garage', 240], ['hud', 540], ['overlap', 300],
  ['labels', 300], ['guide_look', 540], ['ground', 540], ['growth', 300, END, 'app'], ['apphost', 300, END, 'app'], ['safe saves', 300], ['safe hunt', 300],
], PACKS = [1, 2, 3, 4, 5, 6].map((n) => [`packs 844 390 ${n}`, 560, END, 'app']);
const LIST = { quick: QUICK, game: [...QUICK, ...GAME], packs: PACKS, full: [...QUICK, ...GAME, ...PACKS] }[set].filter(([c, , , p]) => (!p || p === page) && (!only || c.includes(only)));
if (!LIST.length) { console.log('No test fits that.'); process.exit(2); }
const files = { web: resolve(HERE, '../index.html'), app: resolve(HERE, 'test/out/app.html') }, src = readdirSync(resolve(HERE, 'src')).map((f) => statSync(resolve(HERE, 'src', f)).mtimeMs);
if (!existsSync(files[page]) || statSync(files[page]).mtimeMs < Math.max(...src)) { console.log(`The ${page} page is missing or older than the code. Build first: node build.mjs${page === 'app' ? ' apptest' : ''}`); process.exit(2); }
const OUT = resolve(HERE, 'test/out/all'), R = []; rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const live = new Set(), stop = () => { for (const pid of live) try { process.kill(-pid, 'SIGKILL'); } catch {} process.exit(130); }; process.on('SIGINT', stop); process.on('SIGTERM', stop);
const run = ([call, sec, end = END]) => new Promise((done) => {
  const [name, ...rest] = call.split(' '), file = resolve(HERE, 'test', name + '.mjs'), t = Date.now(), log = call.replace(/\W+/g, '_') + '.txt';
  const fin = (state, why = '') => { const r = { call, state, why, sec: Math.round((Date.now() - t) / 1000) }; R.push(r); console.log(`${state.padEnd(7)} ${String(r.sec).padStart(4)}s  ${call}${why ? '  ' + why : ''}`); done(); };
  if (!existsSync(file)) return fin('missing', 'not on this branch');
  const text = readFileSync(file, 'utf8'); let out = '', late = false; const p = spawn(process.execPath, [file, ...rest], { cwd: HERE, detached: true, env: { ...process.env, HG_PAGE: files[page] }, stdio: ['ignore', 'pipe', 'pipe'] });
  live.add(p.pid); p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d));
  const clock = setTimeout(() => { late = true; try { process.kill(-p.pid, 'SIGKILL'); } catch {} }, sec * 1000);
  p.on('close', (code, sig) => { live.delete(p.pid);
    clearTimeout(clock); writeFileSync(resolve(OUT, log), out);
    const bad = out.split('\n').find((l) => /^\s*(BAD|FAIL|STOP|BOOT FAIL)\b/.test(l));
    if (late) return fin('FAILED', `not finished after ${sec}s`);
    if (code !== 0) return fin('FAILED', bad?.trim().slice(0, 140) || `ended with ${code ?? sig}`);
    if (bad) return fin('FAILED', bad.trim().slice(0, 140));
    if (!(/\breport\(\)/.test(text) ? /no page errors/ : end).test(out)) return fin('FAILED', (/^.*\bError\b.*$/m.exec(out)?.[0].trim() || 'it never reached its end').slice(0, 140));
    fin(/\b(BAD|FAIL)\b|process\.exit(Code = |\()[^)]*1/.test(text) ? 'passed' : 'ran');
  });
});
const todo = [...LIST]; await Promise.all(Array.from({ length: jobs }, async () => { while (todo.length) await run(todo.shift()); }));
const of = (s) => R.filter((r) => r.state === s);
console.log(`\n${page} page: ${of('passed').length} passed, ${of('ran').length} only ran, ${of('FAILED').length} failed, ${of('missing').length} not on this branch`);
for (const r of of('FAILED')) console.log(`  FAILED ${r.call}: ${r.why}`);
console.log('Logs: test/out/all/'); process.exit(of('FAILED').length || of('missing').length === R.length ? 1 : 0);
