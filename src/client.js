// CAT WORLD – Mini-App (Client)
import {
  RAR, RARITIES, CATS, CAT_BY_ID, CHESTS, KEY_SHARDS, PITY_EPIC, PITY_LEG, FEED_COST, PLAY_COOLDOWN_MS, MAX_LVL,
  INCOME_CAP_H, DECAY, EXPEDITIONS, QUESTS, DAILY, WHEEL, xpForLevel, catRate, upgradeCost, moodOf,
} from './shared.js';
import { catSVG, catSilhouette, chestSVG } from './cat.js';

const tg = window.Telegram && window.Telegram.WebApp;
const DEV = new URLSearchParams(location.search).get('dev');
const $ = s => document.querySelector(s);
const app = $('#app');
let S = null, off = 0, tab = 'home', flt = 'all', modal = null, busy = false, top = null;

const nowS = () => Date.now() + off;
const fmt = n => Math.floor(n).toLocaleString('de-DE');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hap = (t = 'light') => { try { tg && tg.HapticFeedback.impactOccurred(t); } catch (e) {} };
const hapN = t => { try { tg && tg.HapticFeedback.notificationOccurred(t); } catch (e) {} };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
const KEYNAME = { kw: ['Holz', '#C27B3A'], kb: ['Saphir', '#3B82F6'], ke: ['Arkan', '#8B5CF6'], kl: ['Legendär', '#F59E0B'] };
const ICON = { coins: '🪙', shards: '✨', kw: '🗝️', kb: '🗝️', ke: '🗝️', kl: '🗝️' };

