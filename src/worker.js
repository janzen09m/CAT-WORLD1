// CAT WORLD – Cloudflare Worker: Telegram-Webhook + Spiel-API + Mini-App (D1)
import {
  RAR, RARITIES, CATS, CAT_BY_ID, CHESTS, KEY_SHARDS, PITY_EPIC, PITY_LEG, FEED_COST, PLAY_COOLDOWN_MS,
  MAX_LVL, INCOME_CAP_H, DECAY, EXPEDITIONS, QUESTS, DAILY, WHEEL, levelOf, teamSlots, expSlots,
  catRate, upgradeCost, decayed, moodOf, dayKey, power,
} from './shared.js';
import { HTML } from './_html.js';

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players(
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, username TEXT, created INTEGER, seen INTEGER,
    coins INTEGER NOT NULL DEFAULT 500, shards INTEGER NOT NULL DEFAULT 20,
    kw INTEGER NOT NULL DEFAULT 2, kb INTEGER NOT NULL DEFAULT 1, ke INTEGER NOT NULL DEFAULT 0, kl INTEGER NOT NULL DEFAULT 0,
    xp INTEGER NOT NULL DEFAULT 0, streak INTEGER NOT NULL DEFAULT 0, last_daily TEXT DEFAULT '', wheel_day TEXT DEFAULT '',
    income_t INTEGER, pity_e INTEGER NOT NULL DEFAULT 0, pity_l INTEGER NOT NULL DEFAULT 0, power INTEGER NOT NULL DEFAULT 0,
    ref INTEGER, notif INTEGER NOT NULL DEFAULT 1, last_notif INTEGER NOT NULL DEFAULT 0,
    stats TEXT NOT NULL DEFAULT '{}', quests TEXT NOT NULL DEFAULT '{}', mg TEXT NOT NULL DEFAULT '{}')`,
  `CREATE TABLE IF NOT EXISTS cats(pid INTEGER NOT NULL, cid INTEGER NOT NULL, n INTEGER NOT NULL DEFAULT 1, lvl INTEGER NOT NULL DEFAULT 1,
    food REAL NOT NULL DEFAULT 70, fun REAL NOT NULL DEFAULT 70, t INTEGER NOT NULL, pt INTEGER NOT NULL DEFAULT 0, team INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY(pid,cid))`,
  `CREATE TABLE IF NOT EXISTS exped(pid INTEGER NOT NULL, slot INTEGER NOT NULL, cid INTEGER NOT NULL, start INTEGER NOT NULL, hours INTEGER NOT NULL, PRIMARY KEY(pid,slot))`,
  `CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT)`,
  `CREATE INDEX IF NOT EXISTS idx_power ON players(power DESC)`,
];
let ready = false;
async function ensure(env) {
  if (ready) return;
  await env.DB.batch(SCHEMA.map(s => env.DB.prepare(s)));
  ready = true;
}

// ---------- Helfer ----------
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
class Err extends Error { constructor(m, s = 400) { super(m); this.status = s; } }
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const enc = s => new TextEncoder().encode(s);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc(msg)));
}
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc(s)));
const prep = (env, sql, ...b) => env.DB.prepare(sql).bind(...b);
const first = (env, sql, ...b) => prep(env, sql, ...b).first();
const rows = async (env, sql, ...b) => (await prep(env, sql, ...b).all()).results || [];
const exec = async (env, sql, ...b) => (await prep(env, sql, ...b).run()).meta.changes;
const jp = (s, d = {}) => { try { return JSON.parse(s) || d; } catch { return d; } };
const pick = a => a[Math.floor(rnd() * a.length)];
const KEYS = ['kw', 'kb', 'ke', 'kl'];

// ---------- Telegram-Auth ----------
async function verifyInit(initData, token) {
  const sp = new URLSearchParams(initData);
  const hash = sp.get('hash');
  if (!hash) return null;
  sp.delete('hash');
  const str = [...sp.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const secret = await hmac(enc('WebAppData'), token);
  const sig = hex(await hmac(secret, str));
  if (sig.length !== hash.length) return null;
  let d = 0;
  for (let i = 0; i < sig.length; i++) d |= sig.charCodeAt(i) ^ hash.charCodeAt(i);
  if (d !== 0) return null;
  if (Date.now() / 1000 - Number(sp.get('auth_date') || 0) > 3 * 86400) return null;
  try { return JSON.parse(sp.get('user')); } catch { return null; }
}

async function authUser(req, env) {
  if (env.DEV === '1' && req.headers.get('x-dev')) return { id: Number(req.headers.get('x-dev')), first_name: 'Tester' };
  if (!env.BOT_TOKEN) throw new Err('setup', 503);
  const u = await verifyInit(req.headers.get('x-init') || '', env.BOT_TOKEN);
  if (!u || !u.id) throw new Err('Bitte öffne das Spiel über den Telegram-Bot.', 401);
  return u;
}

// ---------- Spieler ----------
async function ensurePlayer(env, u, ref = null) {
  const now = Date.now();
  let p = await first(env, 'SELECT * FROM players WHERE id=?', u.id);
  const name = (u.first_name || u.username || 'Katzenfreund').slice(0, 20);
  if (!p) {
    let refOk = null;
    if (ref && ref !== u.id && (await first(env, 'SELECT id FROM players WHERE id=?', ref))) refOk = ref;
    await env.DB.batch([
      prep(env, `INSERT OR IGNORE INTO players(id,name,username,created,seen,income_t,ref,kb,coins) VALUES(?,?,?,?,?,?,?,?,?)`,
        u.id, name, u.username || null, now, now, now, refOk, refOk ? 2 : 1, refOk ? 800 : 500),
      prep(env, `INSERT OR IGNORE INTO cats(pid,cid,t,team) VALUES(?,?,?,1)`, u.id, 1, now),
      ...(refOk ? [prep(env, 'UPDATE players SET kb=kb+1, coins=coins+300 WHERE id=?', refOk)] : []),
    ]);
    p = await first(env, 'SELECT * FROM players WHERE id=?', u.id);
    p._new = true;
  } else {
    await exec(env, 'UPDATE players SET seen=?, username=COALESCE(?,username) WHERE id=?', now, u.username || null, u.id);
  }
  return p;
}

const pickQuests = day => {
  let h = 0;
  for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = [...QUESTS];
  const out = [];
  while (out.length < 4) { h = (h * 1103515245 + 12345) >>> 0; out.push(a.splice(h % a.length, 1)[0]); }
  return out;
};
const questState = (p, now) => {
  const d = dayKey(now);
  let q = jp(p.quests);
  if (q.d !== d) q = { d, p: {}, c: {} };
  return q;
};
async function bump(env, pid, key, n = 1) {
  const p = await first(env, 'SELECT quests FROM players WHERE id=?', pid);
  const now = Date.now();
  const q = questState(p, now);
  q.p[key] = (q.p[key] || 0) + n;
  await exec(env, 'UPDATE players SET quests=? WHERE id=?', JSON.stringify(q), pid);
}
const addXp = (env, pid, n) => exec(env, 'UPDATE players SET xp=xp+? WHERE id=?', n, pid);
const bumpStat = async (env, pid, key, n = 1, max = false) => {
  const p = await first(env, 'SELECT stats FROM players WHERE id=?', pid);
  const s = jp(p.stats);
  s[key] = max ? Math.max(s[key] || 0, n) : (s[key] || 0) + n;
  await exec(env, 'UPDATE players SET stats=? WHERE id=?', JSON.stringify(s), pid);
};
async function refreshPower(env, pid) {
  const cats = await rows(env, 'SELECT cid,lvl FROM cats WHERE pid=?', pid);
  await exec(env, 'UPDATE players SET power=? WHERE id=?', power(cats), pid);
}
const give = (env, pid, r) => exec(env,
  'UPDATE players SET coins=coins+?, shards=shards+?, kw=kw+?, kb=kb+?, ke=ke+?, kl=kl+? WHERE id=?',
  r.coins || 0, r.shards || 0, r.kw || 0, r.kb || 0, r.ke || 0, r.kl || 0, pid);

function pendingIncome(p, cats, now) {
  const hours = Math.min(INCOME_CAP_H, Math.max(0, (now - p.income_t) / 3600000));
  let rate = 0, sum = 0;
  for (const c of cats) {
    if (!c.team) continue;
    const mood = moodOf(decayed(c.food, c.t, now, DECAY.food), decayed(c.fun, c.t, now, DECAY.fun));
    const r = catRate(c.cid, c.lvl);
    rate += r;
    sum += r * hours * (0.5 + 0.5 * mood / 100);
  }
  return { rate, pending: Math.floor(sum), hours };
}

async function fullState(env, pid) {
  const now = Date.now();
  const p = await first(env, 'SELECT * FROM players WHERE id=?', pid);
  const cats = await rows(env, 'SELECT * FROM cats WHERE pid=? ORDER BY cid', pid);
  const exp = await rows(env, 'SELECT slot,cid,start,hours FROM exped WHERE pid=?', pid);
  const q = questState(p, now);
  const level = levelOf(p.xp);
  const inc = pendingIncome(p, cats, now);
  const stats = jp(p.stats);
  const mg = jp(p.mg);
  const day = dayKey(now);
  return {
    now,
    p: {
      id: p.id, name: p.name, coins: p.coins, shards: p.shards, kw: p.kw, kb: p.kb, ke: p.ke, kl: p.kl,
      xp: p.xp, level, slots: teamSlots(level), expSlots: expSlots(level), streak: p.streak,
      dailyReady: p.last_daily !== day, nextDay: p.last_daily === day ? p.streak : p.last_daily === dayKey(now - 86400000) ? (p.streak % 7) + 1 : 1, wheelReady: p.wheel_day !== day, pityE: p.pity_e, pityL: p.pity_l,
      power: p.power, notif: !!p.notif, stats, mgLeft: Math.max(0, 8 - (mg.day === day ? mg.plays || 0 : 0)),
      created: p.created,
    },
    cats: cats.map(c => ({
      cid: c.cid, n: c.n, lvl: c.lvl, team: !!c.team, pt: c.pt,
      food: Math.round(decayed(c.food, c.t, now, DECAY.food)), fun: Math.round(decayed(c.fun, c.t, now, DECAY.fun)),
    })),
    exp,
    quests: pickQuests(q.d).map(x => ({ k: x.k, p: Math.min(x.n, q.p[x.k] || 0), claimed: !!q.c[x.k] })),
    inc: { rate: inc.rate, pending: inc.pending, since: p.income_t },
  };
}

// ---------- Aktionen ----------
const A = {};

A.me = async (env, u, b) => {
  await ensurePlayer(env, u);
  return fullState(env, u.id);
};

A.collect = async (env, u) => {
  const p = await first(env, 'SELECT * FROM players WHERE id=?', u.id);
  const cats = await rows(env, 'SELECT * FROM cats WHERE pid=?', u.id);
  const now = Date.now();
  const { pending } = pendingIncome(p, cats, now);
  if (pending < 1) throw new Err('Noch nichts zum Einsammeln.');
  const ch = await exec(env, 'UPDATE players SET coins=coins+?, income_t=? WHERE id=? AND income_t=?', pending, now, u.id, p.income_t);
  if (!ch) throw new Err('Bitte nochmal versuchen.');
  await addXp(env, u.id, 5);
  await bump(env, u.id, 'collect');
  await bumpStat(env, u.id, 'earned', pending);
  return { msg: `+${pending} Coins eingesammelt`, got: pending };
};

async function ownCat(env, pid, cid) {
  const c = await first(env, 'SELECT * FROM cats WHERE pid=? AND cid=?', pid, Number(cid));
  if (!c) throw new Err('Diese Katze gehört dir nicht.');
  return c;
}

A.care = async (env, u, b) => {
  const c = await ownCat(env, u.id, b.cid);
  const now = Date.now();
  const food = decayed(c.food, c.t, now, DECAY.food), fun = decayed(c.fun, c.t, now, DECAY.fun);
  if (b.act === 'feed') {
    if (food > 92) throw new Err('Satt und zufrieden! 😸');
    const ch = await exec(env, 'UPDATE players SET coins=coins-? WHERE id=? AND coins>=?', FEED_COST, u.id, FEED_COST);
    if (!ch) throw new Err('Nicht genug Coins.');
    await exec(env, 'UPDATE cats SET food=?, fun=?, t=? WHERE pid=? AND cid=?', Math.min(100, food + 45), fun, now, u.id, c.cid);
    await bump(env, u.id, 'feed'); await addXp(env, u.id, 3);
    return { msg: '🐟 Lecker!' };
  }
  if (b.act === 'play') {
    if (now - c.pt < PLAY_COOLDOWN_MS) throw new Err(`Die Katze ist noch müde – in ${Math.ceil((PLAY_COOLDOWN_MS - (now - c.pt)) / 60000)} Min. wieder.`);
    await exec(env, 'UPDATE cats SET food=?, fun=?, t=?, pt=? WHERE pid=? AND cid=?', Math.max(0, food - 4), Math.min(100, fun + 45), now, now, u.id, c.cid);
    await bump(env, u.id, 'play'); await addXp(env, u.id, 3);
    return { msg: '🧶 Das hat Spaß gemacht!' };
  }
  throw new Err('Unbekannte Aktion.');
};

A.team = async (env, u, b) => {
  const c = await ownCat(env, u.id, b.cid);
  const p = await first(env, 'SELECT xp FROM players WHERE id=?', u.id);
  const cnt = (await first(env, 'SELECT COUNT(*) n FROM cats WHERE pid=? AND team=1', u.id)).n;
  const on = b.on ? 1 : 0;
  if (on && !c.team && cnt >= teamSlots(levelOf(p.xp))) throw new Err('Alle Team-Plätze sind belegt. Du schaltest mit höherem Level weitere frei.');
  // Einnahmen bis jetzt sichern, damit sich die Rate nicht rückwirkend ändert
  const pl = await first(env, 'SELECT * FROM players WHERE id=?', u.id);
  const cats = await rows(env, 'SELECT * FROM cats WHERE pid=?', u.id);
  const now = Date.now();
  const { pending } = pendingIncome(pl, cats, now);
  await env.DB.batch([
    prep(env, 'UPDATE players SET coins=coins+?, income_t=? WHERE id=?', pending, now, u.id),
    prep(env, 'UPDATE cats SET team=? WHERE pid=? AND cid=?', on, u.id, c.cid),
  ]);
  return { msg: on ? 'Im Team!' : 'Aus dem Team genommen.' };
};

A.upgrade = async (env, u, b) => {
  const c = await ownCat(env, u.id, b.cid);
  if (c.lvl >= MAX_LVL) throw new Err('Maximales Level erreicht.');
  const cost = upgradeCost(c.cid, c.lvl);
  const ch = await exec(env, 'UPDATE players SET shards=shards-? WHERE id=? AND shards>=?', cost, u.id, cost);
  if (!ch) throw new Err(`Du brauchst ${cost} Sternensplitter.`);
  const pl = await first(env, 'SELECT * FROM players WHERE id=?', u.id);
  const cats = await rows(env, 'SELECT * FROM cats WHERE pid=?', u.id);
  const now = Date.now();
  const { pending } = pendingIncome(pl, cats, now);
  await env.DB.batch([
    prep(env, 'UPDATE players SET coins=coins+?, income_t=? WHERE id=?', pending, now, u.id),
    prep(env, 'UPDATE cats SET lvl=lvl+1 WHERE pid=? AND cid=?', u.id, c.cid),
  ]);
  await refreshPower(env, u.id); await addXp(env, u.id, 10); await bump(env, u.id, 'upgrade');
  return { msg: `${CAT_BY_ID[c.cid].n} ist jetzt Level ${c.lvl + 1}!` };
};

function rollRarity(odds) {
  let r = rnd() * 100, acc = 0;
  for (const k of RARITIES) { acc += odds[k] || 0; if (r < acc) return k; }
  return Object.keys(odds)[0];
}

A.chest = async (env, u, b) => {
  const ch = CHESTS[b.id];
  if (!ch) throw new Err('Unbekannte Truhe.');
  const n = b.n === 5 ? 5 : 1;
  if (b.pay === 'key') {
    const k = ch.key;
    if (!(await exec(env, `UPDATE players SET ${k}=${k}-? WHERE id=? AND ${k}>=?`, n, u.id, n))) throw new Err('Nicht genug Schlüssel.');
  } else {
    const price = Math.round(ch.price * n * (n === 5 ? 0.9 : 1));
    if (!(await exec(env, 'UPDATE players SET coins=coins-? WHERE id=? AND coins>=?', price, u.id, price))) throw new Err('Nicht genug Coins.');
  }
  const pl = await first(env, 'SELECT pity_e,pity_l FROM players WHERE id=?', u.id);
  let pe = pl.pity_e, plg = pl.pity_l;
  const owned = new Set((await rows(env, 'SELECT cid FROM cats WHERE pid=?', u.id)).map(r => r.cid));
  const res = [];
  let shards = 0;
  const stmts = [];
  const now = Date.now();
  for (let i = 0; i < n; i++) {
    let r = rollRarity(ch.odds);
    const idx = x => RARITIES.indexOf(x);
    const usesE = ch.id !== 'wooden', usesL = ch.id === 'epic' || ch.id === 'legendary';
    if (usesL && plg + 1 >= PITY_LEG && idx(r) < 4) r = 'legendary';
    else if (usesE && pe + 1 >= PITY_EPIC && idx(r) < 3) r = 'epic';
    if (usesE) pe = idx(r) >= 3 ? 0 : pe + 1;
    if (usesL) plg = idx(r) >= 4 ? 0 : plg + 1;
    const cat = pick(CATS.filter(c => c.r === r));
    const dup = owned.has(cat.id);
    owned.add(cat.id);
    if (dup) { shards += RAR[r].dup; stmts.push(prep(env, 'UPDATE cats SET n=n+1 WHERE pid=? AND cid=?', u.id, cat.id)); }
    else stmts.push(prep(env, 'INSERT OR IGNORE INTO cats(pid,cid,t) VALUES(?,?,?)', u.id, cat.id, now));
    res.push({ cid: cat.id, dup, shards: dup ? RAR[r].dup : 0 });
  }
  stmts.push(prep(env, 'UPDATE players SET shards=shards+?, pity_e=?, pity_l=? WHERE id=?', shards, pe, plg, u.id));
  await env.DB.batch(stmts);
  await refreshPower(env, u.id);
  await addXp(env, u.id, 8 * n);
  await bump(env, u.id, 'chest', n);
  await bumpStat(env, u.id, 'chests', n);
  return { res };
};

A.buykey = async (env, u, b) => {
  if (!KEY_SHARDS[b.k]) throw new Err('Unbekannter Schlüssel.');
  const cost = KEY_SHARDS[b.k];
  if (!(await exec(env, `UPDATE players SET shards=shards-?, ${b.k}=${b.k}+1 WHERE id=? AND shards>=?`, cost, u.id, cost))) throw new Err(`Du brauchst ${cost} Sternensplitter.`);
  return { msg: 'Schlüssel gekauft!' };
};

A.expStart = async (env, u, b) => {
  const c = await ownCat(env, u.id, b.cid);
  const ex = EXPEDITIONS.find(e => e.h === b.h);
  if (!ex) throw new Err('Ungültige Dauer.');
  const p = await first(env, 'SELECT xp FROM players WHERE id=?', u.id);
  const cur = await rows(env, 'SELECT slot,cid FROM exped WHERE pid=?', u.id);
  if (cur.some(e => e.cid === c.cid)) throw new Err('Diese Katze ist schon unterwegs.');
  const max = expSlots(levelOf(p.xp));
  let slot = -1;
  for (let s = 0; s < max; s++) if (!cur.some(e => e.slot === s)) { slot = s; break; }
  if (slot < 0) throw new Err('Alle Expeditions-Plätze sind belegt.');
  await exec(env, 'INSERT INTO exped(pid,slot,cid,start,hours) VALUES(?,?,?,?,?)', u.id, slot, c.cid, Date.now(), ex.h);
  await bump(env, u.id, 'exp'); await addXp(env, u.id, 5);
  return { msg: `${CAT_BY_ID[c.cid].n} ist auf ${ex.name} gegangen!` };
};

A.expClaim = async (env, u, b) => {
  const e = await first(env, 'SELECT * FROM exped WHERE pid=? AND slot=?', u.id, Number(b.slot));
  if (!e) throw new Err('Keine Expedition.');
  if (Date.now() < e.start + e.hours * 3600000) throw new Err('Noch unterwegs …');
  if (!(await exec(env, 'DELETE FROM exped WHERE pid=? AND slot=?', u.id, e.slot))) throw new Err('Bereits abgeholt.');
  const cat = await first(env, 'SELECT lvl FROM cats WHERE pid=? AND cid=?', u.id, e.cid);
  const ri = RARITIES.indexOf(CAT_BY_ID[e.cid].r);
  const r = { coins: Math.round(catRate(e.cid, cat?.lvl || 1) * e.hours * 2.2 * (0.9 + rnd() * 0.2)), shards: Math.round(e.hours * (ri + 1) * 0.8) };
  if (rnd() < Math.min(0.9, 0.06 * e.hours + 0.04 * ri)) r[ri >= 4 ? 'ke' : ri >= 2 ? 'kb' : 'kw'] = 1;
  await give(env, u.id, r);
  await addXp(env, u.id, 20 + e.hours * 3);
  return { reward: r };
};

A.daily = async (env, u) => {
  const p = await first(env, 'SELECT streak,last_daily FROM players WHERE id=?', u.id);
  const now = Date.now(), day = dayKey(now);
  if (p.last_daily === day) throw new Err('Heute schon abgeholt.');
  const streak = p.last_daily === dayKey(now - 86400000) ? (p.streak % 7) + 1 : 1;
  if (!(await exec(env, 'UPDATE players SET streak=?, last_daily=? WHERE id=? AND last_daily<>?', streak, day, u.id, day))) throw new Err('Heute schon abgeholt.');
  const r = DAILY[streak - 1];
  await give(env, u.id, r);
  await addXp(env, u.id, 10);
  return { reward: r, streak };
};

A.wheel = async (env, u) => {
  const day = dayKey(Date.now());
  if (!(await exec(env, `UPDATE players SET wheel_day=? WHERE id=? AND wheel_day<>?`, day, u.id, day))) throw new Err('Du hast heute schon gedreht.');
  const tot = WHEEL.reduce((s, w) => s + w.w, 0);
  let r = rnd() * tot, i = 0;
  for (; i < WHEEL.length; i++) { r -= WHEEL[i].w; if (r < 0) break; }
  i = Math.min(i, WHEEL.length - 1);
  await give(env, u.id, WHEEL[i]);
  await addXp(env, u.id, 5);
  return { idx: i, prize: WHEEL[i] };
};

A.questClaim = async (env, u, b) => {
  const p = await first(env, 'SELECT quests FROM players WHERE id=?', u.id);
  const q = questState(p, Date.now());
  const def = pickQuests(q.d).find(x => x.k === b.k);
  if (!def) throw new Err('Unbekannte Aufgabe.');
  if ((q.p[def.k] || 0) < def.n) throw new Err('Noch nicht geschafft.');
  if (q.c[def.k]) throw new Err('Bereits abgeholt.');
  q.c[def.k] = 1;
  if (!(await exec(env, 'UPDATE players SET quests=? WHERE id=? AND quests=?', JSON.stringify(q), u.id, p.quests)))
    throw new Err('Bitte nochmal versuchen.');
  await give(env, u.id, { coins: def.coins, shards: 3 });
  await addXp(env, u.id, 20);
  return { msg: `+${def.coins} 🪙 +3 ✨` };
};

A.mgStart = async (env, u, b) => {
  if (!['fish', 'memory'].includes(b.g)) throw new Err('Unbekanntes Spiel.');
  const p = await first(env, 'SELECT mg FROM players WHERE id=?', u.id);
  const mg = jp(p.mg), day = dayKey(Date.now());
  const plays = mg.day === day ? mg.plays || 0 : 0;
  mg.day = day; mg.plays = plays; mg.tok = hex(crypto.getRandomValues(new Uint8Array(8))); mg.g = b.g; mg.t = Date.now();
  await exec(env, 'UPDATE players SET mg=? WHERE id=?', JSON.stringify(mg), u.id);
  return { tok: mg.tok, left: Math.max(0, 8 - plays) };
};

A.mgFinish = async (env, u, b) => {
  const p = await first(env, 'SELECT mg FROM players WHERE id=?', u.id);
  const mg = jp(p.mg), now = Date.now(), day = dayKey(now);
  if (!mg.tok || mg.tok !== b.tok || mg.day !== day) throw new Err('Spiel ungültig.');
  const sec = (now - mg.t) / 1000;
  const g = mg.g;
  mg.tok = null;
  let coins = 0, shards = 0;
  const score = Math.max(0, Math.floor(Number(b.score) || 0));
  if (g === 'fish') {
    if (sec < 24 || score > sec * 6) throw new Err('Ergebnis unplausibel.');
    coins = Math.min(score * 3, 600); shards = score >= 80 ? 3 : score >= 40 ? 1 : 0;
    await bumpStat(env, u.id, 'fishBest', score, true);
  } else {
    const moves = score;
    if (sec < 10 || moves < 8 || moves > 300) throw new Err('Ergebnis unplausibel.');
    coins = Math.max(60, 420 - 14 * (moves - 8)); shards = moves <= 14 ? 2 : 0;
    await bumpStat(env, u.id, 'memoryWins', 1);
  }
  const rewarded = (mg.plays || 0) < 8;
  if (rewarded) { mg.plays = (mg.plays || 0) + 1; await give(env, u.id, { coins, shards }); } else { coins = 0; shards = 0; }
  await exec(env, 'UPDATE players SET mg=? WHERE id=?', JSON.stringify(mg), u.id);
  await bump(env, u.id, 'mg'); await addXp(env, u.id, 10);
  return { coins, shards, rewarded, left: Math.max(0, 8 - mg.plays) };
};

A.rename = async (env, u, b) => {
  const name = String(b.name || '').replace(/[<>&"]/g, '').trim().slice(0, 20);
  if (name.length < 2) throw new Err('Der Name ist zu kurz.');
  await exec(env, 'UPDATE players SET name=? WHERE id=?', name, u.id);
  return { msg: 'Name gespeichert' };
};
A.notif = async (env, u, b) => { await exec(env, 'UPDATE players SET notif=? WHERE id=?', b.on ? 1 : 0, u.id); return {}; };

A.top = async (env, u) => {
  const list = await rows(env, 'SELECT id,name,power,xp FROM players ORDER BY power DESC, id LIMIT 20');
  const me = await first(env, 'SELECT power FROM players WHERE id=?', u.id);
  const rank = (await first(env, 'SELECT COUNT(*)+1 r FROM players WHERE power>?', me.power)).r;
  return { list: list.map(r => ({ id: r.id, name: r.name, power: r.power, level: levelOf(r.xp) })), rank, total: (await first(env, 'SELECT COUNT(*) n FROM players')).n };
};

async function api(req, env, url) {
  await ensure(env);
  const u = await authUser(req, env);
  const act = url.pathname.slice(5);
  const map = { expStart: 'expStart', 'exp/start': 'expStart', 'exp/claim': 'expClaim', 'quest/claim': 'questClaim', 'mg/start': 'mgStart', 'mg/finish': 'mgFinish', buykey: 'buykey' };
  const fn = A[map[act] || act];
  if (!fn || act === 'ensure') throw new Err('Unbekannter Endpunkt.', 404);
  const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
  if (act !== 'me') await ensurePlayer(env, u);
  const out = await fn(env, u, body);
  if (act === 'me') return out;
  return { ...out, state: await fullState(env, u.id) };
}

// ---------- Telegram-Bot ----------
const tg = (env, method, body) => fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
}).then(r => r.json()).catch(e => ({ ok: false, description: String(e) }));

async function botName(env) {
  const m = await first(env, "SELECT v FROM meta WHERE k='bot'");
  if (m) return m.v;
  const r = await tg(env, 'getMe', {});
  if (r.ok) { await exec(env, "INSERT OR REPLACE INTO meta(k,v) VALUES('bot',?)", r.result.username); return r.result.username; }
  return null;
}
const playKb = (url, extra = []) => ({ inline_keyboard: [[{ text: '🐱 Cat World spielen', web_app: { url } }], ...extra] });
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

async function handleUpdate(env, upd, origin) {
  await ensure(env);
  const url = env.APP_URL || origin;
  if (upd.my_chat_member) {
    const st = upd.my_chat_member.new_chat_member?.status;
    if (upd.my_chat_member.chat.type === 'private' && (st === 'kicked' || st === 'left'))
      await exec(env, 'UPDATE players SET notif=0 WHERE id=?', upd.my_chat_member.from.id);
    return;
  }
  const m = upd.message;
  if (!m || !m.text || !m.from) return;
  const chat = m.chat.id;
  const text = m.text.trim();
  const cmd = text.split(/[\s@]/)[0].toLowerCase();
  const arg = text.split(/\s+/)[1] || '';
  const bot = await botName(env);
  if (cmd === '/start') {
    const ref = /^ref_(\d+)$/.exec(arg) ? Number(arg.slice(4)) : null;
    const p = await ensurePlayer(env, m.from, ref);
    const share = bot ? `https://t.me/share/url?url=${encodeURIComponent(`https://t.me/${bot}?start=ref_${m.from.id}`)}&text=${encodeURIComponent('Komm in meine Cat World! 🐱 Wir bekommen beide einen Bonus.')}` : null;
    const welcome = p._new
      ? `🐱 <b>Willkommen in Cat World, ${esc(m.from.first_name || 'Katzenfreund')}!</b>\n\nSammle über <b>48 Katzen</b>, öffne Truhen, schicke deine Fellnasen auf Expeditionen und baue das schönste Katzenzimmer.\n\n🎁 Dein Startpaket wartet schon: Coins, Schlüssel und deine erste Katze „Schneeflöckchen“.${ref ? '\n🤝 Einladungs-Bonus: +1 Saphir-Schlüssel und 300 Coins extra!' : ''}`
      : `😺 <b>Schön, dass du wieder da bist, ${esc(m.from.first_name || '')}!</b>\nDeine Katzen haben fleißig Coins gesammelt.`;
    await tg(env, 'sendMessage', { chat_id: chat, text: welcome, parse_mode: 'HTML', reply_markup: playKb(url, share ? [[{ text: '🤝 Freunde einladen', url: share }]] : []) });
  } else if (cmd === '/play' || cmd === '/spielen') {
    await ensurePlayer(env, m.from);
    await tg(env, 'sendMessage', { chat_id: chat, text: 'Los geht’s! 🐾', reply_markup: playKb(url) });
  } else if (cmd === '/profil' || cmd === '/profile') {
    const p = await ensurePlayer(env, m.from);
    const n = (await first(env, 'SELECT COUNT(*) n FROM cats WHERE pid=?', p.id)).n;
    const rank = (await first(env, 'SELECT COUNT(*)+1 r FROM players WHERE power>?', p.power)).r;
    await tg(env, 'sendMessage', {
      chat_id: chat, parse_mode: 'HTML', reply_markup: playKb(url),
      text: `👤 <b>${esc(p.name)}</b> · Level ${levelOf(p.xp)}\n\n🐱 Katzen: <b>${n}/${CATS.length}</b>\n🪙 Coins: <b>${p.coins}</b>   ✨ Splitter: <b>${p.shards}</b>\n🔥 Login-Serie: <b>${p.streak}</b> Tage\n🏆 Rang: <b>#${rank}</b> (Stärke ${p.power})`,
    });
  } else if (cmd === '/top') {
    const list = await rows(env, 'SELECT name,power FROM players ORDER BY power DESC LIMIT 10');
    const medals = ['🥇', '🥈', '🥉'];
    await tg(env, 'sendMessage', { chat_id: chat, parse_mode: 'HTML', reply_markup: playKb(url), text: '🏆 <b>Top 10 Sammler</b>\n\n' + list.map((r, i) => `${medals[i] || `${i + 1}.`} ${esc(r.name)} – ${r.power}`).join('\n') });
  } else if (cmd === '/hilfe' || cmd === '/help') {
    await tg(env, 'sendMessage', { chat_id: chat, parse_mode: 'HTML', reply_markup: playKb(url), text: '🐾 <b>So funktioniert Cat World</b>\n\n• Katzen im <b>Team</b> verdienen Coins – auch wenn du schläfst (max. 8 Std.).\n• Füttere und spiele mit ihnen, sonst sinkt die Laune und damit der Verdienst.\n• Öffne <b>Truhen</b> für neue Katzen; Doppelte geben ✨ Splitter zum Verbessern.\n• Schicke Katzen auf <b>Expeditionen</b>, löse Tagesaufgaben und drehe täglich das Glücksrad.\n\n/play · /profil · /top' });
  } else {
    await tg(env, 'sendMessage', { chat_id: chat, text: 'Tippe auf den Knopf, um zu spielen 🐱', reply_markup: playKb(url) });
  }
}

