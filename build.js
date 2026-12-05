// Baut dist/worker.js (Worker inkl. eingebetteter Mini-App). Aufruf: bun build.js [--min]
import { $ } from 'bun';
const min = process.argv.includes('--min');
const c = await Bun.build({ entrypoints: ['src/client.js'], target: 'browser', minify: min });
if (!c.success) { console.error(c.logs); process.exit(1); }
const js = (await c.outputs[0].text()).replace(/<\/script/gi, '<\\/script');
const css = await Bun.file('src/style.css').text();
const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="theme-color" content="#140c2b"><title>Cat World</title>
<script src="https://telegram.org/js/telegram-web-app.js"></script><style>${min ? css.replace(/\s+/g, ' ') : css}</style></head>
<body><div id="app"></div><div id="modal"></div><div id="game"></div><div id="toast"></div><script type="module">${js}</script></body></html>`;
await Bun.write('src/_html.js', 'export const HTML = ' + JSON.stringify(html) + ';\n');
await Bun.write('dist/index.html', html);
const w = await Bun.build({ entrypoints: ['src/worker.js'], target: 'browser', format: 'esm', minify: min, external: ['*/_html.js', './_html.js'] });
if (!w.success) { console.error(w.logs); process.exit(1); }
await Bun.write('dist/worker.js', await w.outputs[0].text());
await Bun.write('dist/_html.js', "import h from './index.html';export const HTML=h;\n");
console.log('html', html.length, 'worker', (await Bun.file('dist/worker.js').text()).length, 'index', html.length);
