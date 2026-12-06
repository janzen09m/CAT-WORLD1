// Erzeugt das Dokument „Was macht eine krasse Katze aus?“ aus den echten Spielwerten. Aufruf: bun tools/rarity.js > out.html
import { RARITIES, RAR, GENES, SLOTS, TIER_PTS, TIER_MIN, COMBO, GENE_W, CHESTS, CHEST_ODDS, MAX_LVL, catRate, MARKET_FEE, recycleValue } from '../src/shared.js';
const pct = v => v >= 10 ? v.toFixed(0) + ' %' : v >= 1 ? v.toFixed(1) + ' %' : v >= 0.01 ? v.toFixed(2) + ' %' : '< 0,01 %';
const dec = s => s.replace('.', ',');
const chip = t => `<span class="chip" style="background:${RAR[RARITIES[t]].color}">${RAR[RARITIES[t]].name}</span>`;
let h = `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
body{font:13px/1.5 Helvetica,Arial,sans-serif;color:#1c1533;margin:0;padding:0 8px}
h1{font-size:28px;margin:0 0 4px}h2{font-size:19px;margin:26px 0 8px;border-bottom:3px solid #7C5CFF;padding-bottom:3px}h3{font-size:14.5px;margin:16px 0 5px}
.chip{color:#fff;font-weight:700;font-size:11px;padding:2px 9px;border-radius:9px;text-shadow:0 1px 1px #0005}
table{border-collapse:collapse;width:100%;margin:6px 0 10px}td,th{border:1px solid #d8d2ee;padding:4px 8px;text-align:left}th{background:#efeaff}
.box{background:#f6f2ff;border-left:5px solid #FF6FB5;padding:8px 12px;margin:10px 0}.mu{color:#6b6490}
</style></head><body>
<h1>🐱 Cat World: Was macht eine krasse Katze aus?</h1><div class="mu">Seltenheiten, Gene und Wert, alle Zahlen direkt aus dem Spiel</div>
<h2>1. Das Prinzip: Jede Katze ist ein Unikat</h2>
<p>Jede Katze besteht aus <b>7 Genen</b>: ${SLOTS.map(s => GENES[s].label).join(', ')}. Die Kombination aller 7 Gene gibt es auf der Welt <b>nur ein einziges Mal</b>. Wird eine Katze verabschiedet, wird ihre Kombination nie wieder vergeben. Jede Katze hat zusätzlich eine eigene Nummer (#) und der Entdecker bleibt für immer festgehalten.</p>
<p>Aus den Genen ergibt sich der <b>Katzenwert</b>. Er bestimmt die <b>Seltenheit</b>, das Einkommen und den Handelswert.</p>
<h2>2. So wird der Katzenwert berechnet</h2>
<p>Jedes Gen hat eine eigene Seltenheit. Diese bringt Punkte:</p>
<table><tr><th>Gen-Seltenheit</th>${RARITIES.map((r, i) => `<td>${chip(i)}</td>`).join('')}</tr><tr><th>Punkte</th>${TIER_PTS.map(p => `<td><b>${p}</b></td>`).join('')}</tr></table>
<p>Alle 7 Gen-Punkte werden addiert. Danach gibt es einen <b>Kombo-Bonus</b>, wenn mehrere starke Gene (Episch oder besser) zusammenkommen:</p>
<table><tr><th>Starke Gene (Episch+)</th>${COMBO.slice().reverse().map(([n]) => `<td>ab ${n}</td>`).join('')}</tr><tr><th>Multiplikator</th>${COMBO.slice().reverse().map(([, m]) => `<td><b>×${dec(String(m))}</b></td>`).join('')}</tr></table>
<div class="box"><b>Katzenwert = (Summe der Gen-Punkte) × Kombo-Bonus</b></div>
<h2>3. Die Seltenheiten der ganzen Katze</h2>
<table><tr><th>Seltenheit</th><th>Katzenwert ab</th><th>Einkommen auf Lv 1 (ab Mindestwert)</th><th>Einkommen auf Lv ${MAX_LVL}</th><th>Verabschieden bringt</th></tr>
${RARITIES.map((r, i) => `<tr><td>${chip(i)}</td><td><b>${TIER_MIN[i]}</b></td><td>${catRate(Math.max(1, TIER_MIN[i]), 1)} 🪙/Std.</td><td>${catRate(Math.max(1, TIER_MIN[i]), MAX_LVL)} 🪙/Std.</td><td>${recycleValue(Math.max(1, TIER_MIN[i]))} ✨</td></tr>`).join('')}</table>
<h2>4. Was eine „krasse“ Katze ausmacht</h2>
<ul>
<li><b>Viele seltene Gene gleichzeitig.</b> Ein einzelnes legendäres Gen bringt ${TIER_PTS[4]} Punkte, ein mythisches ${TIER_PTS[5]}. Das ist so viel wie ${Math.round(TIER_PTS[5] / TIER_PTS[0])} gewöhnliche Gene zusammen.</li>
<li><b>Der Kombo-Bonus.</b> Mit 2 starken Genen ×1,2, mit 3 ×1,5, mit 4 ×2 und mit 5 ×3. Eine Katze mit 5 starken Genen ist weit mehr wert als die Summe ihrer Teile.</li>
<li><b>Aura und Fell</b> sind die auffälligsten Gene: Sie sieht jeder sofort im Bild. Seltene Auren leuchten und glitzern.</li>
<li><b>Ein einmaliges Gen ist Gold wert:</b> In der Katzenansicht steht bei jedem Gen, wie oft es auf der Welt vorkommt. Je kleiner die Zahl, desto exklusiver.</li>
<li><b>Platz in der Weltrangliste:</b> „Nr. X von Y“ und „besser als Z % aller Katzen“ zeigt, wo deine Katze im Vergleich steht.</li>
</ul>
<p><b>Faustregel:</b> Episch (ab Wert ${TIER_MIN[3]}) ist schon eine richtig gute Katze, Legendär (ab ${TIER_MIN[4]}) gehört zu den Top-Funden, Mythisch (ab ${TIER_MIN[5]}) ist eine absolute Ausnahme.</p>
<h2>5. Wie selten ist was? Chancen pro Truhe</h2>
<p>Ungefähre Chancen für die Seltenheit der Katze (per Simulation von 60.000 Truhen je Sorte ermittelt):</p>
<table><tr><th>Truhe</th>${RARITIES.map((r, i) => `<th>${RAR[r].name}</th>`).join('')}</tr>
${Object.values(CHESTS).map(c => `<tr><td><b>${c.name}</b></td>${CHEST_ODDS[c.id].map(v => `<td>${pct(v)}</td>`).join('')}</tr>`).join('')}</table>
<p class="mu">Glücksgarantie: Spätestens jede 10. Truhe ab Saphir ist Episch oder besser, spätestens jede 30. ab Arkan ist Legendär oder besser.</p>
<h2>6. Wie selten ist ein einzelnes Gen?</h2>
<p>Gewichte der Gen-Seltenheiten in einer Holztruhe (bessere Truhen verschieben die Chancen zu den seltenen Genen):</p>
<table><tr><th>Gen-Seltenheit</th>${RARITIES.map((r, i) => `<td>${chip(i)}</td>`).join('')}</tr><tr><th>Anteil je Eintrag (relativ)</th>${GENE_W.map(w => `<td>${w}</td>`).join('')}</tr></table>
<p class="mu">Je höher die Seltenheit, desto weniger Einträge gibt es und desto kleiner ist das Gewicht. Ein mythisches Gen ist rund ${Math.round(GENE_W[0] / GENE_W[5])}-mal seltener als ein gewöhnliches.</p>
`;
for (const s of SLOTS) {
  const list = GENES[s].list.filter(e => !e.z);
  const tw = list.reduce((a, e) => a + GENE_W[e.tier], 0);
  h += `<h3>${GENES[s].label}</h3><table><tr><th>Gen</th><th>Seltenheit</th><th>Punkte</th><th>Chance (Holztruhe)</th></tr>` +
    list.slice().sort((a, b) => b.tier - a.tier).map(e => `<tr><td>${e.name}</td><td>${chip(e.tier)}</td><td>${TIER_PTS[e.tier]}</td><td>${pct((GENE_W[e.tier] / tw) * 100)}</td></tr>`).join('') + '</table>';
}
h += `<h2>7. Handel</h2><ul><li>Jede Katze kann auf dem <b>Markt</b> verkauft werden. Gebühr: ${Math.round(MARKET_FEE * 100)} %.</li><li>Katzen können <b>1:1 getauscht</b> werden, optional mit Coins als Ausgleich.</li><li>Käufer sehen alle Gene, den Weltrang, Besitzer und Entdecker.</li><li>Das Level bleibt bei der Katze, wenn sie den Besitzer wechselt.</li></ul></body></html>`;
console.log(h);
