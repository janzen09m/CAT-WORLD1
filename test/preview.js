import { CATS } from '../src/shared.js';
import { catSVG } from '../src/cat.js';
const pick = [1,2,4,8,11,12,14,19,21,24,27,28,29,30,31,32,34,35,37,38,39,41,43,45,46,47,48,36];
const mood = ['happy','ok','sad','sleep'];
let h = '<body style="margin:0;background:#241a45;display:flex;flex-wrap:wrap;font:12px sans-serif;color:#fff">';
pick.forEach((id,i)=>{ const c=CATS[id-1]; h+=`<div style="width:200px;height:200px;text-align:center">${catSVG(c,{mood:mood[i%4==3?3:(i%7==5?2:0)]})}<div>${c.n}</div></div>`;});
await Bun.write('/tmp/prev.html', h);
