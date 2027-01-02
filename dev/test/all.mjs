// Runs the regular tests with the right arguments and enough time, and ends with one list.
//   node build.mjs && node build.mjs app && node build.mjs apptest
//   node test/all.mjs [quick|game|packs|full] [app|web] [--jobs 2] [--only word]
// quick: files and rules, a few minutes. game: quick and the main parts of the game. packs: the purchases, up to 9 minutes for each part. full: all of these.
// Not in here: pictures to look at, speed, mission bots, the full polish check (node test/polish.mjs) and longer modes of some tests. See HANDOFF.md.
// `safe`, `messages` and `monkey` restart the page, so they serve it over http by themselves: Chrome may forget what a page opened as a file has stored. `safe saves` can still fail on a very busy machine: run it alone before you call it a fault.
// The app page is the default, because that is what players get. `facts` always reads the website version.
// "passed": the test judges, ended in time by itself, and has no BAD, FAIL or BROKE line and no page error.
// "ran": the test only prints values, and only a crash, a page error or a line named in the list can fail it (`facts` does not even see page errors). Read its log in test/out/all/.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path'; import { cpus } from 'node:os';
const stopWith = (t) => { console.log(t); process.exit(2); };
const HERE = resolve(import.meta.dirname, '..'), args = process.argv.slice(2), opt = (k) => { const i = args.indexOf('--' + k); return i < 0 ? null : args.splice(i, 2)[1]; };
const j = opt('jobs'), jobs = Math.max(1, +(j === undefined ? 'x' : j ?? Math.min(2, cpus().length))), only = opt('only'), page = args.includes('web') ? 'web' : 'app', left = args.filter((a) => a !== 'web' && a !== 'app'), set = left[0] || 'quick';
if (Number.isNaN(jobs) || only === undefined || (args.includes('web') && args.includes('app'))) stopWith('Give a number after --jobs, a word after --only, and only one of app and web.');
if (left.length > 1 || !['quick', 'game', 'packs', 'full'].includes(set)) { console.log('Say one of quick, game, packs or full, and app or web. Not understood:', left.join(' ')); process.exit(2); }
// [call, seconds, more]. more.show: the test only prints. more.need: a line that must be there. more.bad: a line that must not. more.on: only for that page. more.later: not on every branch yet.
const show = { show: 1 }, QUICK = [
  ['names', 60], ['polish --quick', 120], ['rules texas colorado wetlands savanna', 540, { need: /^\s*ok\b/m }], ['facts', 240, { show: 1, need: /files \d+ tests \d+/ }], ['messages', 300, { later: 1 }], ['keys1', 240, show],
], GAME = [
  ['family 844 390', 300], ['named', 240], ['guests', 240, show], ['office tap', 300], ['bigherd', 300, { bad: /BROKE|[1-9]\d* broken/ }], ['day0', 240], ['plan', 300, { need: /^problems: none/m }], ['crew', 300, { show: 1, bad: /NOT BOUGHT/ }], ['talk', 300],
  ['gates', 300, show], ['cross', 300, show], ['guided', 300, show], ['estate all', 540, show], ['yard', 300, show], ['career field', 240, show], ['career client', 240, show], ['career2 rules', 240, show], ['career2 new', 240, show], ['career2 broken', 240, show],
  ['kit use', 240, { show: 1, bad: /\b(ERR_|none_)/ }], ['home use', 300, show], ['ammo use', 300, show], ['ammo bows', 300, show], ['camp shop', 240, show], ['camp use texas', 300, show], ['lodge use', 300, show], ['fest dates', 240, show], ['fest goals texas', 300, show],
  ['mix', 300, show], ['living', 300], ['trail kinds', 300, show], ['trail pay', 300, show], ['listen play', 300, show], ['finds play', 300, show], ['scout', 300, { show: 1, bad: /NOT STEADY|NO CHANGE|does NOT/ }], ['drone', 300, show], ['wild2 age', 300],
  ['mud garage', 240, show], ['hud', 540, show], ['monkey 1 2 400', 540, { later: 1 }], ['overlap', 300], ['labels', 300, { later: 1 }], ['ranchfree', 300, { later: 1 }], ['homeshot', 300], ['guide_look', 540, { later: 1 }], ['ground', 540, { later: 1 }], ['growth', 300, { on: 'app', later: 1 }], ['wildweek', 540, { later: 1 }], ['apphost', 300, { on: 'app' }], ['safe saves', 300], ['safe hunt', 300],
], PACKS = [1, 2, 3, 4, 5, 6].map((n) => [`packs 844 390 ${n}`, 560, { on: 'app', need: /all good/ }]);
const LIST = { quick: QUICK, game: [...QUICK, ...GAME], packs: PACKS, full: [...QUICK, ...GAME, ...PACKS] }[set].filter(([c, , m = {}]) => (!m.on || m.on === page) && (!only || c.includes(only)));
if (!LIST.length) { console.log('No test fits that.'); process.exit(2); }
// Pages must be newer than everything they are built from. The purchase tests read all three pages.
const files = { web: resolve(HERE, '../index.html'), app: resolve(HERE, 'test/out/app.html') }, www = resolve(HERE, '../app/www/index.html'), src = [...readdirSync(resolve(HERE, 'src')).map((f) => 'src/' + f), 'shell_head.html', 'shell_tail.html', 'build.mjs', 'build.py', '../app/app.json'].map((f) => statSync(resolve(HERE, f)).mtimeMs);
const old = [[files.web, ''], [www, ' app'], [files.app, ' apptest']].filter(([f]) => (f === files[page] || LIST.some(([c]) => c.startsWith('packs') || (c === 'facts' && f === files.web))) && (!existsSync(f) || statSync(f).mtimeMs < Math.max(...src)));
if (old.length) { console.log('A page is missing or older than the code. Build first: ' + old.map(([, k]) => 'node build.mjs' + k).join(' && ')); process.exit(2); }
const OUT = resolve(HERE, 'test/out/all'), R = []; rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const live = new Set(), stop = () => { for (const pid of live) try { process.kill(-pid, 'SIGKILL'); } catch {} process.exit(130); }; process.on('SIGINT', stop); process.on('SIGTERM', stop);
const run = ([call, sec, m = {}]) => new Promise((done) => {
  const [name, ...rest] = call.split(' '), file = resolve(HERE, 'test', name + '.mjs'), t = Date.now(), log = call.replace(/\W+/g, '_') + '.txt';
  const fin = (state, why = '') => { const r = { call, state, why, sec: Math.round((Date.now() - t) / 1000) }; R.push(r); console.log(`${state.padEnd(7)} ${String(r.sec).padStart(4)}s  ${call}${why ? '  ' + why : ''}`); done(); };
  if (!existsSync(file)) return m.later ? fin('missing', 'not on this branch') : fin('FAILED', 'there is no such test file');
  const text = readFileSync(file, 'utf8'); let out = '', late = false; const p = spawn(process.execPath, [file, ...rest], { cwd: HERE, detached: true, env: { ...process.env, HG_PAGE: files[page] }, stdio: ['ignore', 'pipe', 'pipe'] });
  live.add(p.pid); p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d));
  const clock = setTimeout(() => { late = true; try { process.kill(-p.pid, 'SIGKILL'); } catch {} }, sec * 1000);
  p.on('close', (code, sig) => { live.delete(p.pid);
    clearTimeout(clock); writeFileSync(resolve(OUT, log), out);
    const bad = out.split('\n').find((l) => /^\s*(BAD|FAIL|STOP|BOOT FAIL)\b|^\d+ FAILED/.test(l) || m.bad?.test(l));
    if (late) return fin('FAILED', `not finished after ${sec}s`);
    if (code !== 0) return fin('FAILED', bad?.trim().slice(0, 140) || `ended with ${code ?? sig}`);
    if (bad) return fin('FAILED', bad.trim().slice(0, 140));
    if (/\breport\(\)/.test(text) && !/no page errors/.test(out)) return fin('FAILED', (/^.*\bError\b.*$/m.exec(out)?.[0].trim() || 'it never reached its end').slice(0, 140));
    if (m.need && !m.need.test(out)) return fin('FAILED', 'the line that shows it did its work is not there');
    fin(m.show ? 'ran' : 'passed');
  });
});
const todo = [...LIST]; await Promise.all(Array.from({ length: jobs }, async () => { while (todo.length) await run(todo.shift()); }));
const of = (s) => R.filter((r) => r.state === s);
console.log(`\n${page} page: ${of('passed').length} passed, ${of('ran').length} only ran, ${of('FAILED').length} failed, ${of('missing').length} not on this branch`);
for (const r of of('FAILED')) console.log(`  FAILED ${r.call}: ${r.why}`);
console.log('Logs: test/out/all/'); process.exit(of('FAILED').length || of('missing').length === R.length ? 1 : 0);