// ---------- Netzwerk ----------
async function api(path, body) {
  let r, j;
  try {
    r = await fetch('/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'content-type': 'application/json', 'x-init': (tg && tg.initData) || '', ...(DEV ? { 'x-dev': DEV } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    j = await r.json();
  } catch (e) { toast('Keine Verbindung 📡', 'err'); throw e; }
  if (!r.ok) { if (j.err !== 'setup') toast(j.err || 'Fehler', 'err'); throw Object.assign(new Error(j.err), { setup: j.err === 'setup' }); }
  const st = j.state || (j.now ? j : null);
  if (st) { S = st; off = S.now - Date.now(); }
  return j;
}
let tt;
function toast(msg, kind = '') {
  const t = $('#toast'); t.textContent = msg; t.className = 'on ' + kind;
  clearTimeout(tt); tt = setTimeout(() => (t.className = ''), 2600);
  if (kind === 'err') hapN('error');
}

// ---------- Berechnungen ----------
const live = (c, k) => Math.max(0, Math.min(100, c[k] - ((nowS() - S.now) / 3600000) * DECAY[k]));
const mood = c => moodOf(live(c, 'food'), live(c, 'fun'));
const face = c => { const m = mood(c); return m >= 60 ? 'happy' : m >= 30 ? 'ok' : 'sad'; };
function livePending() {
  const hours = Math.min(INCOME_CAP_H, Math.max(0, (nowS() - S.inc.since) / 3600000));
  let sum = 0, rate = 0;
  for (const c of S.cats) if (c.team) { const r = catRate(c.cid, c.lvl); rate += r; sum += r * hours * (0.5 + 0.5 * mood(c) / 100); }
  return { pending: Math.floor(sum), rate, hours };
}
const owned = cid => S.cats.find(c => c.cid === cid);
const catArt = (cid, o) => catSVG(CAT_BY_ID[cid], o);
const rc = r => `--rc:${RAR[r].color}`;
const cd = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}:${String(s % 60).padStart(2, '0')}`; };
const rewardText = r => [r.coins && `${fmt(r.coins)} 🪙`, r.shards && `${r.shards} ✨`, ...['kw', 'kb', 'ke', 'kl'].filter(k => r[k]).map(k => `${r[k]}× 🗝️ ${KEYNAME[k][0]}`)].filter(Boolean).join(' · ');
const questsDone = () => S.quests.filter(q => { const d = QUESTS.find(x => x.k === q.k); return q.p >= d.n && !q.claimed; }).length;

// ---------- Rendering ----------
function render() {
  if (!S) return;
  const sc = $('main') ? $('main').scrollTop : 0;
  app.innerHTML = header() + `<main>${({ home: viewHome, cats: viewCats, chests: viewChests, adv: viewAdv, games: viewGames })[tab]()}</main>` + nav();
  $('main').scrollTop = sc;
  renderModal();
  tick();
}
function header() {
  const lv = S.p.level, a = xpForLevel(lv), b = xpForLevel(lv + 1);
  return `<div class="top"><button class="avatar" data-a="profile">${esc([...S.p.name][0] || '🐱')}<b>${lv}</b></button>
  <div class="who"><div class="nm">${esc(S.p.name)}</div><div class="xp"><i style="width:${Math.min(100, ((S.p.xp - a) / (b - a)) * 100)}%"></i></div></div>
  <div class="cur"><div class="pill">🪙 ${fmt(S.p.coins)}</div><div class="pill">✨ ${fmt(S.p.shards)}</div></div></div>`;
}
function nav() {
  const t = [['home', '🏠', 'Zimmer'], ['cats', '🐱', 'Katzen'], ['chests', '🎁', 'Truhen'], ['adv', '🧭', 'Abenteuer'], ['games', '🎮', 'Spiele']];
  const dots = { home: S.p.dailyReady, adv: questsDone() > 0 || S.exp.some(e => nowS() >= e.start + e.hours * 3600000), games: S.p.wheelReady, chests: S.p.kw + S.p.kb + S.p.ke + S.p.kl > 0 };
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
    ${team.length ? `<div class="team">${team.map(c => `<button class="pet" style="flex:0 1 ${w}px;min-width:0;margin:0 ${team.length > 4 ? -6 : 0}px" data-a="pet" data-cid="${c.cid}">${catArt(c.cid, { mood: face(c), aura: false })}<span class="lv">Lv ${c.lvl}</span></button>`).join('')}</div>`
      : '<div class="empty-room">Du hast noch keine Katze im Team.<br>Öffne den Tab „Katzen“ und wähle eine aus!</div>'}</div>`;
  const cap = INCOME_CAP_H;
  const incCard = `<div class="card"><div class="inc"><div style="flex:1"><div class="mu" style="font-size:12px;font-weight:700">EINNAHMEN · ${fmt(L.rate)} 🪙/Std.</div>
    <div class="big">🪙 <span data-live="pending">${fmt(L.pending)}</span></div></div>
    <button class="btn gold ${L.pending < 1 ? 'off' : ''}" data-a="collect">Einsammeln</button></div>
    <div class="bar" style="margin-top:10px"><i data-live="incbar" style="width:${(L.hours / cap) * 100}%"></i></div>
    <div class="mu" style="font-size:11.5px;margin-top:5px">Speicher für max. ${cap} Std. – danach pausieren deine Katzen. Zufriedene Katzen verdienen mehr.</div></div>`;
  const daily = S.p.dailyReady ? `<button class="card banner full" data-a="daily" style="text-align:left;width:100%"><span class="em">🎁</span><span style="flex:1"><b>Tagesgeschenk abholen!</b><br><small class="mu">Serie: ${S.p.streak} Tag${S.p.streak === 1 ? '' : 'e'} · bleib dran für Schlüssel</small></span><span class="btn sm">Holen</span></button>` : '';
  const careList = team.length ? `<h2>Teamkatzen <small>${team.length}/${S.p.slots} Plätze</small></h2><div class="card">${team.map(careRow).join('')}</div>` : '';
  return room + `<div style="height:12px"></div>` + incCard + daily + careList;
}
function careRow(c) {
  const k = CAT_BY_ID[c.cid], f = live(c, 'food'), u = live(c, 'fun');
  const cool = Math.max(0, c.pt + PLAY_COOLDOWN_MS - nowS());
  return `<div class="care"><button class="av" data-a="cat" data-cid="${c.cid}">${catArt(c.cid, { mood: face(c), aura: false })}</button>
  <div class="info"><div class="nm">${k.n} <span class="tag" style="color:${RAR[k.r].color}">Lv ${c.lvl}</span></div>
  <div class="bars"><span>🍖</span><div class="bar f ${f < 25 ? 'lo' : ''}"><i style="width:${f}%"></i></div><span>🧶</span><div class="bar p ${u < 25 ? 'lo' : ''}"><i style="width:${u}%"></i></div></div></div>
  <div class="acts"><button class="btn sm ${f > 92 ? 'off' : ''}" data-a="feed" data-cid="${c.cid}">🐟 ${FEED_COST}</button><button class="btn sm sec ${cool > 0 ? 'off' : ''}" data-a="play" data-cid="${c.cid}">${cool > 0 ? '⏳ ' + cd(cool) : '🧶 Spielen'}</button></div></div>`;
}