async function setup(env, origin) {
  await ensure(env);
  const secret = (await sha(env.BOT_TOKEN)).slice(0, 48);
  const url = env.APP_URL || origin;
  const out = {};
  out.me = await tg(env, 'getMe', {});
  if (out.me.ok) await exec(env, "INSERT OR REPLACE INTO meta(k,v) VALUES('bot',?)", out.me.result.username);
  out.webhook = await tg(env, 'setWebhook', { url: origin + '/tg', secret_token: secret, allowed_updates: ['message', 'my_chat_member'], max_connections: 40 });
  out.commands = await tg(env, 'setMyCommands', { commands: [
    { command: 'play', description: '🐱 Cat World spielen' }, { command: 'profil', description: '👤 Mein Profil' },
    { command: 'top', description: '🏆 Bestenliste' }, { command: 'hilfe', description: '❓ Spielanleitung' },
  ] });
  out.menu = await tg(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: '🐱 Spielen', web_app: { url } } });
  out.desc = await tg(env, 'setMyDescription', { description: 'Sammle 48 süße Katzen, öffne Truhen, schicke sie auf Expeditionen und baue dein Katzenzimmer! 🐱' });
  out.short = await tg(env, 'setMyShortDescription', { short_description: 'Katzen sammeln, Truhen öffnen, Abenteuer erleben 🐾' });
  out.ok = !!(out.me.ok && out.webhook.ok && out.menu.ok);
  return out;
}

