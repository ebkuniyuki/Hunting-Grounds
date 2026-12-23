// Same as coll.py. node test/coll.mjs src/yourfile.js  (run from dev/)
import { readFileSync as r } from 'node:fs';
const v = r('src/vendor.js', 'utf8') + r('src/game.js', 'utf8');
for (const f of process.argv.slice(2)) {
  const a = r(f, 'utf8'), names = new Set();
  for (const m of a.matchAll(/^(?:var|let|const|function|class) ([A-Za-z_$][\w$]*)/gm)) names.add(m[1]);
  for (const m of a.matchAll(/^var .*?, ([A-Za-z_$][\w$]*) = /gm)) names.add(m[1]);
  for (const n of [...names].sort()) { const c = [...v.matchAll(new RegExp('(?<![\\w$.\'"`-])' + n.replace(/\$/g, '\\$') + '(?![\\w$])\\s*(?:=[^=>]|\\()', 'g'))].length; if (c) console.log(f, n, c); }
}
