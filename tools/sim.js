import { rollGenes, scoreOf, tierOfScore, CHESTS, RARITIES } from '../src/shared.js';
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const N = 60000, rng = mulberry(12345);
const out = {};
for (const c of Object.values(CHESTS)) {
  const cnt = [0,0,0,0,0,0]; const scores=[];
  for (let i=0;i<N;i++){ const sc=scoreOf(rollGenes(c.luck,rng)); cnt[tierOfScore(sc)]++; scores.push(sc);}
  scores.sort((a,b)=>a-b);
  out[c.id]={pct:cnt.map(x=>+(x/N*100).toFixed(2)), med:scores[N>>1], p99:scores[Math.floor(N*.99)], max:scores[N-1]};
}
console.log(JSON.stringify(out,null,1));
