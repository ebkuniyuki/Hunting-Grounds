// Top-level names declared more than once across the bundle, which would overwrite each other without a warning. node test/names.mjs
// The app has three files of its own (host.js, packs.js, tester.js) and leaves dev.js out, so it is checked as a second list, and so is anything it uses that only dev.js has.
import { readFileSync } from 'node:fs';
let web = [];
for (const kind of ['website', 'app']) {
const order = [...readFileSync('build.py', 'utf8').matchAll(/r\('(src\/[a-z_]+\.js)'\)/g)].map((m) => m[1]), list = [...new Set(['src/vendor.js', 'src/game.js', ...order])], files = kind === 'app' ? list.flatMap((f) => (f === 'src/dev.js' ? ['src/host.js', 'src/packs.js', 'src/tester.js'] : [f])) : list, seen = {}; let bad = 0;
for (const f of files) {
  const t = readFileSync(f, 'utf8'), add = (n) => { (seen[n] ||= []).push(f); };
  // Walk the text once, skipping strings and comments, and read declarations at depth 0
  let d = 0, i = 0, st = [], decl = false, want = false, buf = '', prev = ''; const N = t.length;
  while (i < N) { const c = t[i]; if (c === '/' && t[i + 1] === '/') { i = t.indexOf('\n', i); if (i < 0) break; continue; } if (c === '/' && t[i + 1] === '*') { i = t.indexOf('*/', i) + 2; continue; }
    if (c === '/' && /[=(,:;!&|?{}\[\n]\s*$|return\s*$/.test(t.slice(Math.max(0, i - 12), i)) ) { let j = i + 1, cl = false; while (j < N && (t[j] !== '/' || cl)) { if (t[j] === '\\') j++; else if (t[j] === '[') cl = true; else if (t[j] === ']') cl = false; else if (t[j] === '\n') break; j++; } if (t[j] === '/') { i = j + 1; continue; } }
    if (c === '"' || c === "'") { let j = i + 1; while (t[j] !== c) j += t[j] === '\\' ? 2 : 1; i = j + 1; continue; }
    if (c === '`') { let j = i + 1; const skip = (j) => { while (t[j] !== '`') { if (t[j] === '\\') j += 2; else if (t[j] === '$' && t[j + 1] === '{') { let k = 1; j += 2; while (k) { if (t[j] === '`') j = skip(j + 1); else if (t[j] === '"' || t[j] === "'") { const q = t[j++], at = j; while (t[j] !== q) if (j > N) throw new Error(`${f}: a quote is never closed, near: ${t.slice(at - 40, at + 20)}`); else j += t[j] === '\\' ? 2 : 1; } else if (t[j] === '{') k++; else if (t[j] === '}') k--; j++; } } else j++; } return j; }; i = skip(j) + 1; continue; }
    if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--;
    if (d === 0) { const m = /^(?:var|let|const|function\*?|class|async function)\s+([\w$]+)/.exec(t.slice(i, i + 60)); if (m && !/[\w$.]/.test(t[i - 1] || ' ')) { add(m[1]); decl = /^(var|let|const)/.test(m[0]); i += m[0].length; continue; } if (c === ';') decl = false; if (decl && c === ',') { const k = /^,\s*([\w$]+)/.exec(t.slice(i, i + 60)); k && add(k[1]); } }
    i++; }
  if (d !== 0) console.log('could not follow', f, d);
}
for (const [n, fs] of Object.entries(seen)) if (fs.length > 1 && n !== 'extends' && new Set(fs).size > 1) { bad++; console.log(n.padEnd(12), fs.join(', ')); }
if (kind === 'app') { const all = files.filter((f) => f !== 'src/vendor.js').map((f) => readFileSync(f, 'utf8')).join('\n').split('\n').filter((l) => !l.includes('if (!__APP__)')).join('\n'); for (const n of web) if (!seen[n] && n !== 'DEV' && new RegExp('(?<![\\w$.`\'"])' + n.replace(/\$/g, '\\$') + '(?![\\w$`\'":])').test(all)) { bad++; console.log(n.padEnd(12), 'is only in dev.js, but the app uses it'); } } else web = Object.keys(seen).filter((n) => seen[n].includes('src/dev.js'));
bad ? ((process.exitCode = 1), console.log('STOP:', bad, 'names clash in the ' + kind + '. Rename the newer one.')) : process.argv[2] === 'quiet' || console.log(kind + ':', Object.keys(seen).length, 'names, none used twice'); }
