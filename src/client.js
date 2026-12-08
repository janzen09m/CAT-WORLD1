// CAT WORLD – Mini-App (Client)
import {
  RAR, RARITIES, GENES, SLOTS, TIER_PTS, TIER_MIN, COMBO, CHESTS, CHEST_ODDS, KEY_SHARDS, PITY_EPIC, PITY_LEG, FEED_COST, PLAY_COOLDOWN_MS, MAX_LVL,
  INCOME_CAP_H, DECAY, EXPEDITIONS, QUESTS, DAILY, WHEEL, MARKET_FEE, xpForLevel, catRate, upgradeCost, moodOf, recycleValue,
  catName, catView, genesOf, traitsOf, rollGenes, scoreOf, tierOfScore,
} from './shared.js';
import { catSVG, catSilhouette, chestSVG } from './cat.js';

const tg = window.Telegram && window.Telegram.WebApp;
const DEV = new URLSearchParams(location.search).get('dev');
const WORKER = 'https://catworld.janzen09m.workers.dev';
const $ = s => document.querySelector(s);
const app = $('#app');
let S = null, off = 0, tab = 'home', flt = -1, sortBy = 'score', modal = null, mStack = [], busy = false, top = null;
let T = { sec: 'market', sort: 'score', tier: -1, market: null, trades: null };
let ADM = { stats: null, users: null, q: '', sort: 'seen', page: 0, bc: null };
let apiBase = '';

const nowS = () => Date.now() + off;
const fmt = n => Math.floor(n).toLocaleString('de-DE');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hap = (t = 'light') => { try { tg && tg.HapticFeedback.impactOccurred(t); } catch (e) {} };
const hapN = t => { try { tg && tg.HapticFeedback.notificationOccurred(t); } catch (e) {} };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
const KEYNAME = { kw: ['Holz', '#C27B3A'], kb: ['Saphir', '#3B82F6'], ke: ['Arkan', '#8B5CF6'], kl: ['Legendär', '#F59E0B'] };

// ---------- Netzwerk ----------
// Antwortet der Server nicht mit JSON (z. B. weil die App von einer anderen Adresse geladen wurde), wird automatisch der Worker direkt angefragt.
async function call(base, path, body) {
  const r = await fetch(base + '/api/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', 'x-init': (tg && tg.initData) || '', ...(DEV ? { 'x-dev': DEV } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const txt = await r.text();
  let j; try { j = JSON.parse(txt); } catch (e) { j = null; }
  return { r, j };
}
async function api(path, body) {
  let res;
  try {
    res = await call(apiBase, path, body);
    if (!res.j && apiBase !== WORKER) { apiBase = WORKER; res = await call(apiBase, path, body); }
  } catch (e) {
    if (apiBase !== WORKER) { try { apiBase = WORKER; res = await call(apiBase, path, body); } catch (e2) { res = null; } } else res = null;
  }
  if (!res || !res.j) { toast('Keine Verbindung 📡 Bitte gleich nochmal versuchen.', 'err'); throw Object.assign(new Error('Keine Verbindung zum Server.'), { net: true }); }
  const { r, j } = res;
  if (!r.ok) { if (j.err !== 'setup') toast(j.err || 'Fehler', 'err'); throw Object.assign(new Error(j.err), { setup: j.err === 'setup' }); }
  const st = j.state || (j.now && j.p ? j : null);
  if (st) { S = st; off = S.now - Date.now(); }
  return j;
}
let tt;
function toast(msg, kind = '') {
  const t = $('#toast'); t.textContent = msg; t.className = 'on ' + kind;
  clearTimeout(tt); tt = setTimeout(() => (t.className = ''), 2800);
  if (kind === 'err') hapN('error');
}

// ---------- Berechnungen ----------
const live = (c, k) => Math.max(0, Math.min(100, c[k] - ((nowS() - S.now) / 3600000) * DECAY[k]));
const mood = c => moodOf(live(c, 'food'), live(c, 'fun'));
const face = c => { const m = mood(c); return m >= 60 ? 'happy' : m >= 30 ? 'ok' : 'sad'; };
function livePending() {
  const el = Math.max(0, (nowS() - S.now) / 3600000);
  const add = S.inc.eff * Math.min(el, S.inc.left);
  const left = Math.max(0, S.inc.left - el);
  return { pending: Math.floor(S.inc.pending + add), rate: S.inc.rate, hours: INCOME_CAP_H - left, left };
}
const owned = cid => S.cats.find(c => c.cid === cid);
const viewOf = c => catView(genesOf(c.g), c.ti);
const catArt = (c, o) => catSVG(viewOf(c), o);
const tierName = t => RAR[RARITIES[t]].name;
const tc = t => RAR[RARITIES[t]].color;
const rc = t => `--rc:${tc(t)}`;
const nm = c => `${catName(c.cid)} <small class="mu">#${c.cid}</small>`;
const cd = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}:${String(s % 60).padStart(2, '0')}`; };
const rewardText = r => [r.coins && `${fmt(r.coins)} 🪙`, r.shards && `${r.shards} ✨`, ...['kw', 'kb', 'ke', 'kl'].filter(k => r[k]).map(k => `${r[k]}× 🗝️ ${KEYNAME[k][0]}`)].filter(Boolean).join(' · ');
const questsDone = () => S.quests.filter(q => { const d = QUESTS.find(x => x.k === q.k); return q.p >= d.n && !q.claimed; }).length;
const dt = ms => new Date(ms).toLocaleDateString('de-DE');
const ago = ms => { const m = Math.floor((Date.now() - ms) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Min.` : m < 1440 ? `vor ${Math.floor(m / 60)} Std.` : `vor ${Math.floor(m / 1440)} Tg.`; };
// Kleine Katzenkarte (Raster) für fremde oder eigene Katzen: c = {cid,g,s,ti,lvl,price?}
const cardOf = (c, extra = '', a = 'cat') => `<button class="cc" style="${rc(c.ti)}" data-a="${a}" data-cid="${c.cid}"><div class="art">${catArt(c, { aura: false, mood: c.food != null ? face(c) : 'happy' })}</div>
  ${c.lvl ? `<span class="lvb">Lv ${c.lvl}</span>` : ''}${extra}<div class="n">${catName(c.cid)}</div><div class="r">${tierName(c.ti)} · ${c.s}</div></button>`;