function viewCats() {
  const have = S.cats.length;
  const list = CATS.filter(c => flt === 'all' || c.r === flt);
  const chips = [['all', 'Alle']].concat(RARITIES.map(r => [r, RAR[r].name])).map(([k, n]) => `<button class="chip ${flt === k ? 'on' : ''}" data-a="flt" data-f="${k}">${n}</button>`).join('');
  return `<div class="card prog"><div style="font-weight:900;font-size:17px">📖 ${have}/${CATS.length}</div><div class="bar"><i style="width:${(have / CATS.length) * 100}%"></i></div></div>
  <div class="chips">${chips}</div><div class="grid">${list.map(k => {
    const o = owned(k.id);
    return `<button class="cc ${o ? '' : 'lock'}" style="${rc(k.r)}" data-a="cat" data-cid="${k.id}"><div class="art">${o ? catArt(k.id, { mood: face(o), aura: false }) : catSilhouette()}</div>
    ${o ? `<span class="lvb">Lv ${o.lvl}</span>${o.n > 1 ? `<span class="cnt">×${o.n}</span>` : ''}${o.team ? '<span class="tm">TEAM</span>' : ''}` : ''}
    <div class="n">${o ? k.n : '???'}</div><div class="r">${RAR[k.r].name}</div></button>`;
  }).join('')}</div>`;
}

function viewChests() {
  const keys = ['kw', 'kb', 'ke', 'kl'];
  const cards = Object.values(CHESTS).map(ch => {
    const have = S.p[ch.key];
    const odds = Object.entries(ch.odds).map(([r, v]) => `<span style="--c:${RAR[r].color}">${RAR[r].name} ${v}%</span>`).join('');
    const p5 = Math.round(ch.price * 5 * 0.9);
    return `<div class="card chest-card" style="--cc:${ch.color}"><div class="ch">${chestSVG(ch.color)}</div><div class="bd">
      <div class="t">${ch.name}<span class="pill" style="padding:3px 8px">🗝️ ${have}</span></div><div class="odds">${odds}</div>
      <div class="btns"><button class="btn sm ${have < 1 ? 'off' : ''}" data-a="chest" data-id="${ch.id}" data-pay="key" data-n="1">🗝️ ×1</button>
      <button class="btn sm ${have < 5 ? 'off' : ''}" data-a="chest" data-id="${ch.id}" data-pay="key" data-n="5">🗝️ ×5</button>
      <button class="btn sm gold ${S.p.coins < ch.price ? 'off' : ''}" data-a="chest" data-id="${ch.id}" data-pay="coins" data-n="1">🪙 ${fmt(ch.price)}</button>
      <button class="btn sm gold ${S.p.coins < p5 ? 'off' : ''}" data-a="chest" data-id="${ch.id}" data-pay="coins" data-n="5">🪙 ×5 ${fmt(p5)}</button></div></div></div>`;
  }).join('');
  return `<div class="card pity"><div><b>🍀 Glücksgarantie</b> – öffne Truhen und du bekommst spätestens hier etwas Besonderes:</div>
    <div>Episch+ (Saphir-, Arkane-, Legendäre Truhe): <b>${S.p.pityE}/${PITY_EPIC}</b><div class="bar p" style="margin-top:4px"><i style="width:${(S.p.pityE / PITY_EPIC) * 100}%"></i></div></div>
    <div>Legendär+ (Arkane-, Legendäre Truhe): <b>${S.p.pityL}/${PITY_LEG}</b><div class="bar f" style="margin-top:4px"><i style="width:${(S.p.pityL / PITY_LEG) * 100}%"></i></div></div></div>
  ${cards}<h2>🗝️ Schlüssel-Shop <small>gegen Sternensplitter</small></h2><div class="card">${keys.map(k => `<div class="q"><span class="em">🗝️</span><div class="d"><b style="color:${KEYNAME[k][1]}">${KEYNAME[k][0]}-Schlüssel</b><br><small class="mu">Du hast ${S.p[k]}</small></div><button class="btn sm ${S.p.shards < KEY_SHARDS[k] ? 'off' : ''}" data-a="buykey" data-k="${k}">✨ ${KEY_SHARDS[k]}</button></div>`).join('')}</div>`;
}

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
    const end = e.start + e.hours * 3600000, done = nowS() >= end, k = CAT_BY_ID[e.cid];
    slots += `<div class="card exp"><div class="av">${catArt(e.cid, { mood: done ? 'happy' : 'sleep', aura: false })}</div><div style="flex:1"><b>${k.n}</b><br><small class="mu">${EXPEDITIONS.find(x => x.h === e.hours).name}</small>
      <div class="bar" style="margin-top:6px"><i data-prog="${e.start}|${e.hours}" style="width:${Math.min(100, ((nowS() - e.start) / (end - e.start)) * 100)}%"></i></div></div>
      ${done ? `<button class="btn gold" data-a="exp-claim" data-slot="${s}">Abholen</button>` : `<span class="tag" data-end="${end}">${cd(end - nowS())}</span>`}</div>`;
  }
  return `<h2 style="margin-top:6px">🎁 Tagesbonus <small>Serie: ${S.p.streak}</small></h2><div class="card"><div class="days">${days}</div><button class="btn full ${S.p.dailyReady ? 'gold' : 'off'}" style="margin-top:12px" data-a="daily">${S.p.dailyReady ? 'Heute abholen' : 'Morgen wieder da sein ✓'}</button></div>
  <h2>📋 Tagesaufgaben</h2><div class="card">${qs}</div><h2>🧭 Expeditionen <small>${S.exp.length}/${S.p.expSlots}</small></h2>${slots}`;
}

