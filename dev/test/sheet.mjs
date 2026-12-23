// Puts test pictures on one sheet: node test/sheet.mjs out.jpg columns a.jpg b.jpg ...
import { chromium } from 'playwright-core'; import { readFileSync } from 'node:fs';
const [o, n, ...f] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome' }), g = await b.newPage({ viewport: { width: 1600, height: 100 } });
await g.setContent(`<body style="margin:0;display:grid;gap:6px;background:#fff;grid-template-columns:repeat(${n},1fr)">` + f.map((x) => `<img style="width:100%" src="data:image/jpeg;base64,${readFileSync('test/out/' + x).toString('base64')}">`).join('')); await g.waitForTimeout(300);
await g.screenshot({ path: 'test/out/' + o, type: 'jpeg', quality: 85, fullPage: true }); await b.close();
