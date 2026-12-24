// Runs a live-site check against the build on this PC, over http so offline play works too. node test/local7.mjs [live7.mjs]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { resolve, extname, sep } from 'node:path';
const root = resolve('..'), type = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (q, r) => {
  const f = resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root + sep)) return r.writeHead(403).end();
  try { const d = await readFile(f); r.writeHead(200, { 'content-type': type[extname(f)] || 'application/octet-stream' }).end(d); } catch { r.writeHead(404).end(); }
});
server.listen(0, '127.0.0.1', () => {
  const p = spawn(process.execPath, ['test/' + (process.argv[2] || 'live7.mjs'), `http://localhost:${server.address().port}/`], { stdio: 'inherit' });
  p.on('exit', (code) => { server.close(); process.exit(code ?? 1); });
});