function viewGames() {
  const g = (ico, bg, n, d, a) => `<button class="card game" data-a="${a}"><div class="ico" style="background:${bg}">${ico}</div><div><b>${n}</b><small>${d}</small></div></button>`;
  return `<div class="card c mu" style="font-size:13px">Belohnungen: noch <b style="color:var(--gold)">${S.p.mgLeft}</b> von 8 Spielen heute</div>
  ${g('🎡', 'linear-gradient(135deg,#ff6fb5,#ffc83d)', 'Glücksrad', S.p.wheelReady ? '🔔 Heute ein Gratis-Dreh!' : 'Morgen wieder ein Gratis-Dreh', 'wheel')}
  ${g('🐟', 'linear-gradient(135deg,#3db6ff,#7c5cff)', 'Fischfang', `Fang Fische, Milch & Sterne – bis zu 600 🪙 · Rekord: ${S.p.stats.fishBest || 0}`, 'fish')}
  ${g('🃏', 'linear-gradient(135deg,#3ddc97,#3db6ff)', 'Katzen-Memory', 'Finde alle 8 Paare mit wenigen Zügen – bis zu 420 🪙', 'memory')}`;
}

// ---------- Modals ----------
function renderModal() {
  const el = $('#modal');
  if (!modal) { el.innerHTML = ''; return; }
  const m = modal;
  let h = '';
  if (m.t === 'cat') h = catModal(m.cid);
  else if (m.t === 'exppick') h = expPick();
  else if (m.t === 'expdur') h = expDur(m.cid);
  else if (m.t === 'profile') h = profileModal();
  else if (m.t === 'wheel') h = wheelModal();
  else if (m.t === 'reward') h = `<div class="c" style="padding:10px 0"><div style="font-size:54px">${m.icon || '🎉'}</div><h2 style="justify-content:center">${m.title}</h2><div style="font-size:20px;font-weight:900;margin:6px 0 16px">${m.text}</div><button class="btn full" data-a="close">Super!</button></div>`;
  else if (m.t === 'intro') h = `<div class="c"><div class="hero" style="height:150px;--rc:#FF6FB5">${catSVG(CATS[0])}</div><h2 style="justify-content:center">Willkommen in Cat World! 🐾</h2>
    <div style="text-align:left;display:grid;gap:10px;margin:12px 0 16px"><div class="opt"><span class="em">💰</span><div class="d"><b>Katzen verdienen Coins</b><small>Auch wenn du weg bist – sammle regelmäßig ein.</small></div></div>
    <div class="opt"><span class="em">🍖</span><div class="d"><b>Pflege sie</b><small>Satte, glückliche Katzen verdienen mehr.</small></div></div>
    <div class="opt"><span class="em">🎁</span><div class="d"><b>Sammle alle ${CATS.length}</b><small>Truhen, Expeditionen und Glücksrad bringen neue Katzen.</small></div></div></div><button class="btn full" data-a="close">Los geht’s!</button></div>`;
  el.innerHTML = `<div class="ov" data-a="ovclose"><div class="sheet">${m.t !== 'reward' && m.t !== 'intro' ? '<button class="x" data-a="close">✕</button>' : ''}${h}</div></div>`;
}

