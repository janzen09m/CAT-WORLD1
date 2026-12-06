import { rollGenes, scoreOf, tierOfScore, catView } from '../src/shared.js';
import { catSVG } from '../src/cat.js';
let h = '<body style="margin:0;background:#241a45;display:flex;flex-wrap:wrap;font:12px sans-serif;color:#fff">';
for (let i = 0; i < 28; i++) { const g = rollGenes(1 + (i % 7) * 0.5), s = scoreOf(g), t = tierOfScore(s); h += `<div style="width:200px;height:200px;text-align:center">${catSVG(catView(g, t), { mood: i % 5 === 4 ? 'sleep' : 'happy' })}<div>Wert ${s}</div></div>`; }
await Bun.write('/tmp/prev.html', h);