// ---------- DOM-Abgleich ----------
// Statt bei jeder Änderung alles neu aufzubauen (was Scrollposition, Fokus und laufende Animationen zerstört),
// werden nur die tatsächlich geänderten Knoten und Attribute angepasst.
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.2,.9,.25,1)';
const anim = (el, kf, o) => { if (!el || !el.animate || RM) return { finished: Promise.resolve(), cancel() {} }; return el.animate(kf, { easing: EASE, fill: 'both', ...o }); };
function frag(html) { const t = document.createElement('template'); t.innerHTML = html; return t.content; }
function patchNode(o, n) {
  if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName) { o.replaceWith(n); return; }
  if (o.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
  const det = o.nodeName === 'DETAILS';
  for (const a of [...o.attributes]) if (!n.hasAttribute(a.name) && !(det && a.name === 'open')) o.removeAttribute(a.name);
  for (const a of [...n.attributes]) if (!(det && a.name === 'open') && o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
  patchKids(o, n);
}
function patchKids(o, n) {
  const nk = [...n.childNodes];
  nk.forEach((k, i) => { const ok = o.childNodes[i]; if (ok) patchNode(ok, k); else o.appendChild(k); });
  while (o.childNodes.length > nk.length) o.lastChild.remove();
}
const morph = (el, html) => patchKids(el, frag(html));

// ---------- Rendering ----------
const views = { home: viewHome, cats: viewCats, chests: viewChests, trade: viewTrade, adv: viewAdv };
const shown = {};
function render() {
  if (!S) return;
  morph(app, header() + `<main>${views[tab]()}</main>` + nav());
  countUp();
  renderModal();
  tick();
}
// Coins/Splitter oben zählen weich hoch oder runter statt hart umzuspringen
function countUp() {
  document.querySelectorAll('[data-num]').forEach(el => {
    const k = el.dataset.num, to = S.p[k], from = shown[k];
    shown[k] = to;
    if (from == null || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), d = 600;
    anim(el.parentElement, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 420 });
    const step = now => { const p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 3); if (shown[k] !== to) return; el.textContent = fmt(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
// Inhalt einer Ansicht weich einblenden (Tabwechsel, Filter)
function soft(el, y = 8) { anim(el, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration: 260 }); }
const scrollMem = {};
function header() {
  const lv = S.p.level, a = xpForLevel(lv), b = xpForLevel(lv + 1);
  return `<div class="top"><button class="avatar" data-a="profile">${esc([...S.p.name][0] || '🐱')}<b>${lv}</b></button>
  <div class="who"><div class="nm">${esc(S.p.name)}</div><div class="xp"><i style="width:${Math.min(100, ((S.p.xp - a) / (b - a)) * 100)}%"></i></div></div>
  <div class="cur"><div class="pill">🪙 <span data-num="coins">${fmt(shown.coins ?? S.p.coins)}</span></div><div class="pill">✨ <span data-num="shards">${fmt(shown.shards ?? S.p.shards)}</span></div></div></div>`;
}
function nav() {
  const t = [['home', '🏠', 'Zimmer'], ['cats', '🐱', 'Katzen'], ['chests', '🎁', 'Truhen'], ['trade', '🤝', 'Handel'], ['adv', '🧭', 'Mehr']];
  const dots = { home: S.p.dailyReady, adv: questsDone() > 0 || S.exp.some(e => nowS() >= e.start + e.hours * 3600000) || S.p.wheelReady, trade: S.p.inbox > 0, chests: S.p.kw + S.p.kb + S.p.ke + S.p.kl > 0 };
  return `<nav>${t.map(([k, i, l]) => `<button class="${tab === k ? 'on' : ''}" data-a="tab" data-t="${k}"><span class="ic">${i}</span>${l}${dots[k] && tab !== k ? '<span class="dot"></span>' : ''}</button>`).join('')}</nav>`;
}

function viewHome() {
  const team = S.cats.filter(c => c.team);
  const w = [0, 175, 150, 128, 106, 92, 82][Math.max(1, team.length)] || 82;
  const hr = new Date().getHours(), night = hr >= 20 || hr < 7;
  const L = livePending();
  const room = `<div class="room ${night ? 'night' : ''}"><svg class="deco" viewBox="0 0 400 290" preserveAspectRatio="xMidYMid slice">
    <rect x="262" y="34" width="96" height="112" rx="12" fill="${night ? '#0e0a33' : '#8fd3ff'}" stroke="#f5e6ff" stroke-width="7"/>
    ${night ? '<circle cx="320" cy="68" r="15" fill="#fff6c8"/><circle cx="326" cy="63" r="13" fill="#0e0a33"/><circle cx="288" cy="100" r="1.8" fill="#fff"/><circle cx="338" cy="112" r="1.5" fill="#fff"/><circle cx="300" cy="58" r="1.4" fill="#fff"/>' : '<circle cx="332" cy="64" r="15" fill="#ffe66d"/><ellipse cx="292" cy="108" rx="22" ry="9" fill="#fff" opacity=".85"/>'}
    <path d="M310 34v112M262 90h96" stroke="#f5e6ff" stroke-width="5"/>
    <rect x="34" y="70" width="84" height="8" rx="3" fill="#b07a4a"/><rect x="42" y="42" width="22" height="28" rx="3" fill="#ff6fb5"/><rect x="68" y="50" width="18" height="20" rx="3" fill="#7c5cff"/><rect x="90" y="46" width="20" height="24" rx="3" fill="#ffc83d"/>
    <rect x="40" y="140" width="46" height="40" rx="8" fill="#ff8d5c"/><path d="M63 140c-14-20-30-14-26-34 14 4 22 12 26 34zM63 140c12-24 30-18 28-40-16 6-24 18-28 40z" fill="#4fd18b"/>
    <path d="M150 28q24 14 48 0" fill="none" stroke="#ffffff55" stroke-width="3"/><circle cx="150" cy="28" r="5" fill="#ff6fb5"/><circle cx="174" cy="36" r="5" fill="#ffc83d"/><circle cx="198" cy="28" r="5" fill="#7c5cff"/></svg>
    <div class="floor"></div><div class="rug"></div>
    ${team.length ? `<div class="team">${team.map(c => `<button class="pet" style="flex:0 1 ${w}px;min-width:0;margin:0 ${team.length > 4 ? -6 : 0}px" data-a="pet" data-cid="${c.cid}">${catArt(c, { mood: face(c), aura: false })}<span class="lv">Lv ${c.lvl}</span></button>`).join('')}</div>`
      : '<div class="empty-room">Du hast noch keine Katze im Team.<br>Öffne den Tab „Katzen“, tippe auf eine Katze und wähle „Ins Team“.</div>'}</div>`;
  const cap = INCOME_CAP_H;
  const incCard = `<div class="card"><div class="inc"><div style="flex:1"><div class="mu" style="font-size:12px;font-weight:700">EINNAHMEN · ${fmt(S.inc.eff)} 🪙/Std. <button class="hq" data-a="help" data-s="income">?</button></div>
    <div class="big">🪙 <span data-live="pending">${fmt(L.pending)}</span></div></div>
    <button class="btn gold ${L.pending < 1 ? 'off' : ''}" data-a="collect">Einsammeln</button></div>
    <div class="bar" style="margin-top:10px"><i data-live="incbar" style="width:${(L.hours / cap) * 100}%"></i></div>
    <div class="mu" style="font-size:11.5px;margin-top:5px">${L.left > 0 ? `Speicher noch ${cd(L.left * 3600000)} frei` : '<b style="color:var(--gold)">Speicher voll – jetzt einsammeln!</b>'} · fasst ${cap} Std. · Zufriedene Katzen verdienen mehr. Es geht nichts verloren, wenn du Katzen aus dem Team nimmst.</div></div>`;
  const daily = S.p.dailyReady ? `<button class="card banner full" data-a="daily" style="text-align:left;width:100%"><span class="em">🎁</span><span style="flex:1"><b>Tagesgeschenk abholen!</b><br><small class="mu">Serie: ${S.p.streak} Tag${S.p.streak === 1 ? '' : 'e'} · bleib dran für Schlüssel</small></span><span class="btn sm">Holen</span></button>` : '';
  const careList = team.length ? `<h2>Teamkatzen <small>${team.length}/${S.p.slots} Plätze</small></h2><div class="card">${team.map(careRow).join('')}</div>` : '';
  return room + `<div style="height:12px"></div>` + incCard + daily + careList;
}
function careRow(c) {
  const f = live(c, 'food'), u = live(c, 'fun');
  const cool = Math.max(0, c.pt + PLAY_COOLDOWN_MS - nowS());
  return `<div class="care"><button class="av" data-a="cat" data-cid="${c.cid}">${catArt(c, { mood: face(c), aura: false })}</button>
  <div class="info"><div class="nm">${catName(c.cid)} <span class="tag" style="color:${tc(c.ti)}">Lv ${c.lvl} · Wert ${c.s}</span></div>
  <div class="bars"><span>🍖</span><div class="bar f ${f < 25 ? 'lo' : ''}"><i style="width:${f}%"></i></div><span>🧶</span><div class="bar p ${u < 25 ? 'lo' : ''}"><i style="width:${u}%"></i></div></div></div>
  <div class="acts"><button class="btn sm ${f > 92 ? 'off' : ''}" data-a="feed" data-cid="${c.cid}">🐟 ${FEED_COST}</button><button class="btn sm sec ${cool > 0 ? 'off' : ''}" data-a="play" data-cid="${c.cid}">${cool > 0 ? '😴 ' + cd(cool) : '🧶 Spielen'}</button></div></div>`;
}


function viewCats() {
  const sorts = { score: 'Wert', lvl: 'Level', new: 'Neueste' };
  let list = S.cats.filter(c => flt < 0 || c.ti === flt);
  list = [...list].sort((a, b) => sortBy === 'lvl' ? b.lvl - a.lvl || b.s - a.s : sortBy === 'new' ? b.cid - a.cid : b.s - a.s || a.cid - b.cid);
  const best = S.cats.reduce((m, c) => Math.max(m, c.ti), 0);
  const counts = RARITIES.map((_, i) => S.cats.filter(c => c.ti === i).length);
  const chips = [[-1, `Alle ${S.cats.length}`]].concat(RARITIES.map((r, i) => [i, `${RAR[r].name} ${counts[i]}`])).filter(([k]) => k < 0 || counts[k] || flt === k)
    .map(([k, n]) => `<button class="chip ${flt === k ? 'on' : ''}" data-a="flt" data-f="${k}">${n}</button>`).join('');
  return `<div class="card prog"><div><div style="font-weight:900;font-size:17px">📖 ${S.cats.length} Katzen</div><div class="mu" style="font-size:12px">Sammlerstärke <b style="color:var(--gold)">${fmt(S.p.power)}</b> <button class="hq" data-a="help" data-s="power">?</button></div></div>
    <div class="rchip" style="${rc(best)};margin:0">${S.cats.length ? 'Beste: ' + tierName(best) : '–'}</div></div>
  <div class="chips">${chips}</div>
  <div class="chips">${Object.entries(sorts).map(([k, n]) => `<button class="chip ${sortBy === k ? 'on' : ''}" data-a="sort" data-k="${k}">↕ ${n}</button>`).join('')}</div>
  ${list.length ? `<div class="grid">${list.map(c => cardOf(c, `${c.team ? '<span class="tm">TEAM</span>' : ''}${c.price ? '<span class="cnt">🏷️</span>' : ''}${S.exp.some(e => e.cid === c.cid) ? '<span class="cnt">🧭</span>' : ''}`)).join('')}</div>`
    : '<div class="card c mu">Hier ist noch nichts. Öffne eine Truhe im Tab „Truhen“ 🎁</div>'}`;
}

function viewChests() {
  const keys = ['kw', 'kb', 'ke', 'kl'];
  const cards = Object.values(CHESTS).map(ch => {
    const have = S.p[ch.key];
    const odds = CHEST_ODDS[ch.id].map((v, i) => v >= 0.05 ? `<span style="--c:${RAR[RARITIES[i]].color}">${RAR[RARITIES[i]].name} ${v < 1 ? v.toFixed(1) : Math.round(v)}%</span>` : '').join('');
    const p5 = Math.round(ch.price * 5 * 0.9);
    return `<div class="card chest-card" style="--cc:${ch.color}"><div class="ch">${chestSVG(ch.color)}</div><div class="bd">
      <div class="t">${ch.name}<span class="pill" style="padding:3px 8px">🗝️ ${have}</span></div><div class="odds">${odds}</div>
      <div class="btns"><button class="btn sm ${have < 1 ? 'off' : ''}" data-a="chest" data-id="${ch.id}" data-pay="key" data-n="1">🗝️ ×1</button>
      <button class="btn sm ${have < 5 ? 'off' : ''}" data-a="chest" data-id="${ch.id}" data-pay="key" data-n="5">🗝️ ×5</button>
      <button class="btn sm gold ${S.p.coins < ch.price ? 'off' : ''}" data-a="chest" data-id="${ch.id}" data-pay="coins" data-n="1">🪙 ${fmt(ch.price)}</button>
      <button class="btn sm gold ${S.p.coins < p5 ? 'off' : ''}" data-a="chest" data-id="${ch.id}" data-pay="coins" data-n="5">🪙 ×5 ${fmt(p5)}</button></div></div></div>`;
  }).join('');
  return `<div class="card c" style="font-size:13px">✨ Jede Katze aus einer Truhe ist <b>einmalig auf der Welt</b>. <button class="hq" data-a="help" data-s="unique">?</button></div>
  <div class="card pity"><div><b>🍀 Glücksgarantie</b> – spätestens hier bekommst du etwas Besonderes:</div>
    <div>Episch+ (ab Saphirtruhe): <b>${S.p.pityE}/${PITY_EPIC}</b><div class="bar p" style="margin-top:4px"><i style="width:${(S.p.pityE / PITY_EPIC) * 100}%"></i></div></div>
    <div>Legendär+ (Arkane &amp; Legendäre Truhe): <b>${S.p.pityL}/${PITY_LEG}</b><div class="bar f" style="margin-top:4px"><i style="width:${(S.p.pityL / PITY_LEG) * 100}%"></i></div></div></div>
  ${cards}<h2>🗝️ Schlüssel-Shop <small>gegen Sternensplitter</small></h2><div class="card">${keys.map(k => `<div class="q"><span class="em">🗝️</span><div class="d"><b style="color:${KEYNAME[k][1]}">${KEYNAME[k][0]}-Schlüssel</b><br><small class="mu">Du hast ${S.p[k]}</small></div><button class="btn sm ${S.p.shards < KEY_SHARDS[k] ? 'off' : ''}" data-a="buykey" data-k="${k}">✨ ${KEY_SHARDS[k]}</button></div>`).join('')}</div>`;
}

// ---------- Handel ----------
async function loadTrade(force) {
  try {
    if (T.sec === 'market' && (force || !T.market)) { T.market = await api('market/list', { sort: T.sort, tier: T.tier }); }
    else if (T.sec === 'offers') { T.trades = await api('trade/list', {}); }
    else if (T.sec === 'players' && (force || !top)) { top = await api('top', {}); }
  } catch (e) { return; }
  if (tab === 'trade') { render(); const g = $('main'); if (g && g.lastElementChild) soft(g.querySelector('.grid') || g.lastElementChild, 6); }
}
function viewTrade() {
  const seg = [['market', '🏷️ Markt'], ['offers', `📨 Angebote${S.p.inbox ? ' (' + S.p.inbox + ')' : ''}`], ['players', '🏆 Sammler']]
    .map(([k, n]) => `<button class="chip ${T.sec === k ? 'on' : ''}" data-a="tsec" data-k="${k}">${n}</button>`).join('');
  let body = '<p class="mu c load">Lade …</p>';
  if (T.sec === 'market' && T.market) {
    const f = [[-1, 'Alle']].concat(RARITIES.map((r, i) => [i, RAR[r].name])).map(([k, n]) => `<button class="chip ${T.tier === k ? 'on' : ''}" data-a="mtier" data-k="${k}">${n}</button>`).join('');
    const s = [['score', 'Wert'], ['price', 'Preis'], ['new', 'Neu']].map(([k, n]) => `<button class="chip ${T.sort === k ? 'on' : ''}" data-a="msort" data-k="${k}">↕ ${n}</button>`).join('');
    body = `<div class="card c mu" style="font-size:12.5px">Hier verkaufen Spieler ihre einzigartigen Katzen. Gebühr beim Verkauf: ${Math.round(MARKET_FEE * 100)} %. Eigene Katzen bietest du über ihre Detailansicht an. <button class="hq" data-a="help" data-s="trade">?</button></div>
    <div class="chips">${f}</div><div class="chips">${s}</div>
    ${T.market.list.length ? `<div class="grid">${T.market.list.map(c => cardOf(c, `<span class="cnt">🪙 ${fmt(c.price)}</span>`)).join('')}</div>` : '<div class="card c mu">Keine Angebote in dieser Auswahl.</div>'}
    <p class="mu c" style="font-size:12px">${T.market.total} Angebote insgesamt</p>`;
  } else if (T.sec === 'offers' && T.trades) {
    const l = T.trades.list;
    body = l.length ? l.map(t => {
      const pc = c => c ? `<div style="width:84px">${cardOf({ ...c }, '', 'cat')}</div>` : `<div class="mu c" style="width:84px;font-size:12px">keine Katze</div>`;
      const who = t.mine ? `an <b>${esc(t.to.name)}</b>` : `von <b>${esc(t.from.name)}</b>`;
      return `<div class="card"><div style="font-size:13px;margin-bottom:8px">${t.mine ? '📤 Dein Angebot' : '📥 Angebot'} ${who}</div>
        <div class="row" style="align-items:center;gap:6px;justify-content:center"><div class="c"><small class="mu">${t.mine ? 'Du gibst' : 'Du bekommst'}</small>${pc(t.give)}</div><div style="font-size:22px">⇄</div><div class="c"><small class="mu">${t.mine ? 'Du bekommst' : 'Du gibst'}</small>${pc(t.want)}</div></div>
        ${t.coins ? `<div class="c" style="margin:8px 0;font-weight:800">+ ${fmt(t.coins)} 🪙 ${t.mine ? 'zahlst du zusätzlich' : 'bekommst du zusätzlich'}</div>` : ''}
        <div class="row" style="margin-top:10px">${t.mine ? `<button class="btn sec" data-a="tcancel" data-id="${t.id}">Zurückziehen</button>` : `<button class="btn" data-a="taccept" data-id="${t.id}">✔ Annehmen</button><button class="btn sec" data-a="tdecline" data-id="${t.id}">Ablehnen</button>`}</div></div>`;
    }).join('') : '<div class="card c mu">Keine offenen Angebote. Besuche ein Sammler-Profil, um einen Tausch anzubieten. 🤝</div>';
  } else if (T.sec === 'players' && top) {
    body = `<div class="card mu c" style="font-size:12.5px">Tippe auf einen Sammler, um seine Katzen zu sehen und einen Tausch vorzuschlagen.</div><div class="card" style="padding:8px 12px">${top.list.map((r, i) => `<button class="lead ${r.id === S.p.id ? 'me' : ''}" data-a="player" data-id="${r.id}" style="width:100%;background:none;border:0;color:inherit;font:inherit"><span class="rk">${['🥇', '🥈', '🥉'][i] || i + 1}</span><b style="flex:1;text-align:left">${esc(r.name)}</b><span class="tag">Lv ${r.level}</span><b>${fmt(r.power)}</b></button>`).join('')}</div>
    <p class="mu c" style="font-size:12px">Dein Rang: #${top.rank} von ${top.total}</p>`;
  }
  return `<h2 style="margin-top:6px">🤝 Handel</h2><div class="chips">${seg}</div>${body}`;
}

// ---------- Mehr: Abenteuer & Spiele ----------
function viewAdv() {
  const nd = S.p.nextDay;
  const days = DAILY.map((d, i) => {
    const done = S.p.dailyReady ? i + 1 < nd : i + 1 <= nd, isNow = S.p.dailyReady && i + 1 === nd;
    return `<div class="day ${done ? 'done' : ''} ${isNow ? 'now' : ''}"><span>Tag ${i + 1}</span><b>${done ? '✅' : d.ke ? '🗝️' : d.kb || d.kw ? '🔑' : '🪙'}</b><span>${d.coins}</span></div>`;
  }).join('');
  const qs = S.quests.map(q => {
    const d = QUESTS.find(x => x.k === q.k), ok = q.p >= d.n;
    return `<div class="q"><span class="em">${d.icon}</span><div class="d"><b>${d.t}</b><div class="bar"><i style="width:${(q.p / d.n) * 100}%"></i></div><small class="mu">${q.p}/${d.n} · ${d.coins} 🪙 + 3 ✨</small></div>
    ${q.claimed ? '<span class="tag">✅</span>' : `<button class="btn sm ${ok ? 'gold' : 'off'}" data-a="qclaim" data-k="${q.k}">Holen</button>`}</div>`;
  }).join('');
  let slots = '';
  for (let s = 0; s < 3; s++) {
    if (s >= S.p.expSlots) { slots += `<div class="card mu c" style="opacity:.6">🔒 Platz ${s + 1} ab Level ${s === 1 ? 6 : 12}</div>`; continue; }
    const e = S.exp.find(x => x.slot === s);
    if (!e) { slots += `<button class="card full c" data-a="exp-pick" style="padding:18px"><b>➕ Katze auf Expedition schicken</b><br><small class="mu">Bringt Coins, Splitter und manchmal Schlüssel</small></button>`; continue; }
    const end = e.start + e.hours * 3600000, done = nowS() >= end, ec = owned(e.cid);
    slots += `<div class="card exp"><div class="av">${ec ? catArt(ec, { mood: done ? 'happy' : 'sleep', aura: false }) : '🐱'}</div><div style="flex:1"><b>${catName(e.cid)}</b><br><small class="mu">${EXPEDITIONS.find(x => x.h === e.hours).name}</small>
      <div class="bar" style="margin-top:6px"><i data-prog="${e.start}|${e.hours}" style="width:${Math.min(100, ((nowS() - e.start) / (end - e.start)) * 100)}%"></i></div></div>
      ${done ? `<button class="btn gold" data-a="exp-claim" data-slot="${s}">Abholen</button>` : `<span class="tag" data-end="${end}">${cd(end - nowS())}</span>`}</div>`;
  }
  return `<h2 style="margin-top:6px">🎁 Tagesbonus <small>Serie: ${S.p.streak}</small></h2><div class="card"><div class="days">${days}</div><button class="btn full ${S.p.dailyReady ? 'gold' : 'off'}" style="margin-top:12px" data-a="daily">${S.p.dailyReady ? 'Heute abholen' : 'Morgen wieder da sein ✓'}</button></div>
  <h2>📋 Tagesaufgaben</h2><div class="card">${qs}</div><h2>🧭 Expeditionen <small>${S.exp.length}/${S.p.expSlots}</small></h2>${slots}<h2>🎮 Spiele</h2>${viewGames()}`;
}

function viewGames() {
  const g = (ico, bg, n, d, a) => `<button class="card game" data-a="${a}"><div class="ico" style="background:${bg}">${ico}</div><div><b>${n}</b><small>${d}</small></div></button>`;
  return `<div class="card c mu" style="font-size:13px">Belohnungen: noch <b style="color:var(--gold)">${S.p.mgLeft}</b> von 8 Spielen heute</div>
  ${g('🎡', 'linear-gradient(135deg,#ff6fb5,#ffc83d)', 'Glücksrad', S.p.wheelReady ? '🔔 Heute ein Gratis-Dreh!' : 'Morgen wieder ein Gratis-Dreh', 'wheel')}
  ${g('🐟', 'linear-gradient(135deg,#3db6ff,#7c5cff)', 'Fischfang', `Fang Fische, Milch & Sterne – bis zu 600 🪙 · Rekord: ${S.p.stats.fishBest || 0}`, 'fish')}
  ${g('🃏', 'linear-gradient(135deg,#3ddc97,#3db6ff)', 'Katzen-Memory', 'Finde alle 8 Paare mit wenigen Zügen – bis zu 420 🪙', 'memory')}`;
}


// ---------- Modals ----------
// Modals: weiches Ein- und Ausblenden (opacity + transform), Inhalt wird beim Aktualisieren nur abgeglichen.
function renderModal() {
  const root = $('#modal');
  const cur = root.querySelector('.ov:not(.out)');
  if (!modal) { if (cur) closeSheet(cur); return; }
  const m = modal, key = m.t + ':' + (m.cid ?? m.id ?? '');
  // Das Schließen-Kreuz liegt außerhalb des scrollbaren Bereichs (.sb), damit es beim
  // Wischen/Scrollen im Modal immer oben rechts in seiner Ecke bleibt.
  const xBtn = m.t !== 'reward' && m.t !== 'intro' ? '<button class="x" data-a="close" aria-label="Schließen">✕</button>' : '';
  const inner = xBtn + `<div class="sb">${modalBody(m)}</div>`;
  if (!cur) {
    root.querySelectorAll('.ov.out').forEach(o => o.remove());
    root.appendChild(frag(`<div class="ov" data-a="ovclose" data-k="${key}"><div class="sheet">${inner}</div></div>`));
    const ov = root.lastElementChild, sh = ov.firstElementChild;
    anim(ov, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    anim(sh, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 420 });
    focusHelp(sh, m);
    return;
  }
  const sh = cur.firstElementChild, h0 = sh.offsetHeight, changed = cur.dataset.k !== key;
  cur.dataset.k = key;
  morph(sh, inner);
  const sb = sh.querySelector('.sb');
  if (changed) {
    // Beim Zurückkehren zu einem Modal (z. B. nach dem Schließen einer darüber geöffneten
    // Detailansicht) die zuvor gemerkte Scroll-Position wiederherstellen statt nach oben zu springen.
    if (sb) { sb.scrollTop = m.scrollY || 0; [...sb.children].forEach(k => soft(k, 10)); }
    focusHelp(sh, m);
  }
  const h1 = sh.offsetHeight;
  if (h1 > h0 + 4) anim(sh, [{ transform: `translateY(${h1 - h0}px)` }, { transform: 'translateY(0)' }], { duration: 340 });
}
function closeSheet(ov) {
  ov.classList.add('out');
  const sh = ov.firstElementChild;
  anim(sh, [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], { duration: 280, easing: 'cubic-bezier(.4,0,.8,.4)' });
  anim(ov, [{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-in' }).finished.then(() => ov.remove(), () => ov.remove());
  if (RM) ov.remove();
}
function focusHelp(sh, m) {
  if (m.t !== 'help' || !m.open) return;
  const sb = sh.querySelector('.sb') || sh;
  const d = sb.querySelector('details[open]');
  if (d) sb.scrollTop = Math.max(0, d.offsetTop - 60);
}
// Navigiert in ein neues Modal, merkt sich aber das aktuelle (inkl. Scroll-Position) als "zurück"-Ziel.
function navModal(m) {
  if (modal) {
    const sb = $('#modal .ov:not(.out) .sb');
    modal.scrollY = sb ? sb.scrollTop : 0;
    mStack.push(modal);
  }
  modal = m;
}
// Zum vorherigen Modal zurück (ohne neu zu rendern – Aufrufer übernimmt das Rendering).
function popModal() { modal = mStack.length ? mStack.pop() : null; }
// Beendet die ganze Modal-Kette (z. B. nach Tab-Wechsel oder einer abschließenden Aktion).
function resetModal() { modal = null; mStack.length = 0; }
function closeModal() { popModal(); renderModal(); }
function modalBody(m) {
  let h = '';
  if (m.t === 'cat') h = catModal(m);
  else if (m.t === 'exppick') h = expPick();
  else if (m.t === 'expdur') h = expDur(m.cid);
  else if (m.t === 'profile') h = profileModal();
  else if (m.t === 'help') h = helpModal(m.open);
  else if (m.t === 'player') h = playerModal(m);
  else if (m.t === 'tradeNew') h = tradeNewModal(m);
  else if (m.t === 'admin') h = adminModal();
  else if (m.t === 'admsg') h = `<h2 style="margin-top:0">✉️ Nachricht an ${esc(m.name)}</h2><textarea id="amt" rows="5" maxlength="3500" placeholder="Deine Nachricht …" class="ta"></textarea><button class="btn full" style="margin-top:10px" data-a="admsgsend" data-id="${m.id}">Senden</button>`;
  else if (m.t === 'adgift') h = `<h2 style="margin-top:0">🎁 Coins an ${esc(m.name)}</h2><input id="agn" type="number" min="1" max="10000000" inputmode="numeric" class="inp" placeholder="Anzahl Coins" style="width:100%"><textarea id="agt" rows="2" maxlength="500" placeholder="Optionale Nachricht …" class="ta" style="margin-top:8px"></textarea><button class="btn full" style="margin-top:10px" data-a="adgiftsend" data-id="${m.id}">Coins senden</button>`;
  else if (m.t === 'wheel') h = wheelModal();
  else if (m.t === 'reward') h = `<div class="c" style="padding:10px 0"><div style="font-size:54px">${m.icon || '🎉'}</div><h2 style="justify-content:center">${m.title}</h2><div style="font-size:20px;font-weight:900;margin:6px 0 16px">${m.text}</div><button class="btn full" data-a="close">Super!</button></div>`;
  else if (m.t === 'intro') h = `<div class="c"><div class="hero" style="height:150px;--rc:#FF6FB5">${catSVG(catView(rollGenes(2.5), 3))}</div><h2 style="justify-content:center">Willkommen in Cat World! 🐾</h2>
    <div style="text-align:left;display:grid;gap:10px;margin:12px 0 16px"><div class="opt"><span class="em">✨</span><div class="d"><b>Jede Katze ist einmalig</b><small>Ihre Gene gibt es nur ein einziges Mal. Je seltener die Gene, desto wertvoller.</small></div></div>
    <div class="opt"><span class="em">💰</span><div class="d"><b>Katzen verdienen Coins</b><small>Stelle sie ins Team, auch wenn du weg bist. Sammle regelmäßig ein.</small></div></div>
    <div class="opt"><span class="em">🤝</span><div class="d"><b>Handeln &amp; sammeln</b><small>Verkaufe und tausche Katzen mit anderen Spielern. Hinter dem ❓ im Profil ist alles erklärt.</small></div></div></div><button class="btn full" data-a="close">Los geht’s!</button></div>`;
  return h;
}

function geneRows(g, info) {
  const traits = traitsOf(g);
  return traits.map(t => {
    const same = info && info.same ? info.same[t.slot] : null;
    return `<div class="gene"><span class="gl">${t.label}</span><b>${t.name}</b><span class="rchip sm" style="--rc:${tc(t.tier)}">${tierName(t.tier)}</span><span class="gp">+${t.pts}</span>${same != null ? `<small class="mu gs">${same === 1 ? 'nur diese Katze' : same + '× auf der Welt'}</small>` : ''}</div>`;
  }).join('');
}
function comboOf(traits) {
  const n = traits.filter(t => t.tier >= 3).length;
  for (const [need, m] of COMBO) if (n >= need) return { n, m };
  return { n, m: 1 };
}

function catModal(m) {
  const own = owned(m.cid), info = m.info;
  const c = own || (info && info.cat);
  if (!c) return '<p class="mu c load">Lade Katze …</p>';
  const g = genesOf(c.g), traits = traitsOf(g), combo = comboOf(traits);
  const base = traits.reduce((s, t) => s + t.pts, 0);
  const next = TIER_MIN[c.ti + 1];
  let rankTxt = '';
  if (info) rankTxt = `<div class="rank"><div><b>Nr. ${fmt(info.rank)}</b><span>von ${fmt(info.alive)} Katzen</span></div><div><b>Top ${Math.max(1, Math.ceil(((info.alive - info.below) / info.alive) * 100))} %</b><span>besser als ${Math.floor((info.below / info.alive) * 100)} % aller Katzen</span></div></div>`;
  const hero = `<div class="hero" style="${rc(c.ti)}">${catArt(c, { mood: own ? face(c) : 'happy' })}</div>
  <div class="c"><span class="rchip" style="${rc(c.ti)}">${tierName(c.ti)}</span><h2 style="justify-content:center;margin:8px 0 2px">${catName(c.cid)} <small class="mu">#${c.cid}</small></h2>
  ${info ? `<div class="mu" style="font-size:12.5px">Besitzer: ${info.owner ? `<button class="lnk" data-a="player" data-id="${info.owner.id}">${esc(info.owner.name)}</button>` : 'niemand (verabschiedet)'} · Entdecker: <button class="lnk" data-a="player" data-id="${info.finder.id}">${esc(info.finder.name)}</button> · ${dt(info.cat.born)}</div>` : ''}</div>`;
  const stats = `<div class="stats"><div class="stat"><b>${c.s}</b><span>Katzenwert <button class="hq" data-a="help" data-s="score">?</button></span></div><div class="stat"><b>${fmt(catRate(c.s, c.lvl))}</b><span>🪙 pro Std.</span></div><div class="stat"><b>${c.lvl}/${MAX_LVL}</b><span>Level</span></div></div>`;
  const genes = `<h3 class="sub">🧬 Gene <small class="mu">(einmalige Kombination)</small></h3><div class="genes">${geneRows(g, info)}</div>
    <div class="mu c" style="font-size:12px;margin-top:8px">Punkte der Gene: <b>${base}</b>${combo.m > 1 ? ` · ✨ Kombo-Bonus ×${combo.m} (${combo.n} starke Gene)` : combo.n ? ` · ${combo.n} starkes Gen (ab 2 gibt es einen Bonus)` : ''} = Katzenwert <b>${c.s}</b>${next ? ` · nächste Seltenheit ab ${next}` : ' · höchste Seltenheit!'}</div>`;
  if (!own) {
    const buy = c.price > 0 && info.owner && info.owner.id !== S.p.id;
    return hero + stats + rankTxt + genes + `<div class="col" style="margin-top:14px">
      ${buy ? `<button class="btn gold full ${S.p.coins < c.price ? 'off' : ''}" data-a="mbuy" data-cid="${c.cid}">🪙 ${fmt(c.price)} · Kaufen</button>` : ''}
      ${info.owner && info.owner.id !== S.p.id ? `<button class="btn sec full" data-a="tradeto" data-id="${info.owner.id}" data-want="${c.cid}">🔄 Tausch anbieten</button>` : ''}</div>`;
  }
  const f = live(own, 'food'), u = live(own, 'fun'), cool = Math.max(0, own.pt + PLAY_COOLDOWN_MS - nowS());
  const cost = upgradeCost(c.ti, own.lvl), away = S.exp.some(e => e.cid === c.cid);
  const sell = own.price
    ? `<div class="card" style="margin:10px 0 0"><b>🏷️ Auf dem Markt: ${fmt(own.price)} 🪙</b><button class="btn sec full" style="margin-top:8px" data-a="mcancel" data-cid="${c.cid}">Vom Markt nehmen</button></div>`
    : `<div class="row" style="margin-top:8px"><input id="sp" type="number" inputmode="numeric" min="10" placeholder="Preis in 🪙" class="inp" value="${Math.max(10, Math.round(c.s * 12))}"><button class="btn sec" data-a="msell" data-cid="${c.cid}">🏷️ Verkaufen</button></div>
       <div class="mu c" style="font-size:11.5px;margin-top:4px">Du bekommst ${Math.round((1 - MARKET_FEE) * 100)} % des Preises. Für Käufer sichtbar mit allen Genen.</div>`;
  return hero + stats + rankTxt + `<div class="bars care" style="display:block;border:0;padding:0 2px"><div class="bars" style="display:grid"><span>🍖</span><div class="bar f ${f < 25 ? 'lo' : ''}"><i style="width:${f}%"></i></div><span>🧶</span><div class="bar p ${u < 25 ? 'lo' : ''}"><i style="width:${u}%"></i></div></div></div>
  <div class="row" style="margin-top:14px"><button class="btn ${own.team ? 'sec' : ''}" data-a="team" data-cid="${c.cid}" data-on="${own.team ? 0 : 1}">${own.team ? '✔ Im Team' : '＋ Ins Team'}</button><button class="btn sec ${away || own.price ? 'off' : ''}" data-a="exp-cat" data-cid="${c.cid}">🧭 ${away ? 'Unterwegs' : 'Expedition'}</button></div>
  <div class="row" style="margin-top:8px"><button class="btn sm sec ${f > 92 ? 'off' : ''}" style="padding:11px" data-a="feed" data-cid="${c.cid}">🐟 Füttern (${FEED_COST} 🪙)</button><button class="btn sm sec ${cool > 0 ? 'off' : ''}" style="padding:11px" data-a="play" data-cid="${c.cid}">${cool > 0 ? '😴 Spielt wieder in ' + cd(cool) : '🧶 Spielen'}</button></div>
  <button class="btn gold full ${own.lvl >= MAX_LVL || S.p.shards < cost ? 'off' : ''}" style="margin-top:8px" data-a="upgrade" data-cid="${c.cid}">${own.lvl >= MAX_LVL ? 'Maximales Level 🌟' : `⬆️ Level ${own.lvl + 1} · ✨ ${cost}`}</button>
  <p class="mu c" style="font-size:12px;margin:8px 0">Auf Level ${Math.min(MAX_LVL, own.lvl + 1)} verdient sie ${fmt(catRate(c.s, Math.min(MAX_LVL, own.lvl + 1)))} 🪙/Std.</p>
  ${genes}${sell}
  <button class="btn sec full danger" style="margin-top:14px" data-a="recycle" data-cid="${c.cid}">👋 Verabschieden (+${recycleValue(c.s)} ✨)</button>`;
}

function expPick() {
  const busy = new Set(S.exp.map(e => e.cid));
  const list = S.cats.filter(c => !busy.has(c.cid) && !c.price);
  return `<h2 style="margin-top:0">Welche Katze soll los?</h2>${list.length ? `<div class="grid">${list.map(o => cardOf(o, '', 'exp-cat')).join('')}</div>` : '<p class="mu">Alle deine Katzen sind schon unterwegs.</p>'}`;
}
function expDur(cid) {
  const o = owned(cid);
  if (!o) return '';
  const full = S.exp.length >= S.p.expSlots;
  return `<div class="hero" style="height:140px;${rc(o.ti)}">${catArt(o, { mood: 'happy' })}</div><h2 style="justify-content:center;margin-top:0">${catName(cid)} schicken</h2>${full ? '<p class="mu c">Alle Plätze belegt.</p>' : ''}
  ${EXPEDITIONS.map(e => { const c = Math.round(catRate(o.s, o.lvl) * e.h * 2.2), sh = Math.round(e.h * (o.ti + 1) * 0.8), ch = Math.round(Math.min(0.9, 0.06 * e.h + 0.04 * o.ti) * 100);
    return `<button class="opt ${full ? 'off' : ''}" data-a="exp-go" data-cid="${cid}" data-h="${e.h}"><span class="em">${e.icon}</span><span class="d"><b>${e.name} · ${e.h} Std.</b><small>≈ ${fmt(c)} 🪙 · ${sh} ✨ · ${ch}% Schlüssel</small></span></button>`; }).join('')}`;
}

function profileModal() {
  const st = S.p.stats;
  const best = S.cats.reduce((m, c) => Math.max(m, c.ti), 0);
  return `<div class="row" style="align-items:center"><h2 style="margin:0;flex:1">👤 Profil</h2><button class="btn sm sec" data-a="help" data-s="">❓ Hilfe</button></div>
  <div class="row" style="margin-top:12px"><input id="nm" value="${esc(S.p.name)}" maxlength="20" class="inp" style="flex:1"><button class="btn sp" data-a="rename">Speichern</button></div>
  <div class="stats"><div class="stat"><b>${S.cats.length}</b><span>Katzen</span></div><div class="stat"><b>${fmt(S.p.power)}</b><span>Sammlerstärke</span></div><div class="stat"><b>${S.cats.length ? tierName(best) : '–'}</b><span>Beste Seltenheit</span></div></div>
  <div class="stats"><div class="stat"><b>${st.chests || 0}</b><span>Truhen geöffnet</span></div><div class="stat"><b>${st.sold || 0}/${st.bought || 0}</b><span>Verkauft/Gekauft</span></div><div class="stat"><b>${st.trades || 0}</b><span>Tausche</span></div></div>
  <button class="opt" data-a="help" data-s=""><span class="em">❓</span><span class="d"><b>So funktioniert Cat World</b><small>Sammlerstärke, Katzenwert, Gene, Seltenheiten, Handel und mehr</small></span></button>
  <button class="opt" data-a="notif"><span class="em">🔔</span><span class="d"><b>Erinnerungen</b><small>Der Bot meldet sich, wenn deine Katzen dich vermissen</small></span><b>${S.p.notif ? 'AN' : 'AUS'}</b></button>
  ${S.p.admin ? `<button class="opt" data-a="admin"><span class="em">🛡️</span><span class="d"><b>Admin-Bereich</b><small>Spieler verwalten, Nachrichten senden</small></span></button>` : ''}
  <button class="opt" data-a="tab" data-t="trade"><span class="em">🏆</span><span class="d"><b>Bestenliste</b><small>Alle Sammler im Tab „Handel“ → Sammler</small></span></button>`;
}

function helpModal(open) {
  const tiers = RARITIES.map((r, i) => `<div class="hl"><span class="rchip sm" style="--rc:${RAR[r].color}">${RAR[r].name}</span> ab Katzenwert <b>${TIER_MIN[i]}</b></div>`).join('');
  const pts = RARITIES.map((r, i) => `<span class="rchip sm" style="--rc:${RAR[r].color}">${RAR[r].name}: ${TIER_PTS[i]}</span>`).join(' ');
  const secs = [
    ['unique', '✨ Jede Katze ist einzigartig', `Es gibt <b>keine Kopien</b>. Jede Katze besteht aus <b>7 Genen</b>: Fell, Muster, Musterfarbe, Augen, Accessoire, Aura und Wangen. Genau diese Kombination gibt es auf der ganzen Welt nur ein einziges Mal. Dazu bekommt jede Katze eine eigene Nummer (#). Wer eine Katze besitzt, hat sie exklusiv. Ein Doppelfund wie bei Sammelkarten ist unmöglich.`],
    ['score', '💎 Katzenwert &amp; Seltenheit', `Jedes Gen hat eine Seltenheit und bringt Punkte:<div class="hls">${pts}</div>Alle Punkte werden addiert. Hat die Katze mehrere <b>starke Gene</b> (Episch oder besser), gibt es einen <b>Kombo-Bonus</b>: ${COMBO.slice().reverse().map(([n, m]) => `ab ${n} starken Genen ×${String(m).replace(".", ",")}`).join(', ')}. Das Ergebnis ist der <b>Katzenwert</b>. Er bestimmt die Seltenheit der ganzen Katze:<div class="hls">${tiers}</div>Eine <b>krasse Katze</b> hat mehrere seltene Gene gleichzeitig, am besten Aura und Fell auf hohem Niveau. In der Katzen-Ansicht siehst du außerdem, wie viele andere Katzen dasselbe Gen haben und auf welchem Platz (Nr.) deine Katze weltweit steht.`],
    ['power', '🏆 Sammlerstärke', `Die Sammlerstärke zeigt, wie stark deine ganze Sammlung ist. Sie ist die Summe der Katzenwerte aller deiner Katzen, wobei höhere Level extra zählen (+10 % pro Level). Je mehr und je wertvollere Katzen du hast, desto höher steigst du in der Bestenliste. Verkaufte oder getauschte Katzen zählen nicht mehr für dich.`],
    ['income', '💰 Einnahmen &amp; Team', `Nur Katzen im <b>Team</b> verdienen Coins, auch wenn du nicht im Spiel bist. Wie viel, hängt vom Katzenwert, vom Level und von der Laune ab. Die Einnahmen sammeln sich im Speicher (max. ${INCOT()} Std.), danach pausieren sie. Tippe auf „Einsammeln“, bevor er voll ist.<br><b>Nichts geht verloren:</b> Wenn du Katzen aus dem Team nimmst oder austauschst, bleiben schon verdiente Coins im Speicher. Die Zahl der Team-Plätze steigt mit deinem Level.`],
    ['mood', '🍖 Laune, Füttern &amp; das 😴 Symbol', `Jede Katze hat Hunger (🍖) und Spaß (🧶). Beide sinken langsam. Je besser die Laune, desto mehr verdient die Katze (von 50 % bis 100 %). Füttern kostet ${FEED_COST} 🪙. Nach dem <b>Spielen</b> ist die Katze müde und kann erst nach ${PLAY_COOLDOWN_MS / 60000} Minuten wieder spielen. Die Zeit neben 😴 ist dieser Countdown. Wird die Laune schlecht, sinken nur die künftigen Einnahmen, nie die schon verdienten.`],
    ['level', '⬆️ Level', `Mit Sternensplittern ✨ kannst du Katzen bis Level ${MAX_LVL} verbessern. Jedes Level erhöht die Einnahmen um 20 % des Grundwerts. Seltene Katzen kosten mehr Splitter. Das Level hängt an der Katze und geht mit ihr zum neuen Besitzer, wenn du sie verkaufst oder tauschst.`],
    ['chests', '🎁 Truhen &amp; Glück', `Aus Truhen bekommst du neue, noch nie gesehene Katzen. Bessere Truhen machen seltene Gene wahrscheinlicher. Die Chancen siehst du direkt auf der Truhe. Die <b>Glücksgarantie</b> sorgt dafür, dass du spätestens nach ${PITY_EPIC} Truhen (ab Saphir) etwas Episches und nach ${PITY_LEG} (ab Arkan) etwas Legendäres bekommst. Schlüssel gibt es als Belohnung oder gegen Splitter im Schlüssel-Shop.`],
    ['trade', '🤝 Handel &amp; Tausch', `<b>Markt:</b> Biete eine Katze zu deinem Preis an. Wird sie gekauft, bekommst du den Preis minus ${Math.round(MARKET_FEE * 100)} % Gebühr. Käufer sehen alle Gene.<br><b>Tausch:</b> Öffne das Profil eines Sammlers, wähle seine Katze und deine dazu (optional mit Coins als Aufpreis) und sende das Angebot. Er bekommt eine Nachricht im Bot und kann annehmen oder ablehnen. Der Tausch passiert nur, wenn beide Seiten die Katzen noch besitzen.<br>Katzen auf Expedition oder im Marktangebot können nicht getauscht werden.`],
    ['recycle', '👋 Verabschieden', `Eine Katze, die du nicht mehr willst, kannst du verabschieden und bekommst Sternensplitter. Der Wert hängt vom Katzenwert ab. Die Katze verschwindet dann für immer, und ihre einmalige Gen-Kombination wird nie wieder vergeben. Überlege es dir gut: Seltene Katzen kannst du auch verkaufen.`],
    ['more', '🧭 Expeditionen, Aufgaben &amp; Spiele', `Schicke Katzen auf Expeditionen, sie bringen Coins, Splitter und manchmal Schlüssel. Tagesaufgaben, das Tagesgeschenk (je länger die Serie, desto besser), das Glücksrad und zwei Minispiele geben zusätzliche Belohnungen.`],
  ];
  return `<h2 style="margin-top:0">❓ So funktioniert Cat World</h2><div class="help">${secs.map(([k, t, b]) => `<details ${open === k ? 'open' : ''}><summary>${t}</summary><div class="hb">${b}</div></details>`).join('')}</div>`;
}
function INCOT() { return INCOME_CAP_H; }

function playerModal(m) {
  const d = m.data;
  if (!d) return '<p class="mu c load">Lade Sammler …</p>';
  const p = d.player, me = p.id === S.p.id;
  return `<h2 style="margin-top:0">👤 ${esc(p.name)}</h2>
  <div class="stats"><div class="stat"><b>${p.level}</b><span>Level</span></div><div class="stat"><b>${fmt(p.power)}</b><span>Sammlerstärke</span></div><div class="stat"><b>${p.count}</b><span>Katzen</span></div></div>
  <div class="mu c" style="font-size:12px">Dabei seit ${dt(p.created)}</div>
  ${me ? '' : `<button class="btn full" style="margin:12px 0" data-a="tradeto" data-id="${p.id}">🔄 Tausch anbieten</button>`}
  <div class="grid">${d.cats.map(c => cardOf(c, `${c.price ? `<span class="cnt">🪙 ${fmt(c.price)}</span>` : ''}${c.away ? '<span class="cnt">🧭</span>' : ''}`)).join('') || '<p class="mu">Keine Katzen.</p>'}</div>
  ${p.count > d.cats.length ? `<p class="mu c" style="font-size:12px">Es werden die ${d.cats.length} wertvollsten Katzen gezeigt.</p>` : ''}`;
}

function tradeNewModal(m) {
  const mine = S.cats.filter(c => !c.price && !S.exp.some(e => e.cid === c.cid));
  const opts = c => `<option value="${c.cid}">${catName(c.cid)} #${c.cid} · ${tierName(c.ti)} · Wert ${c.s}</option>`;
  return `<h2 style="margin-top:0">🔄 Tausch mit ${esc(m.toName)}</h2>
  <label class="lb">Du gibst</label><select id="tg" class="inp">${mine.map(opts).join('') || '<option value="">keine freie Katze</option>'}</select>
  <label class="lb">Du möchtest</label><select id="tw" class="inp">${m.cats.map(c => `<option value="${c.cid}" ${String(c.cid) === String(m.want) ? 'selected' : ''}>${catName(c.cid)} #${c.cid} · ${tierName(c.ti)} · Wert ${c.s}</option>`).join('')}</select>
  <label class="lb">Coins, die du zusätzlich bezahlst (optional)</label><input id="tcn" type="number" inputmode="numeric" min="0" placeholder="0" class="inp">
  <p class="mu" style="font-size:12px">Ist seine Katze wertvoller als deine, kannst du mit Coins ausgleichen. Er bekommt eine Nachricht im Bot und kann annehmen oder ablehnen.</p>
  <button class="btn full" data-a="tradesend" data-to="${m.to}">Angebot senden</button>`;
}

function adminModal() {
  const s = ADM.stats, u = ADM.users;
  const stat = (n, l) => `<div class="stat"><b>${fmt(n)}</b><span>${l}</span></div>`;
  const st = s ? `<div class="stats4">${stat(s.users, 'Spieler gesamt')}${stat(s.active24, 'aktiv (24 Std.)')}${stat(s.active7, 'aktiv (7 Tage)')}${stat(s.new24, 'neu (24 Std.)')}${stat(s.cats, 'Katzen')}${stat(s.coins, 'Coins im Umlauf')}${stat(s.market, 'Markt-Angebote')}${stat(s.trades, 'Tausche')}${stat(s.blocked, 'gesperrt')}${stat(s.notif, 'mit Bot-Nachricht')}</div>` : '<p class="mu c load">Lade …</p>';
  const pages = u ? Math.max(1, Math.ceil(u.total / u.per)) : 1;
  const list = u ? u.list.map(r => `<div class="urow ${r.blocked ? 'bl' : ''}"><div class="ui"><b>${esc(r.name)}</b>${r.username ? ` <small class="mu">@${esc(r.username)}</small>` : ''}${r.blocked ? ' <span class="tag" style="color:var(--bad)">gesperrt</span>' : ''}<br><small class="mu">ID ${r.id} · Lv ${r.level} · ${r.cats} Katzen · ${fmt(r.power)} Stärke · ${fmt(r.coins)} 🪙<br>zuletzt ${ago(r.seen)} · seit ${dt(r.created)}</small></div>
    <div class="ua"><button class="btn sm sec" data-a="adgiftopen" data-id="${r.id}" data-name="${esc(r.name)}">🎁</button><button class="btn sm sec" data-a="admsgopen" data-id="${r.id}" data-name="${esc(r.name)}">✉️</button><button class="btn sm sec ${r.blocked ? '' : 'danger'}" data-a="adblock" data-id="${r.id}" data-on="${r.blocked ? 0 : 1}">${r.blocked ? '✔ Freigeben' : '⛔ Sperren'}</button></div></div>`).join('') : '<p class="mu c load">Lade Spieler …</p>';
  const bc = ADM.bc ? `<div class="card" style="margin-top:10px"><b>Rundnachricht läuft</b><div class="bar" style="margin:8px 0"><i style="width:${Math.min(100, ((ADM.bc.sent + ADM.bc.failed) / Math.max(1, ADM.bc.total)) * 100)}%"></i></div><small class="mu">${ADM.bc.sent} zugestellt · ${ADM.bc.failed} fehlgeschlagen · ${ADM.bc.total} insgesamt${ADM.bc.done ? ' · ✅ fertig' : ''}</small></div>` : '';
  return `<h2 style="margin-top:0">🛡️ Admin</h2>${st}
  <h3 class="sub">📣 Nachricht an alle Spieler</h3><textarea id="bct" rows="4" maxlength="3500" class="ta" placeholder="Text für alle Spieler (wird über den Bot gesendet) …"></textarea>
  <button class="btn full" style="margin-top:8px" data-a="bcsend">An alle senden${s ? ' (' + (s.users - s.blocked) + ')' : ''}</button>${bc}
  <h3 class="sub">👥 Spieler ${u ? `<small class="mu">(${fmt(u.total)})</small>` : ''}</h3>
  <div class="row"><input id="aq" class="inp" style="flex:1" placeholder="Name, @username oder ID" value="${esc(ADM.q)}"><button class="btn sp" data-a="adsearch">Suchen</button></div>
  <div class="chips">${[['seen', 'Zuletzt aktiv'], ['new', 'Neueste'], ['power', 'Stärke'], ['coins', 'Coins']].map(([k, n]) => `<button class="chip ${ADM.sort === k ? 'on' : ''}" data-a="adsort" data-k="${k}">${n}</button>`).join('')}</div>
  ${list}<div class="row" style="margin-top:8px;align-items:center"><button class="btn sm sec ${ADM.page < 1 ? 'off' : ''}" data-a="adpage" data-d="-1">‹</button><span class="mu c" style="flex:1">Seite ${ADM.page + 1} / ${pages}</span><button class="btn sm sec ${ADM.page + 1 >= pages ? 'off' : ''}" data-a="adpage" data-d="1">›</button></div>`;
}
async function adminLoad() {
  try {
    ADM.stats = (await api('admin/stats', {}));
    ADM.users = await api('admin/users', { q: ADM.q, sort: ADM.sort, page: ADM.page });
  } catch (e) { return; }
  if (modal && modal.t === 'admin') { modal.keep = true; renderModal(); }
}
async function adminUsers() {
  try { ADM.users = await api('admin/users', { q: ADM.q, sort: ADM.sort, page: ADM.page }); } catch (e) { return; }
  if (modal && modal.t === 'admin') { modal.keep = true; renderModal(); }
}

function wheelModal() {
  const n = WHEEL.length, cols = ['#ff6fb5', '#7c5cff', '#3db6ff', '#3ddc97'];
  const R = 130, seg = WHEEL.map((w, i) => {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, am = (a0 + a1) / 2;
    const p = a => `${(135 + R * Math.cos(a)).toFixed(1)} ${(135 + R * Math.sin(a)).toFixed(1)}`;
    return `<path d="M135 135L${p(a0)}A${R} ${R} 0 0 1 ${p(a1)}Z" fill="${cols[i % 4]}" stroke="#fff5" stroke-width="2"/><text transform="translate(${135 + 88 * Math.cos(am)} ${135 + 88 * Math.sin(am)}) rotate(${(am * 180) / Math.PI + 90})" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" dy="4">${w.l}</text>`;
  }).join('');
  return `<h2 style="margin-top:0;justify-content:center">🎡 Glücksrad</h2><div class="wheel"><div class="ptr">🔻</div><svg id="wsvg" viewBox="0 0 270 270"><circle cx="135" cy="135" r="133" fill="#fff2"/>${seg}<circle cx="135" cy="135" r="18" fill="#241a4d" stroke="#fff" stroke-width="3"/></svg></div>
  <button class="btn full ${S.p.wheelReady ? 'gold' : 'off'}" data-a="spin">${S.p.wheelReady ? '🎡 Gratis drehen!' : 'Morgen wieder da sein ✓'}</button>`;
}

// ---------- Effekte ----------
function sparks(x, y, color = '#ffc83d', n = 18, root = document.body) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'); s.className = 'spark';
    const a = Math.random() * 6.28, d = 40 + Math.random() * 110, z = 5 + Math.random() * 7;
    s.style.cssText = `left:${x}px;top:${y}px;width:${z}px;height:${z}px;background:${Math.random() < 0.5 ? color : '#fff'};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;z-index:99;position:fixed`;
    root.appendChild(s); setTimeout(() => s.remove(), 1400);
  }
}
function heart(btn, e) {
  const b = btn.getBoundingClientRect(), h = document.createElement('div');
  h.className = 'heart'; h.textContent = ['💖', '💗', '✨', '🐾'][Math.floor(Math.random() * 4)];
  h.style.cssText = `position:fixed;left:${(e ? e.clientX : b.left + b.width / 2) - 10}px;top:${(e ? e.clientY : b.top) - 20}px;--dx:${Math.random() * 40 - 20}px`;
  document.body.appendChild(h); setTimeout(() => h.remove(), 1000);
}


// ---------- Aktionen ----------
const ask = msg => new Promise(res => {
  try { if (tg && tg.showConfirm) return tg.showConfirm(msg, res); } catch (e) {}
  res(confirm(msg));
});
const openCat = async cid => {
  navModal({ t: 'cat', cid }); renderModal(); hap('soft');
  try { const info = await api('cat/info', { cid }); if (modal && modal.t === 'cat' && modal.cid === cid) { modal.info = info; modal.keep = true; renderModal(); } } catch (e) { if (!owned(cid)) closeModal(); }
};
const openPlayer = async id => {
  navModal({ t: 'player', id }); renderModal();
  try { const data = await api('player', { id }); if (modal && modal.t === 'player') { modal.data = data; renderModal(); } } catch (e) { closeModal(); }
};
async function refreshCatModal() { if (modal && modal.t === 'cat') { const keep = modal; keep.keep = true; try { keep.info = await api('cat/info', { cid: keep.cid }); } catch (e) {} } }

async function act(a, d, e, el) {
  if (busy) return; busy = true;
  try {
    switch (a) {
      case 'gcat': closeGame(); busy = false; render(); await openCat(Number(d.cid)); break;
      case 'tab': {
        const mn = $('main'); if (tab === d.t) { if (mn) mn.scrollTo({ top: 0, behavior: 'smooth' }); break; }
        if (mn) scrollMem[tab] = mn.scrollTop;
        const dir = Object.keys(views).indexOf(d.t) > Object.keys(views).indexOf(tab) ? 1 : -1;
        tab = d.t; top = null;
        if (modal && d.t === 'trade') resetModal();
        render(); hap('soft');
        const m2 = $('main'); m2.scrollTop = scrollMem[tab] || 0;
        anim(m2, [{ opacity: 0, transform: `translateX(${dir * 18}px)` }, { opacity: 1, transform: 'none' }], { duration: 280 });
        if (tab === 'trade') { T.market = null; busy = false; loadTrade(true); }
        break;
      }
      case 'flt': flt = Number(d.f); render(); soft($('.grid') || $('main .card:last-child'), 6); break;
      case 'sort': sortBy = d.k; render(); soft($('.grid'), 6); break;
      case 'cat': busy = false; await openCat(Number(d.cid)); break;
      case 'close': closeModal(); break;
      case 'ovclose': if (e.target.classList.contains('ov') && !['reward', 'intro'].includes(modal && modal.t)) closeModal(); break;
      case 'pet': heart(el, e); hap('light'); break;
      case 'help': navModal({ t: 'help', open: d.s || '' }); renderModal(); break;
      case 'collect': { const r = await api('collect', {}); sparks(innerWidth / 2, innerHeight * 0.55, '#ffc83d', 26); hapN('success'); toast('🪙 +' + fmt(r.got) + ' eingesammelt', 'ok'); render(); break; }
      case 'feed': case 'play': { const r = await api('care', { cid: +d.cid, act: a }); hap('light'); toast(r.msg, 'ok'); render(); break; }
      case 'team': { const r = await api('team', { cid: +d.cid, on: d.on === '1' }); toast(r.msg, 'ok'); render(); break; }
      case 'upgrade': { const r = await api('upgrade', { cid: +d.cid }); sparks(innerWidth / 2, innerHeight * 0.3, '#a78bfa', 30); hapN('success'); toast(r.msg, 'ok'); if (modal) modal.keep = true; render(); break; }
      case 'recycle': { const c = owned(+d.cid); busy = false; if (!c || !(await ask(`${catName(c.cid)} #${c.cid} für immer verabschieden? Diese einmalige Katze verschwindet dann.`))) break; busy = true; const r = await api('recycle', { cid: +d.cid }); popModal(); toast(r.msg, 'ok'); render(); break; }
      case 'msell': { const price = Number($('#sp').value); const r = await api('market/sell', { cid: +d.cid, price }); toast(r.msg, 'ok'); modal.keep = true; render(); break; }
      case 'mcancel': { const r = await api('market/cancel', { cid: +d.cid }); toast(r.msg, 'ok'); modal.keep = true; render(); break; }
      case 'mbuy': { const c = modal.info && modal.info.cat; busy = false; if (!c || !(await ask(`${catName(c.cid)} #${c.cid} für ${fmt(c.price)} 🪙 kaufen?`))) break; busy = true; const r = await api('market/buy', { cid: +d.cid }); hapN('success'); sparks(innerWidth / 2, innerHeight * 0.3, '#ffc83d', 30); popModal(); toast(r.msg, 'ok'); T.market = null; render(); loadTrade(true); break; }
      case 'tsec': T.sec = d.k; render(); busy = false; await loadTrade(true); break;
      case 'mtier': T.tier = Number(d.k); T.market = null; render(); busy = false; loadTrade(true); break;
      case 'msort': T.sort = d.k; T.market = null; render(); busy = false; loadTrade(true); break;
      case 'player': busy = false; await openPlayer(Number(d.id)); break;
      case 'tradeto': {
        const id = Number(d.id); busy = false;
        let data = modal && modal.t === 'player' && modal.id === id ? modal.data : null;
        if (!data) data = await api('player', { id });
        busy = true;
        const cats = data.cats.filter(c => !c.price && !c.away);
        if (!cats.length) { toast('Dieser Sammler hat gerade keine tauschbaren Katzen.', 'err'); busy = false; break; }
        navModal({ t: 'tradeNew', to: id, toName: data.player.name, cats, want: d.want || '' });
        renderModal(); break;
      }
      case 'tradesend': {
        const give = Number($('#tg').value), want = Number($('#tw').value), coins = Number($('#tcn').value) || 0;
        if (!give) { toast('Du hast keine freie Katze zum Tauschen.', 'err'); break; }
        const r = await api('trade/offer', { to: Number(d.to), give, want, coins });
        hapN('success'); popModal(); toast(r.msg, 'ok'); render(); break;
      }
      case 'taccept': { busy = false; if (!(await ask('Diesen Tausch annehmen?'))) break; busy = true; const r = await api('trade/accept', { id: +d.id }); hapN('success'); sparks(innerWidth / 2, innerHeight * 0.4, '#a78bfa', 30); toast(r.msg, 'ok'); loadTrade(true); render(); break; }
      case 'tdecline': { const r = await api('trade/decline', { id: +d.id }); toast(r.msg, 'ok'); loadTrade(true); render(); break; }
      case 'tcancel': { const r = await api('trade/cancel', { id: +d.id }); toast(r.msg, 'ok'); loadTrade(true); render(); break; }
      case 'buykey': { const r = await api('buykey', { k: d.k }); toast('🗝️ ' + r.msg, 'ok'); render(); break; }
      case 'chest': { busy = false; await openChest(d.id, d.pay, +d.n); break; }
      case 'daily': { const r = await api('daily', {}); hapN('success'); modal = { t: 'reward', icon: '🎁', title: `Tag ${r.streak} der Serie!`, text: rewardText(r.reward) }; render(); break; }
      case 'qclaim': { const r = await api('quest/claim', { k: d.k }); hapN('success'); toast(r.msg, 'ok'); render(); break; }
      case 'exp-pick': modal = { t: 'exppick' }; renderModal(); break;
      case 'exp-cat': navModal({ t: 'expdur', cid: +d.cid }); renderModal(); break;
      case 'exp-go': { const r = await api('exp/start', { cid: +d.cid, h: +d.h }); resetModal(); toast('🧭 ' + r.msg, 'ok'); if (tab !== 'adv') { tab = 'adv'; render(); $('main').scrollTop = 0; soft($('main')); } else render(); break; }
      case 'exp-claim': { const r = await api('exp/claim', { slot: +d.slot }); hapN('success'); modal = { t: 'reward', icon: '🧭', title: 'Expedition geschafft!', text: rewardText(r.reward) }; render(); break; }
      case 'profile': modal = { t: 'profile' }; renderModal(); break;
      case 'rename': { await api('rename', { name: $('#nm').value }); toast('Gespeichert ✓', 'ok'); render(); break; }
      case 'notif': await api('notif', { on: !S.p.notif }); S.p.notif = !S.p.notif; renderModal(); break;
      case 'wheel': modal = { t: 'wheel' }; renderModal(); break;
      case 'spin': await spin(); break;
      case 'fish': busy = false; await startGame('fish'); break;
      case 'memory': busy = false; await startGame('memory'); break;
      // ----- Admin -----
      case 'admin': navModal({ t: 'admin' }); ADM.stats = null; ADM.users = null; ADM.page = 0; renderModal(); busy = false; await adminLoad(); break;
      case 'adsearch': ADM.q = $('#aq').value.trim(); ADM.page = 0; busy = false; await adminUsers(); break;
      case 'adsort': ADM.sort = d.k; ADM.page = 0; ADM.q = ($('#aq') || { value: ADM.q }).value.trim(); busy = false; await adminUsers(); break;
      case 'adpage': ADM.page = Math.max(0, ADM.page + Number(d.d)); busy = false; await adminUsers(); break;
      case 'adblock': {
        busy = false;
        if (d.on === '1' && !(await ask('Diesen Spieler sperren? Er kann das Spiel nicht mehr nutzen.'))) break;
        busy = true; const r = await api('admin/block', { id: +d.id, on: d.on === '1' }); toast(r.msg, 'ok'); busy = false; await adminUsers(); break;
      }
      case 'adgiftopen': navModal({ t: 'adgift', id: +d.id, name: d.name }); renderModal(); break;
      case 'adgiftsend': { const r = await api('admin/gift', { id: +d.id, amount: +$('#agn').value, text: $('#agt').value }); toast(r.msg, 'ok'); popModal(); if (!modal || modal.t !== 'admin') modal = { t: 'admin' }; renderModal(); busy = false; await adminLoad(); break; }
      case 'admsgopen': navModal({ t: 'admsg', id: +d.id, name: d.name }); renderModal(); break;
      case 'admsgsend': { const r = await api('admin/msg', { id: +d.id, text: $('#amt').value }); toast(r.msg, 'ok'); popModal(); if (!modal || modal.t !== 'admin') modal = { t: 'admin' }; renderModal(); busy = false; await adminLoad(); break; }
      case 'bcsend': {
        const text = ($('#bct').value || '').trim();
        busy = false;
        if (text.length < 3) { toast('Bitte eine Nachricht eingeben.', 'err'); break; }
        if (!(await ask('Diese Nachricht jetzt an ALLE Spieler senden?'))) break;
        busy = true;
        const st = await api('admin/broadcast/start', { text });
        ADM.bc = { id: st.id, total: st.total, sent: 0, failed: 0, done: 0 };
        modal.keep = true; renderModal();
        while (!ADM.bc.done) {
          const r = await api('admin/broadcast/step', { id: st.id });
          ADM.bc = { id: r.id, total: r.total, sent: r.sent, failed: r.failed, done: r.done };
          if (modal && modal.t === 'admin') { modal.keep = true; renderModal(); } else break;
        }
        hapN('success'); toast(`Rundnachricht: ${ADM.bc.sent} zugestellt`, 'ok'); break;
      }
    }
  } catch (err) { if (err && err.setup) showSetup(); }
  busy = false;
}

async function spin() {
  const r = await api('wheel', {});
  const svg = $('#wsvg'), n = WHEEL.length;
  svg.style.transform = `rotate(${360 * 6 - (r.idx * 360) / n - 180 / n}deg)`;
  hap('medium');
  for (let i = 0; i < 12; i++) { await sleep(330); hap('soft'); }
  await sleep(200); hapN('success');
  modal = { t: 'reward', icon: '🎡', title: 'Gewonnen!', text: rewardText(r.prize) }; render();
}


// ---------- Truhen-Öffnung ----------
// Ablauf: Truhe wackelt immer stärker → Deckel springt auf mit Lichtblitz → Katze als Silhouette →
// Gene erscheinen nacheinander (Katze und Katzenwert wachsen live) → Kombo-Bonus → finale Seltenheit.
// Alles läuft über transform/opacity; jedes Element hat von Anfang an seinen festen Platz (keine Layout-Sprünge).
let CX = null;
const cxWait = ms => new Promise(res => {
  if (!CX || CX.skip) return res();
  const t = setTimeout(res, ms);
  CX.waits.push(() => { clearTimeout(t); res(); });
});
function cxSkip() {
  if (!CX || CX.skip || CX.done) return;
  CX.skip = true; CX.root.classList.add('fast');
  CX.waits.splice(0).forEach(f => f());
}
function tween(el, from, to, ms) {
  if (!el) return;
  if (!CX || CX.skip || ms <= 0) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), run = CX;
  const step = now => { if (CX !== run) return; if (run.skip) { el.textContent = fmt(to); return; } const p = Math.min(1, (now - t0) / ms), k = 1 - Math.pow(1 - p, 3); el.textContent = fmt(from + (to - from) * k); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const bump = (el, s = 1.14, ms = 320) => { if (!CX || !CX.skip) anim(el, [{ transform: 'scale(1)' }, { transform: `scale(${s})` }, { transform: 'scale(1)' }], { duration: ms, fill: 'none' }); };
const GSLOTS = SLOTS.map(s => ({ s, label: GENES[s].label }));
const geneInfo = (g, s) => { const e = GENES[s].list[g[s]]; return { name: e.name, tier: e.tier, z: !!e.z, pts: e.z ? 0 : TIER_PTS[e.tier] }; };
const partialView = (g, upto) => { const p = {}; SLOTS.forEach((s, i) => (p[s] = i <= upto ? g[s] : 0)); if (upto < SLOTS.indexOf('m') && GENES.p.list[p.p].k !== 'solid') p.m = 0; return catView(p, tierOfScore(scoreOf(p))); };

async function openChest(id, pay, n) {
  let r;
  busy = true;
  try { r = await api('chest', { id, pay, n }); } catch (e) { busy = false; return; }
  busy = false;
  const ch = CHESTS[id], res = r.res, best = res.reduce((m, x) => Math.max(m, x.ti), 0);
  const ov = openGame(`<div class="open-ov cx" style="--cc:${ch.color};--rc:${tc(best)}">
    <div class="cx-bg"></div>
    <button class="cx-skip" data-a="cskip">Überspringen ⏭</button>
    <div class="cx-stage">
      <div class="cx-chest"><div class="cx-ray"></div><div class="cx-shk">${chestSVG(ch.color)}</div><div class="cx-flash"></div><div class="cx-hint">${ch.name} wird geöffnet …</div></div>
      <div class="cx-show">${n === 1 ? cxSingle(res[0]) : cxMulti(res)}</div>
    </div></div>`);
  CX = { skip: RM, done: false, waits: [], root: ov };
  if (RM) ov.classList.add('fast');
  const run = CX;
  // 1) Truhe wackelt mit steigender Intensität
  const box = ov.querySelector('.cx-chest'), shk = ov.querySelector('.cx-shk');
  for (const [cls, ms, h] of [['w1', 520, 'soft'], ['w2', 460, 'medium'], ['w3', 420, 'heavy']]) {
    if (run.skip) break;
    shk.className = 'cx-shk ' + cls; hap(h);
    await cxWait(ms);
  }
  // 2) Deckel auf, Lichtblitz
  if (!run.skip) { box.classList.add('open'); hapN('success'); await cxWait(380); }
  if (CX !== run) return;
  ov.classList.add('shown');
  setTimeout(() => box.remove(), RM ? 0 : 650);
  if (n === 1) await cxPlaySingle(ov, res[0], run); else await cxPlayMulti(ov, res, run);
  if (CX !== run) return;
  run.done = true;
  ov.classList.add('done');
}

function cxSingle(x) {
  const g = genesOf(x.g);
  const genes = GSLOTS.map(({ s, label }) => { const i = geneInfo(g, s); return `<div class="cx-g ${i.z ? 'z' : ''} ${i.tier >= 3 && !i.z ? 'hi' : ''}" style="--rc:${tc(i.tier)}" data-s="${s}"><span class="l">${label}</span><b>${i.z ? '–' : i.name}</b><span class="t">${i.z ? 'keins' : tierName(i.tier)}</span><em>+${i.pts}</em></div>`; }).join('');
  const combo = comboOf(traitsOf(g));
  return `<div class="cx-one">
    <div class="cx-cat"><div class="cx-glow"></div><div class="cx-art">${catSilhouette()}</div></div>
    <div class="cx-name">${catName(x.cid)} <small class="mu">#${x.cid}</small></div>
    <div class="cx-val"><small>KATZENWERT</small><b class="cx-num">0</b><i class="cx-flare"></i></div>
    <div class="cx-genes">${genes}</div>
    <div class="cx-combo">${combo.m > 1 ? `<span class="cx-cb">✨ Kombo-Bonus ×${String(combo.m).replace('.', ',')} <small>${combo.n} starke Gene</small></span>` : `<span class="cx-nocb">Kein Kombo-Bonus · ab 2 starken Genen (Episch+)</span>`}</div>
    <div class="cx-final" style="--rc:${tc(x.ti)}"><span class="cx-tier">${tierName(x.ti)}</span><div class="cx-rate">🪙 ${fmt(catRate(x.s, 1))} pro Std. · 🆕 einmalig auf der Welt</div></div>
    <div class="cx-btns"><button class="btn sec" data-a="gcat" data-cid="${x.cid}">🧬 Details</button><button class="btn" data-a="gclose">Weiter</button></div>
  </div>`;
}
async function cxPlaySingle(ov, x, run) {
  const g = genesOf(x.g), art = ov.querySelector('.cx-art'), num = ov.querySelector('.cx-num'), cat = ov.querySelector('.cx-cat');
  const combo = comboOf(traitsOf(g));
  let val = 0;
  await cxWait(350);
  for (let i = 0; i < SLOTS.length; i++) {
    if (run.skip) break;
    const s = SLOTS[i], info = geneInfo(g, s), row = ov.querySelector(`.cx-g[data-s="${s}"]`);
    row.classList.add('on');
    art.innerHTML = catSVG(partialView(g, i), { aura: i >= SLOTS.indexOf('u') });
    if (i === 0) anim(art, [{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 380 });
    else bump(cat, 1 + 0.03 + info.tier * 0.015, 300);
    if (info.pts) { tween(num, val, val + info.pts, 230); val += info.pts; bump(num.parentElement, 1.08 + Math.min(0.12, info.tier * 0.03), 260); }
    hap(info.tier >= 4 ? 'heavy' : info.tier >= 2 ? 'medium' : 'light');
    if (info.tier >= 4 && !info.z) { hapN('success'); const b = row.getBoundingClientRect(); sparks(b.left + b.width / 2, b.top + b.height / 2, tc(info.tier), 14, ov); }
    await cxWait(info.tier >= 4 && !info.z ? 520 : 250);
  }
  if (!run.skip) await cxWait(200);
  if (combo.m > 1 && !run.skip) {
    ov.querySelector('.cx-combo').classList.add('on'); hap('heavy');
    await cxWait(420);
    const v = ov.querySelector('.cx-val'); v.classList.add('impact');
    anim(v, [{ transform: 'scale(1)' }, { transform: 'scale(1.32)', offset: 0.35 }, { transform: 'scale(.94)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 560, fill: 'none' });
    tween(num, val, x.s, 520); hapN('success');
    const b = v.getBoundingClientRect(); sparks(b.left + b.width / 2, b.top + b.height / 2, '#ffc83d', 22, ov);
    await cxWait(650);
  }
  // Endzustand (auch beim Überspringen)
  ov.querySelectorAll('.cx-g').forEach(r => r.classList.add('on'));
  art.innerHTML = catSVG(catView(g, x.ti));
  num.textContent = fmt(x.s);
  if (combo.m > 1) ov.querySelector('.cx-combo').classList.add('on'); else ov.querySelector('.cx-combo').classList.add('on', 'soft');
  ov.querySelector('.cx-final').classList.add('on');
  ov.style.setProperty('--rc', tc(x.ti));
  if (!run.skip || x.ti >= 3) { hapN('success'); }
  if (x.ti >= 3) for (let i = 0; i < 3; i++) setTimeout(() => { if (CX === run) { const b = cat.getBoundingClientRect(); sparks(b.left + b.width / 2, b.top + b.height / 2, tc(x.ti), 26, ov); } }, i * 240);
  await cxWait(300);
}

function cxMulti(res) {
  const best = res.reduce((m, x, i) => (x.s > res[m].s ? i : m), 0), total = res.reduce((t, x) => t + x.s, 0);
  const cards = res.map((x, i) => {
    const g = genesOf(x.g), combo = comboOf(traitsOf(g));
    const dots = SLOTS.map((s, j) => { const k = geneInfo(g, s); return `<i style="--rc:${k.z ? '#ffffff30' : tc(k.tier)};--d:${j * 45}ms" title="${GENES[s].label}: ${k.name}"></i>`; }).join('');
    return `<button class="cx-card" style="--rc:${tc(x.ti)}" data-a="gcat" data-cid="${x.cid}" data-i="${i}">
      ${i === best ? '<span class="cx-best">👑 Bester Fund</span>' : ''}
      <div class="cx-art">${catSilhouette()}</div>
      <div class="n">${catName(x.cid)} <small class="mu">#${x.cid}</small></div>
      <div class="v"><b class="cx-num">0</b> <small>Wert</small>${combo.m > 1 ? ` <span class="cx-mx">×${String(combo.m).replace('.', ',')}</span>` : ''}</div>
      <div class="cx-dots">${dots}</div>
      <span class="cx-tier sm">${tierName(x.ti)}</span>
    </button>`;
  }).join('');
  return `<div class="cx-many"><h2 class="cx-h">Deine Beute</h2><div class="cx-cards">${cards}</div>
    <div class="cx-sum">Gesamtwert <b class="cx-total">0</b> · ${fmt(res.reduce((t, x) => t + catRate(x.s, 1), 0))} 🪙/Std.</div>
    <p class="mu c cx-tip">Tippe auf eine Katze, um alle Gene zu sehen.</p>
    <div class="cx-btns"><button class="btn full" data-a="gclose">Weiter</button></div></div>`;
}
async function cxPlayMulti(ov, res, run) {
  const cards = [...ov.querySelectorAll('.cx-card')], tot = ov.querySelector('.cx-total');
  let total = 0;
  await cxWait(250);
  for (let i = 0; i < res.length; i++) {
    if (run.skip) break;
    const x = res[i], el = cards[i];
    el.classList.add('on'); hap('light');
    await cxWait(180);
    if (run.skip) break;
    const art = el.querySelector('.cx-art');
    art.innerHTML = catSVG(catView(genesOf(x.g), x.ti), { aura: false });
    anim(art, [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 360 });
    el.classList.add('lit');
    tween(el.querySelector('.cx-num'), 0, x.s, 520); tween(tot, total, total + x.s, 520); total += x.s;
    await cxWait(560);
    el.classList.add('done'); bump(el, 1.06 + x.ti * 0.012, 320);
    hap(x.ti >= 4 ? 'heavy' : x.ti >= 2 ? 'medium' : 'light');
    if (x.ti >= 3) { const b = el.getBoundingClientRect(); sparks(b.left + b.width / 2, b.top + b.height / 2, tc(x.ti), 18, ov); }
    await cxWait(x.ti >= 3 ? 420 : 240);
  }
  cards.forEach((el, i) => {
    if (!el.classList.contains('done')) el.querySelector('.cx-art').innerHTML = catSVG(catView(genesOf(res[i].g), res[i].ti), { aura: false });
    el.classList.add('on', 'lit', 'done');
    el.querySelector('.cx-num').textContent = fmt(res[i].s);
  });
  tot.textContent = fmt(res.reduce((t, x) => t + x.s, 0));
  ov.querySelector('.cx-many').classList.add('end');
  const best = res.reduce((m, x) => Math.max(m, x.ti), 0);
  hapN('success');
  if (best >= 3) for (let i = 0; i < 3; i++) setTimeout(() => { if (CX === run) sparks(innerWidth / 2, innerHeight * 0.4, tc(best), 24, ov); }, i * 240);
}

// ---------- Minispiele ----------
function gameShell(title, inner) {
  openGame(`<div class="full-ov"><div class="hud"><span>${title}</span><span id="hs"></span><button class="btn sm sec sp" data-a="gclose">✕</button></div>${inner}</div>`);
}
async function startGame(g) {
  let st;
  try { st = await api('mg/start', { g }); } catch (e) { return; }
  if (st.left < 1) toast('Heute keine Belohnung mehr – nur zum Spaß!');
  if (g === 'fish') playFish(st.tok); else playMemory(st.tok);
}
async function finishGame(tok, score, label) {
  let r;
  try { r = await api('mg/finish', { tok, score }); } catch (e) { closeGame(); render(); return; }
  hapN('success');
  closeGame();
  modal = { t: 'reward', icon: label, title: r.rewarded ? 'Geschafft!' : 'Gut gespielt!', text: r.rewarded ? rewardText({ coins: r.coins, shards: r.shards }) : 'Heute keine Belohnungen mehr' };
  render();
}

function playFish(tok) {
  const team = S.cats.find(c => c.team) || S.cats[0];
  const img = new Image();
  const fv = team ? catArt(team, { aura: false }) : catSVG(catView(rollGenes(1), 0), { aura: false });
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fv.replace('<svg ', '<svg width="200" height="238" '));
  gameShell('🐟 Fischfang', '<canvas id="cv"></canvas>');
  const cv = $('#cv'), ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  const W = (cv.width = cv.clientWidth * dpr), H = (cv.height = cv.clientHeight * dpr);
  const kinds = [{ e: '🐟', v: 1, w: 58 }, { e: '🥛', v: 2, w: 16 }, { e: '⭐', v: 5, w: 8 }, { e: '🕷️', v: -3, w: 18 }];
  const catW = 92 * dpr, catH = 110 * dpr;
  let x = W / 2, score = 0, items = [], t0 = performance.now(), last = t0, spawn = 0, over = false;
  const move = ev => { const r = cv.getBoundingClientRect(); x = Math.max(catW / 2, Math.min(W - catW / 2, (ev.clientX - r.left) * dpr)); };
  cv.onpointermove = move; cv.onpointerdown = move;
  const DUR = 30000;
  function loop(now) {
    if (over || !$('#cv')) return;
    const dt = Math.min(50, now - last); last = now;
    const el = now - t0;
    spawn -= dt;
    if (spawn <= 0) {
      spawn = Math.max(260, 640 - el / 80);
      let r = Math.random() * 100, k = kinds[0]; for (const q of kinds) { if ((r -= q.w) < 0) { k = q; break; } }
      items.push({ ...k, x: (30 + Math.random() * (W / dpr - 60)) * dpr, y: -30, vy: (150 + Math.random() * 90 + el / 140) * dpr, rot: Math.random() * 6 });
    }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff10'; for (let i = 0; i < 14; i++) ctx.fillRect(((i * 97) % (W / dpr)) * dpr, ((i * 53 + el / 20) % (H / dpr)) * dpr, 2 * dpr, 2 * dpr);
    const cy = H - catH - 10 * dpr;
    ctx.fillStyle = '#fff'; ctx.font = `${30 * dpr}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const it of items) {
      it.y += (it.vy * dt) / 1000;
      ctx.fillText(it.e, it.x, it.y);
      if (it.y > cy + 10 * dpr && it.y < cy + catH * 0.7 && Math.abs(it.x - x) < catW * 0.45) {
        it.hit = true; score = Math.max(0, score + it.v);
        if (it.v > 0) hap('light'); else hapN('warning');
      }
    }
    items = items.filter(i => !i.hit && i.y < H + 40);
    if (img.complete) ctx.drawImage(img, x - catW / 2, cy, catW, catH);
    $('#hs').textContent = `⭐ ${score}   ⏱ ${Math.max(0, Math.ceil((DUR - el) / 1000))}`;
    if (el >= DUR) { over = true; finishGame(tok, score, '🐟'); return; }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}


function playMemory(tok) {
  const pool = Array.from({ length: 8 }, (_, i) => { const t = [0, 1, 2, 3][i % 4]; const g = rollGenes(1 + i * 0.3); return { id: i, v: catView(g, t) }; });
  const deck = [...pool, ...pool].sort(() => Math.random() - 0.5);
  let up = [], moves = 0, matched = 0, lock = false;
  gameShell('🃏 Memory', `<div class="mem">${deck.map((k, i) => `<div class="mc" data-i="${i}"><div><span class="b">🐾</span><span class="f">${catSVG(k.v, { aura: false })}</span></div></div>`).join('')}</div>`);
  const hs = $('#hs'); hs.textContent = 'Züge: 0';
  document.querySelectorAll('.mc').forEach(c => (c.onclick = async () => {
    const i = +c.dataset.i;
    if (lock || c.classList.contains('up') || c.classList.contains('ok')) return;
    c.classList.add('up'); hap('light'); up.push(i);
    if (up.length === 2) {
      moves++; hs.textContent = 'Züge: ' + moves; lock = true;
      const [a, b] = up; up = [];
      const ca = document.querySelector(`.mc[data-i="${a}"]`), cb = document.querySelector(`.mc[data-i="${b}"]`);
      await sleep(deck[a].id === deck[b].id ? 350 : 800);
      if (deck[a].id === deck[b].id) { ca.classList.add('ok'); cb.classList.add('ok'); hapN('success'); matched++; }
      else { ca.classList.remove('up'); cb.classList.remove('up'); }
      lock = false;
      if (matched === 8) { await sleep(500); finishGame(tok, moves, '🃏'); }
    }
  }));
}

function showSetup() {
  app.innerHTML = `<div class="splash"><div><div style="font-size:60px">🛠️</div><h2 style="justify-content:center">Bot wird eingerichtet</h2><p class="mu">Der Server ist online, aber das Bot-Token fehlt noch.<br>Bitte später noch einmal öffnen.</p></div></div>`;
}


// ---------- Events ----------
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  if (el.dataset.a === 'gclose') { closeGame(); render(); return; }
  if (el.dataset.a === 'cskip') { cxSkip(); return; }
  const p = el.matches('button') && !busy ? (el.classList.add('wait'), el) : null;
  Promise.resolve(act(el.dataset.a, el.dataset, e, el)).finally(() => p && p.classList.remove('wait'));
});
// Akkordeons (Hilfe): weich auf- und zuklappen
document.addEventListener('click', e => {
  const s = e.target.closest('details > summary');
  if (!s) return;
  e.preventDefault();
  const d = s.parentElement, b = d.querySelector('.hb');
  if (d.open) { if (d.dataset.closing) return; d.dataset.closing = 1; anim(b, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 160, easing: 'ease-in' }).finished.then(() => { d.open = false; delete d.dataset.closing; }); if (RM) { d.open = false; delete d.dataset.closing; } }
  else { d.open = true; anim(b, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); hap('soft'); }
});
function openGame(html) {
  const g = $('#game');
  g.innerHTML = html;
  anim(g.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
  return g.firstElementChild;
}
function closeGame() {
  const g = $('#game'), ov = g.firstElementChild;
  CX = null;
  if (!ov) return;
  ov.style.pointerEvents = 'none';
  const done = () => { if (g.firstElementChild === ov) g.innerHTML = ''; };
  anim(ov, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.03)' }], { duration: 240, easing: 'ease-in' }).finished.then(done, done);
  if (RM) done();
}

function tick() {
  if (!S) return;
  const L = livePending();
  const p = $('[data-live=pending]'); if (p) p.textContent = fmt(L.pending);
  const b = $('[data-live=incbar]'); if (b) b.style.width = Math.min(100, (L.hours / INCOME_CAP_H) * 100) + '%';
  document.querySelectorAll('[data-end]').forEach(el => { const r = +el.dataset.end - nowS(); if (r <= 0 && !el.dataset.done) { el.dataset.done = 1; render(); } else el.textContent = cd(r); });
  document.querySelectorAll('[data-prog]').forEach(el => { const [s, h] = el.dataset.prog.split('|').map(Number); el.style.width = Math.min(100, ((nowS() - s) / (h * 3600000)) * 100) + '%'; });
}
setInterval(tick, 1000);
// Pflege-Anzeigen (Hunger/Spaß) alle 30 s auffrischen, ohne offene Dialoge oder Eingaben zu stören
setInterval(() => { if (S && !$('#game').innerHTML && (tab === 'home' || tab === 'cats') && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) render(); }, 30000);

async function boot() {
  try { if (tg) { tg.ready(); tg.expand(); tg.setHeaderColor('#140c2b'); tg.setBackgroundColor('#140c2b'); tg.setBottomBarColor && tg.setBottomBarColor('#140c2b'); tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } } catch (e) {}
  if (!DEV && !(tg && tg.initData)) {
    app.innerHTML = `<div class="splash"><div>${catSVG(catView(rollGenes(3), 3))}<h2 style="justify-content:center">Cat World</h2><p class="mu">Dieses Spiel läuft in Telegram.<br>Öffne es über den Bot-Chat mit dem Knopf <b>„Cat World spielen“</b>. 🐾</p></div></div>`;
    return;
  }
  app.innerHTML = `<div class="splash"><div class="load">${catSVG(catView(rollGenes(1), 0), { mood: 'sleep' })}<p class="mu">Lade deine Katzen …</p></div></div>`;
  try { await api('me'); } catch (e) { if (e.setup) showSetup(); else app.innerHTML = `<div class="splash"><div><div style="font-size:50px">😿</div><p class="mu">${esc(e.message || 'Verbindung fehlgeschlagen')}</p><button class="btn" onclick="location.reload()">Nochmal versuchen</button></div></div>`; return; }
  app.innerHTML = '';
  render();
  soft($('main'), 12);
  if (!ls.get('cw_intro')) { ls.set('cw_intro', '1'); modal = { t: 'intro' }; renderModal(); }
}
boot();