function catModal(cid) {
  const k = CAT_BY_ID[cid], o = owned(cid), r = RAR[k.r];
  if (!o) {
    const from = Object.values(CHESTS).filter(c => c.odds[k.r]).map(c => c.name).join(', ');
    return `<div class="hero" style="${rc(k.r)}">${catSilhouette()}</div><div class="c"><span class="rchip" style="${rc(k.r)}">${r.name}</span><h2 style="justify-content:center">???</h2><p class="mu">Diese Katze fällt aus: <b>${from}</b>.<br>Verdient ${r.rate} 🪙/Std. (Level 1)</p></div>`;
  }
  const f = live(o, 'food'), u = live(o, 'fun'), cool = Math.max(0, o.pt + PLAY_COOLDOWN_MS - nowS());
  const cost = upgradeCost(cid, o.lvl);
  return `<div class="hero" style="${rc(k.r)}">${catSVG(k, { mood: face(o) })}</div><div class="c"><span class="rchip" style="${rc(k.r)}">${r.name}</span><h2 style="justify-content:center;margin:8px 0 2px">${k.n}</h2></div>
  <div class="stats"><div class="stat"><b>${fmt(catRate(cid, o.lvl))}</b><span>🪙 pro Std.</span></div><div class="stat"><b>${o.lvl}/${MAX_LVL}</b><span>Level</span></div><div class="stat"><b>×${o.n}</b><span>Kopien</span></div></div>
  <div class="bars care" style="display:block;border:0;padding:0 2px"><div class="bars" style="display:grid"><span>🍖</span><div class="bar f ${f < 25 ? 'lo' : ''}"><i style="width:${f}%"></i></div><span>🧶</span><div class="bar p ${u < 25 ? 'lo' : ''}"><i style="width:${u}%"></i></div></div></div>
  <div class="row" style="margin-top:14px"><button class="btn ${o.team ? 'sec' : ''}" data-a="team" data-cid="${cid}" data-on="${o.team ? 0 : 1}">${o.team ? '✔ Im Team' : '＋ Ins Team'}</button><button class="btn sec" data-a="exp-cat" data-cid="${cid}">🧭 Expedition</button></div>
  <div class="row" style="margin-top:8px"><button class="btn sm sec ${f > 92 ? 'off' : ''}" style="padding:11px" data-a="feed" data-cid="${cid}">🐟 Füttern (${FEED_COST} 🪙)</button><button class="btn sm sec ${cool > 0 ? 'off' : ''}" style="padding:11px" data-a="play" data-cid="${cid}">${cool > 0 ? '⏳ ' + cd(cool) : '🧶 Spielen'}</button></div>
  <button class="btn gold full ${o.lvl >= MAX_LVL || S.p.shards < cost ? 'off' : ''}" style="margin-top:8px" data-a="upgrade" data-cid="${cid}">${o.lvl >= MAX_LVL ? 'Maximales Level 🌟' : `⬆️ Verbessern · ✨ ${cost}`}</button>
  <p class="mu c" style="font-size:12px;margin-top:10px">${k.n} verdient auf Level ${Math.min(MAX_LVL, o.lvl + 1)} → ${fmt(catRate(cid, Math.min(MAX_LVL, o.lvl + 1)))} 🪙/Std.</p>`;
}
function expPick() {
  const busy = new Set(S.exp.map(e => e.cid));
  const list = S.cats.filter(c => !busy.has(c.cid));
  return `<h2 style="margin-top:0">Welche Katze soll los?</h2>${list.length ? `<div class="grid">${list.map(o => { const k = CAT_BY_ID[o.cid]; return `<button class="cc" style="${rc(k.r)}" data-a="exp-cat" data-cid="${o.cid}"><div class="art">${catArt(o.cid, { aura: false })}</div><div class="n">${k.n}</div><div class="r">Lv ${o.lvl}</div></button>`; }).join('')}</div>` : '<p class="mu">Alle deine Katzen sind schon unterwegs.</p>'}`;
}
function expDur(cid) {
  const k = CAT_BY_ID[cid], o = owned(cid), ri = RARITIES.indexOf(k.r);
  const full = S.exp.length >= S.p.expSlots;
  return `<div class="hero" style="height:140px;${rc(k.r)}">${catArt(cid, { mood: 'happy' })}</div><h2 style="justify-content:center;margin-top:0">${k.n} schicken</h2>${full ? '<p class="mu c">Alle Plätze belegt.</p>' : ''}
  ${EXPEDITIONS.map(e => { const c = Math.round(catRate(cid, o.lvl) * e.h * 2.2), sh = Math.round(e.h * (ri + 1) * 0.8), ch = Math.round(Math.min(0.9, 0.06 * e.h + 0.04 * ri) * 100);
    return `<button class="opt ${full ? 'off' : ''}" data-a="exp-go" data-cid="${cid}" data-h="${e.h}"><span class="em">${e.icon}</span><span class="d"><b>${e.name} · ${e.h} Std.</b><small>≈ ${fmt(c)} 🪙 · ${sh} ✨ · ${ch}% Schlüssel</small></span></button>`; }).join('')}`;
}
function profileModal() {
  const st = S.p.stats;
  const lead = top ? top.list.map((r, i) => `<div class="lead ${r.id === S.p.id ? 'me' : ''}"><span class="rk">${['🥇', '🥈', '🥉'][i] || i + 1}</span><b style="flex:1">${esc(r.name)}</b><span class="tag">Lv ${r.level}</span><b>${fmt(r.power)}</b></div>`).join('') : '<p class="mu c load">Lade …</p>';
  return `<h2 style="margin-top:0">👤 Profil</h2><div class="row"><input id="nm" value="${esc(S.p.name)}" maxlength="20" style="flex:1;padding:11px 13px;border-radius:13px;border:1px solid var(--line);background:var(--card);color:var(--tx);font:inherit"><button class="btn sp" data-a="rename">Speichern</button></div>
  <div class="stats"><div class="stat"><b>${S.cats.length}/${CATS.length}</b><span>Katzen</span></div><div class="stat"><b>${fmt(S.p.power)}</b><span>Sammlerstärke</span></div><div class="stat"><b>${st.chests || 0}</b><span>Truhen geöffnet</span></div></div>
  <button class="opt" data-a="notif"><span class="em">🔔</span><span class="d"><b>Erinnerungen</b><small>Der Bot meldet sich, wenn deine Katzen dich vermissen</small></span><b>${S.p.notif ? 'AN' : 'AUS'}</b></button>
  <h2>🏆 Bestenliste ${top ? `<small>Dein Rang: #${top.rank} von ${top.total}</small>` : ''}</h2><div class="card" style="padding:8px 12px">${lead}</div>`;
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
async function act(a, d, e, el) {
  if (busy) return; busy = true;
  try {
    switch (a) {
      case 'tab': tab = d.t; top = null; render(); hap('soft'); break;
      case 'flt': flt = d.f; render(); break;
      case 'cat': modal = { t: 'cat', cid: Number(d.cid) }; renderModal(); hap('soft'); break;
      case 'close': modal = null; renderModal(); break;
      case 'ovclose': if (e.target.classList.contains('ov') && !['reward', 'intro'].includes(modal && modal.t)) { modal = null; renderModal(); } break;
      case 'pet': heart(el, e); hap('light'); break;
      case 'collect': { const r = await api('collect', {}); sparks(innerWidth / 2, innerHeight * 0.55, '#ffc83d', 26); hapN('success'); toast('🪙 +' + fmt(r.got) + ' eingesammelt', 'ok'); render(); break; }
      case 'feed': case 'play': { const r = await api('care', { cid: +d.cid, act: a }); hap('light'); toast(r.msg, 'ok'); render(); break; }
      case 'team': { const r = await api('team', { cid: +d.cid, on: d.on === '1' }); toast(r.msg, 'ok'); render(); break; }
      case 'upgrade': { const r = await api('upgrade', { cid: +d.cid }); sparks(innerWidth / 2, innerHeight * 0.3, '#a78bfa', 30); hapN('success'); toast(r.msg, 'ok'); render(); break; }
      case 'buykey': { const r = await api('buykey', { k: d.k }); toast('🗝️ ' + r.msg, 'ok'); render(); break; }
      case 'chest': { busy = false; await openChest(d.id, d.pay, +d.n); break; }
      case 'daily': { const r = await api('daily', {}); hapN('success'); modal = { t: 'reward', icon: '🎁', title: `Tag ${r.streak} der Serie!`, text: rewardText(r.reward) }; render(); break; }
      case 'qclaim': { const r = await api('quest/claim', { k: d.k }); hapN('success'); toast(r.msg, 'ok'); render(); break; }
      case 'exp-pick': modal = { t: 'exppick' }; renderModal(); break;
      case 'exp-cat': modal = { t: 'expdur', cid: +d.cid }; renderModal(); break;
      case 'exp-go': { const r = await api('exp/start', { cid: +d.cid, h: +d.h }); modal = null; toast('🧭 ' + r.msg, 'ok'); tab = 'adv'; render(); break; }
      case 'exp-claim': { const r = await api('exp/claim', { slot: +d.slot }); hapN('success'); modal = { t: 'reward', icon: '🧭', title: 'Expedition geschafft!', text: rewardText(r.reward) }; render(); break; }
      case 'profile': modal = { t: 'profile' }; top = null; renderModal(); api('top').then(r => { top = r; if (modal && modal.t === 'profile') renderModal(); }); break;
      case 'rename': { await api('rename', { name: $('#nm').value }); toast('Gespeichert ✓', 'ok'); render(); break; }
      case 'notif': await api('notif', { on: !S.p.notif }); S.p.notif = !S.p.notif; renderModal(); break;
      case 'wheel': modal = { t: 'wheel' }; renderModal(); break;
      case 'spin': await spin(); break;
      case 'fish': busy = false; await startGame('fish'); break;
      case 'memory': busy = false; await startGame('memory'); break;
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

async function openChest(id, pay, n) {
  let r;
  busy = true;
  try { r = await api('chest', { id, pay, n }); } catch (e) { busy = false; return; }
  const ch = CHESTS[id], g = $('#game');
  g.innerHTML = `<div class="open-ov" style="--cc:${ch.color}"><div class="shake">${chestSVG(ch.color)}</div><h2 style="margin-top:20px">Truhe wird geöffnet …</h2></div>`;
  for (let i = 0; i < 6; i++) { await sleep(230); hap(i > 3 ? 'heavy' : 'medium'); }
  const best = r.res.reduce((m, x) => Math.max(m, RARITIES.indexOf(CAT_BY_ID[x.cid].r)), 0);
  const ov = g.firstElementChild;
  const card = (x, i) => { const k = CAT_BY_ID[x.cid]; return `<div class="cc" style="${rc(k.r)};animation-delay:${i * 0.15}s"><div class="art">${catArt(x.cid, { aura: false })}</div><div class="n">${k.n}</div><div class="r">${x.dup ? '+' + x.shards + ' ✨' : '🆕 NEU'}</div></div>`; };
  if (n === 1) {
    const x = r.res[0], k = CAT_BY_ID[x.cid];
    ov.innerHTML = `<div style="${rc(k.r)}" class="reveal"><div class="rv-cat">${catArt(x.cid)}</div><div class="rchip" style="${rc(k.r)}">${RAR[k.r].name}</div><h2 style="justify-content:center;font-size:26px;margin:8px 0 2px">${k.n}</h2>
    <p class="mu">${x.dup ? `Doppelt! Du erhältst <b style="color:var(--gold)">+${x.shards} ✨</b> Sternensplitter` : '🆕 Neue Katze für deine Sammlung!'}</p></div><button class="btn full" style="max-width:320px;margin-top:20px" data-a="gclose">Weiter</button>`;
  } else {
    ov.innerHTML = `<h2 style="justify-content:center">${best >= 3 ? '🌟 Wow!' : 'Deine Beute'}</h2><div class="multi">${r.res.map(card).join('')}</div><button class="btn full" style="max-width:320px;margin-top:20px" data-a="gclose">Weiter</button>`;
  }
  if (best >= 3) { hapN('success'); for (let i = 0; i < 4; i++) setTimeout(() => sparks(innerWidth / 2, innerHeight * 0.35, RAR[RARITIES[best]].color, 28, ov), i * 260); } else hapN('success');
  busy = false; render();
}

// ---------- Minispiele ----------
function gameShell(title, inner) {
  $('#game').innerHTML = `<div class="full-ov"><div class="hud"><span>${title}</span><span id="hs"></span><button class="btn sm sec sp" data-a="gclose">✕</button></div>${inner}</div>`;
}
async function startGame(g) {
  let st;
  try { st = await api('mg/start', { g }); } catch (e) { return; }
  if (st.left < 1) toast('Heute keine Belohnung mehr – nur zum Spaß!');
  if (g === 'fish') playFish(st.tok); else playMemory(st.tok);
}
async function finishGame(tok, score, label) {
  let r;
  try { r = await api('mg/finish', { tok, score }); } catch (e) { $('#game').innerHTML = ''; render(); return; }
  hapN('success');
  $('#game').innerHTML = '';
  modal = { t: 'reward', icon: label, title: r.rewarded ? 'Geschafft!' : 'Gut gespielt!', text: r.rewarded ? rewardText({ coins: r.coins, shards: r.shards }) : 'Heute keine Belohnungen mehr' };
  render();
}

function playFish(tok) {
  const team = S.cats.find(c => c.team) || S.cats[0];
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(catSVG(CAT_BY_ID[team.cid], { aura: false }).replace('<svg ', '<svg width="200" height="238" '));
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
  const pool = [...CATS].sort(() => Math.random() - 0.5).slice(0, 8);
  const deck = [...pool, ...pool].sort(() => Math.random() - 0.5);
  let up = [], moves = 0, matched = 0, lock = false;
  gameShell('🃏 Memory', `<div class="mem">${deck.map((k, i) => `<div class="mc" data-i="${i}"><div><span class="b">🐾</span><span class="f">${catSVG(k, { aura: false })}</span></div></div>`).join('')}</div>`);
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
  if (el.dataset.a === 'gclose') { $('#game').innerHTML = ''; render(); return; }
  act(el.dataset.a, el.dataset, e, el);
});

function tick() {
  if (!S) return;
  const L = livePending();
  const p = $('[data-live=pending]'); if (p) p.textContent = fmt(L.pending);
  const b = $('[data-live=incbar]'); if (b) b.style.width = (L.hours / INCOME_CAP_H) * 100 + '%';
  document.querySelectorAll('[data-end]').forEach(el => { const r = +el.dataset.end - nowS(); if (r <= 0 && !el.dataset.done) { el.dataset.done = 1; render(); } else el.textContent = cd(r); });
  document.querySelectorAll('[data-prog]').forEach(el => { const [s, h] = el.dataset.prog.split('|').map(Number); el.style.width = Math.min(100, ((nowS() - s) / (h * 3600000)) * 100) + '%'; });
}
setInterval(tick, 1000);
// Pflege-Anzeigen (Hunger/Spaß) alle 30 s auffrischen, ohne offene Dialoge zu stören
setInterval(() => { if (S && !modal && !$('#game').innerHTML && (tab === 'home' || tab === 'cats')) render(); }, 30000);

async function boot() {
  try { if (tg) { tg.ready(); tg.expand(); tg.setHeaderColor('#140c2b'); tg.setBackgroundColor('#140c2b'); tg.setBottomBarColor && tg.setBottomBarColor('#140c2b'); tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } } catch (e) {}
  if (!DEV && !(tg && tg.initData)) {
    app.innerHTML = `<div class="splash"><div>${catSVG(CATS[0])}<h2 style="justify-content:center">Cat World</h2><p class="mu">Dieses Spiel läuft in Telegram.<br>Öffne es über den Bot-Chat mit dem Knopf <b>„Cat World spielen“</b>. 🐾</p></div></div>`;
    return;
  }
  app.innerHTML = `<div class="splash"><div class="load">${catSVG(CATS[0], { mood: 'sleep' })}<p class="mu">Lade deine Katzen …</p></div></div>`;
  try { await api('me'); } catch (e) { if (e.setup) showSetup(); else app.innerHTML = `<div class="splash"><div><div style="font-size:50px">😿</div><p class="mu">${esc(e.message || 'Verbindung fehlgeschlagen')}</p><button class="btn" onclick="location.reload()">Nochmal versuchen</button></div></div>`; return; }
  render();
  if (!ls.get('cw_intro')) { ls.set('cw_intro', '1'); modal = { t: 'intro' }; renderModal(); }
}
boot();