async function notifyIdle(env) {
  if (!env.BOT_TOKEN) return 0;
  await ensure(env);
  const now = Date.now();
  const list = await rows(env,
    `SELECT id,name FROM players WHERE notif=1 AND seen<? AND last_notif<? ORDER BY seen DESC LIMIT 40`,
    now - 20 * 3600000, now - 3 * 86400000);
  let sent = 0;
  for (const p of list) {
    const r = await tg(env, 'sendMessage', {
      chat_id: p.id, parse_mode: 'HTML', reply_markup: playKb(env.APP_URL || ''),
      text: `🐾 <b>${esc(p.name)}</b>, deine Katzen vermissen dich!\nDie Einnahmen warten, und das Tagesgeschenk wartet auch. 🎁`,
    });
    await exec(env, 'UPDATE players SET last_notif=?, notif=? WHERE id=?', now, r.ok ? 1 : (r.error_code === 403 ? 0 : 1), p.id);
    if (r.ok) sent++;
  }
  return sent;
}

// ---------- Einstieg ----------
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = env.APP_URL || url.origin;
    try {
      if (url.pathname.startsWith('/api/')) return J(await api(req, env, url));
      if (url.pathname === '/tg' && req.method === 'POST') {
        if (!env.BOT_TOKEN) return J({ ok: false }, 503);
        const secret = (await sha(env.BOT_TOKEN)).slice(0, 48);
        if (req.headers.get('x-telegram-bot-api-secret-token') !== secret) return J({ ok: false }, 403);
        const upd = await req.json();
        try { await handleUpdate(env, upd, origin); } catch (e) { console.error('update', e); }
        return J({ ok: true });
      }
      if (url.pathname === '/setup') {
        if (!env.BOT_TOKEN) return new Response('BOT_TOKEN fehlt. Setze das Secret BOT_TOKEN im Cloudflare-Dashboard (Workers → catworld → Einstellungen → Variablen und Secrets) und öffne diese Seite erneut.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
        return J(await setup(env, origin));
      }
      if (url.pathname === '/health') {
        await ensure(env);
        const players = (await first(env, 'SELECT COUNT(*) n FROM players')).n;
        const out = { ok: true, db: true, players, botToken: !!env.BOT_TOKEN, cats: CATS.length };
        if (env.BOT_TOKEN) { const w = await tg(env, 'getWebhookInfo', {}); out.webhook = w.result ? { url: w.result.url, pending: w.result.pending_update_count, lastError: w.result.last_error_message || null } : w; }
        return J(out);
      }
      if (url.pathname === '/' || url.pathname === '/index.html')
        return new Response(HTML, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' } });
      return new Response('Not found', { status: 404 });
    } catch (e) {
      if (e instanceof Err) return J({ err: e.message }, e.status);
      console.error(e);
      return J({ err: 'Serverfehler – bitte gleich nochmal versuchen.' }, 500);
    }
  },
  async scheduled(_ev, env, ctx) { ctx.waitUntil(notifyIdle(env)); },
};
