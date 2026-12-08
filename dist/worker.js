// src/shared.js
var RARITIES = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];
var RAR = {
  common: { name: "Gewöhnlich", color: "#9AA8BC", up: 4 },
  uncommon: { name: "Ungewöhnlich", color: "#34D399", up: 8 },
  rare: { name: "Selten", color: "#60A5FA", up: 16 },
  epic: { name: "Episch", color: "#A78BFA", up: 35 },
  legendary: { name: "Legendär", color: "#FBBF24", up: 80 },
  mythic: { name: "Mythisch", color: "#F472B6", up: 200 }
};
var TIER_PTS = [1, 3, 8, 20, 60, 200];
var GENE_W = [100, 38, 14, 4.5, 1.4, 0.35];
var TIER_MIN = [0, 18, 45, 110, 260, 520];
var COMBO = [[5, 3], [4, 2], [3, 1.5], [2, 1.2]];
var G = (name, tier, v = {}) => ({ name, tier, ...v });
var GENES = {
  f: { label: "Fell", list: [
    G("Schneeweiß", 0, { c: "#F4F7FB" }),
    G("Rußschwarz", 0, { c: "#3A4157" }),
    G("Karamell", 0, { c: "#F2A33A" }),
    G("Aschgrau", 0, { c: "#A3AFC2" }),
    G("Keksbraun", 0, { c: "#D9A66B" }),
    G("Nebelgrau", 0, { c: "#7C8AA5" }),
    G("Ingwer", 1, { c: "#F68B3C" }),
    G("Pfirsich", 1, { c: "#FFC4A3" }),
    G("Minze", 1, { c: "#A7F0D2" }),
    G("Rosé", 1, { c: "#FFD6E8" }),
    G("Butter", 1, { c: "#FFE066" }),
    G("Waldgrün", 1, { c: "#7CC38F" }),
    G("Zuckerwatte", 2, { c: "#FFB3E6" }),
    G("Saphir", 2, { c: "#4C7DF0" }),
    G("Rubin", 2, { c: "#E5484D" }),
    G("Mitternacht", 2, { c: "#1F2437" }),
    G("Lavendel", 2, { c: "#C9BBFF" }),
    G("Türkis", 2, { c: "#3EC9D6" }),
    G("Gold", 3, { c: "#F5B93A" }),
    G("Smaragd", 3, { c: "#34C98B" }),
    G("Vulkan", 3, { c: "#F25A2A" }),
    G("Eiskristall", 3, { c: "#BFE9FF" }),
    G("Galaxie", 4, { c: "#3B2A8F" }),
    G("Mondsilber", 4, { c: "#DDE6FF" }),
    G("Nebula", 4, { c: "#4A2FBF" }),
    G("Kosmos", 5, { c: "#2A0F6B" }),
    G("Phönixglut", 5, { c: "#FF4D1A" })
  ] },
  p: { label: "Muster", list: [
    G("Einfarbig", 0, { k: "solid" }),
    G("Tigerstreifen", 0, { k: "stripes" }),
    G("Tupfen", 1, { k: "spots" }),
    G("Frack", 1, { k: "tuxedo" }),
    G("Glückskatze", 2, { k: "calico" }),
    G("Siam-Maske", 2, { k: "siamese" }),
    G("Panda", 3, { k: "panda" }),
    G("Sternenstaub", 3, { k: "stars" }),
    G("Cyber", 4, { k: "robot" }),
    G("Kosmisch", 4, { k: "cosmic" }),
    G("Regenbogen", 5, { k: "rainbow" })
  ] },
  m: { label: "Musterfarbe", list: [
    G("–", 0, { c: null, z: 1 }),
    G("Braun", 0, { c: "#B5651D" }),
    G("Grau", 0, { c: "#6B7891" }),
    G("Schwarz", 0, { c: "#2B3248" }),
    G("Creme", 0, { c: "#FFE3B0" }),
    G("Orange", 1, { c: "#F2873A" }),
    G("Moos", 1, { c: "#3E8E5A" }),
    G("Rosa", 1, { c: "#FF8DB8" }),
    G("Honig", 1, { c: "#E0A800" }),
    G("Blau", 2, { c: "#4C7DF0" }),
    G("Violett", 2, { c: "#8B5CF6" }),
    G("Rot", 2, { c: "#D62828" }),
    G("Türkis", 2, { c: "#0EA5A5" }),
    G("Gold", 3, { c: "#FFD23F" }),
    G("Silber", 3, { c: "#E4EAF5" }),
    G("Perlmutt", 4, { c: "#FFFFFF" }),
    G("Neonpink", 5, { c: "#FF2EC4" })
  ] },
  e: { label: "Augen", list: [
    G("Blau", 0, { c: "#5BA7F7" }),
    G("Grün", 0, { c: "#4CAF50" }),
    G("Bernstein", 0, { c: "#FBBF24" }),
    G("Braun", 0, { c: "#8B5A2B" }),
    G("Himmel", 1, { c: "#38BDF8" }),
    G("Smaragd", 1, { c: "#22C55E" }),
    G("Honig", 1, { c: "#F59E0B" }),
    G("Rosa", 1, { c: "#E0527A" }),
    G("Violett", 2, { c: "#8B5CF6" }),
    G("Rubinrot", 2, { c: "#EF4444" }),
    G("Türkis", 2, { c: "#22D3EE" }),
    G("Zitrone", 2, { c: "#FDE047" }),
    G("Limette", 2, { c: "#A3E635" }),
    G("Heterochromie Himmel/Gold", 3, { c: "#38BDF8", c2: "#F59E0B" }),
    G("Heterochromie Feuer/Eis", 3, { c: "#EF4444", c2: "#38BDF8" }),
    G("Magenta", 3, { c: "#E11D74" }),
    G("Sternenblick", 4, { c: "#FF8AD8" }),
    G("Goldblick", 4, { c: "#FFD700" }),
    G("Weißfeuer", 5, { c: "#FFFFFF" }),
    G("Sonne & Mond", 5, { c: "#FFD700", c2: "#6366F1" })
  ] },
  a: { label: "Accessoire", list: [
    G("Keins", 0, { k: "none", z: 1 }),
    G("Schleife", 1, { k: "bow" }),
    G("Blüte", 1, { k: "flower" }),
    G("Schal", 1, { k: "scarf" }),
    G("Brille", 1, { k: "glasses" }),
    G("Kopfhörer", 2, { k: "headphones" }),
    G("Piratenhut", 2, { k: "pirate" }),
    G("Ninja-Band", 2, { k: "ninja" }),
    G("Zauberhut", 3, { k: "wizard" }),
    G("Astro-Helm", 3, { k: "astro" }),
    G("Ritterhelm", 3, { k: "knight" }),
    G("Drachenhörner", 3, { k: "horns" }),
    G("Heiligenschein", 4, { k: "halo" }),
    G("Krone", 4, { k: "crown" })
  ] },
  u: { label: "Aura", list: [
    G("Keine", 0, { au: 0, z: 1 }),
    G("Schimmer", 1, { au: 1 }),
    G("Funkeln", 2, { au: 2 }),
    G("Sternenregen", 3, { au: 3 }),
    G("Himmelsring", 4, { au: 4 })
  ] },
  c: { label: "Wangen", list: [
    G("Rosa", 0, { c: "#FF8FB1" }),
    G("Pfirsich", 0, { c: "#FFB38A" }),
    G("Natur", 0, { c: "#E9A0A0" }),
    G("Zartlila", 1, { c: "#C9A3FF" }),
    G("Minze", 1, { c: "#7ADFC0" }),
    G("Himmel", 2, { c: "#7CC8FF" }),
    G("Gold", 2, { c: "#FFD23F" }),
    G("Neon", 3, { c: "#FF2EC4" }),
    G("Sternenglanz", 4, { c: "#FFFFFF" })
  ] }
};
var SLOTS = ["f", "p", "m", "e", "a", "u", "c"];
var gkeyOf = (g) => SLOTS.map((s) => g[s]).join(".");
var geneTier = (s, i) => (GENES[s].list[i] || GENES[s].list[0]).tier;
var genePts = (s, i) => {
  const e = GENES[s].list[i] || GENES[s].list[0];
  return e.z ? 0 : TIER_PTS[e.tier];
};
function comboMult(g) {
  const n = SLOTS.filter((s) => geneTier(s, g[s]) >= 3).length;
  for (const [need, m] of COMBO)
    if (n >= need)
      return m;
  return 1;
}
var scoreOf = (g) => Math.round(SLOTS.reduce((t, s) => t + genePts(s, g[s]), 0) * comboMult(g));
var tierOfScore = (sc) => {
  let t = 0;
  TIER_MIN.forEach((m, i) => {
    if (sc >= m)
      t = i;
  });
  return t;
};
function rollGenes(luck = 1, rng = Math.random) {
  const g = {};
  for (const s of SLOTS) {
    const list = GENES[s].list;
    const w = list.map((e) => e.z ? GENE_W[0] * 1.2 : GENE_W[e.tier] * Math.pow(luck, e.tier));
    let r = rng() * w.reduce((a, b) => a + b, 0), i = 0;
    for (;i < w.length - 1; i++) {
      r -= w[i];
      if (r < 0)
        break;
    }
    g[s] = i;
  }
  if (GENES.p.list[g.p].k === "solid")
    g.m = 0;
  else if (g.m === 0)
    g.m = 1 + Math.floor(rng() * 4);
  return g;
}
var NAMES = ["Mochi", "Luna", "Nala", "Simba", "Kiwi", "Momo", "Pixel", "Toffee", "Zimt", "Milo", "Coco", "Leo", "Maja", "Oskar", "Lilo", "Fritz", "Mimi", "Emil", "Bella", "Tiger", "Paula", "Willi", "Findus", "Minka", "Smilla", "Ben", "Lotte", "Rocky", "Nuss", "Funke", "Sterni", "Wuschel", "Cleo", "Ruby", "Mango", "Pünktchen", "Schnurri", "Flocke", "Kasimir", "Sunny", "Jolly", "Bonbon", "Henri", "Tilda", "Pepper", "Muffin", "Karamell", "Blitz", "Nebel", "Aurora", "Orion", "Vega", "Cosmo", "Nova", "Atlas", "Iris", "Echo", "Jazz", "Ziggy", "Ping", "Pong", "Gizmo", "Zorro"];
var catName = (id) => NAMES[(id * 7919 + 13) % NAMES.length];
var CHESTS = {
  wooden: { id: "wooden", name: "Holztruhe", key: "kw", price: 250, color: "#C27B3A", luck: 1 },
  blue: { id: "blue", name: "Saphirtruhe", key: "kb", price: 900, color: "#3B82F6", luck: 1.5 },
  epic: { id: "epic", name: "Arkane Truhe", key: "ke", price: 3500, color: "#8B5CF6", luck: 2 },
  legendary: { id: "legendary", name: "Legendäre Truhe", key: "kl", price: 12000, color: "#F59E0B", luck: 2.8 }
};
var KEY_SHARDS = { kw: 20, kb: 60, ke: 200, kl: 700 };
var PITY_EPIC = 10;
var PITY_LEG = 30;
var FEED_COST = 15;
var PLAY_COOLDOWN_MS = 15 * 60 * 1000;
var MAX_LVL = 10;
var INCOME_CAP_H = 8;
var DECAY = { food: 4, fun: 3 };
var EXPEDITIONS = [
  { h: 1, name: "Spaziergang", icon: "\uD83C\uDF33" },
  { h: 4, name: "Streifzug", icon: "\uD83C\uDFDE️" },
  { h: 8, name: "Große Expedition", icon: "\uD83C\uDFD4️" }
];
var QUESTS = [
  { k: "feed", t: "Füttere deine Katzen", n: 3, coins: 150, icon: "\uD83D\uDC1F" },
  { k: "play", t: "Spiele mit deinen Katzen", n: 3, coins: 150, icon: "\uD83E\uDDF6" },
  { k: "collect", t: "Sammle Einnahmen ein", n: 2, coins: 200, icon: "\uD83D\uDCB0" },
  { k: "chest", t: "Öffne eine Truhe", n: 1, coins: 250, icon: "\uD83C\uDF81" },
  { k: "mg", t: "Spiele ein Minispiel", n: 2, coins: 200, icon: "\uD83C\uDFAE" },
  { k: "exp", t: "Schicke eine Katze los", n: 1, coins: 200, icon: "\uD83E\uDDED" },
  { k: "upgrade", t: "Verbessere eine Katze", n: 1, coins: 300, icon: "⬆️" }
];
var DAILY = [
  { coins: 200 },
  { coins: 300 },
  { coins: 400, kw: 1 },
  { coins: 500 },
  { coins: 700, kb: 1 },
  { coins: 900 },
  { coins: 1500, ke: 1, shards: 30 }
];
var WHEEL = [
  { w: 30, coins: 100, l: "100 \uD83E\uDE99" },
  { w: 25, coins: 300, l: "300 \uD83E\uDE99" },
  { w: 8, coins: 1000, l: "1000 \uD83E\uDE99" },
  { w: 15, shards: 10, l: "10 ✨" },
  { w: 5, shards: 40, l: "40 ✨" },
  { w: 10, kw: 1, l: "\uD83D\uDDDD️ Holz" },
  { w: 5, kb: 1, l: "\uD83D\uDDDD️ Blau" },
  { w: 2, ke: 1, l: "\uD83D\uDDDD️ Episch" }
];
var levelOf = (xp) => Math.min(30, 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 50)));
var teamSlots = (lvl) => Math.min(6, 3 + Math.floor((lvl - 1) / 4));
var expSlots = (lvl) => 1 + (lvl >= 6 ? 1 : 0) + (lvl >= 12 ? 1 : 0);
var lvlMult = (l) => 1 + 0.2 * (l - 1);
var catRate = (score, lvl) => Math.round((score * 1.2 + 6) * lvlMult(lvl));
var upgradeCost = (tier, lvl) => Math.ceil(RAR[RARITIES[tier]].up * Math.pow(lvl, 1.3));
var recycleValue = (score) => Math.round(score * 0.35) + 2;
var decayed = (v, t, now, rate) => Math.max(0, Math.min(100, v - (now - t) / 3600000 * rate));
var moodOf = (food, fun) => Math.round((food + fun) / 2);
var dayKey = (ms) => new Date(ms + 3600000).toISOString().slice(0, 10);
var catPower = (score, lvl) => Math.round(score * (1 + 0.1 * (lvl - 1)));
var power = (cats) => cats.reduce((s, c) => s + catPower(c.score, c.lvl), 0);
var MARKET_FEE = 0.05;
var ADMIN_ID = 8979248747;
function accrue(team, t0, t1) {
  if (t1 <= t0)
    return 0;
  const N = 12, dt = (t1 - t0) / N;
  let sum = 0;
  for (const c of team) {
    const r = catRate(c.score, c.lvl);
    for (let i = 0;i < N; i++) {
      const tau = Math.max(t0 + dt * (i + 0.5), c.t);
      const mood = moodOf(decayed(c.food, c.t, tau, DECAY.food), decayed(c.fun, c.t, tau, DECAY.fun));
      sum += r * (dt / 3600000) * (0.5 + 0.5 * mood / 100);
    }
  }
  return sum;
}

// src/worker.js
import { HTML } from "./_html.js";
var SCHEMA_VERSION = "2";
var SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players(
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, username TEXT, created INTEGER, seen INTEGER,
    coins INTEGER NOT NULL DEFAULT 500, shards INTEGER NOT NULL DEFAULT 20,
    kw INTEGER NOT NULL DEFAULT 2, kb INTEGER NOT NULL DEFAULT 1, ke INTEGER NOT NULL DEFAULT 0, kl INTEGER NOT NULL DEFAULT 0,
    xp INTEGER NOT NULL DEFAULT 0, streak INTEGER NOT NULL DEFAULT 0, last_daily TEXT DEFAULT '', wheel_day TEXT DEFAULT '',
    income_t INTEGER, pity_e INTEGER NOT NULL DEFAULT 0, pity_l INTEGER NOT NULL DEFAULT 0, power INTEGER NOT NULL DEFAULT 0,
    ref INTEGER, notif INTEGER NOT NULL DEFAULT 1, last_notif INTEGER NOT NULL DEFAULT 0,
    stats TEXT NOT NULL DEFAULT '{}', quests TEXT NOT NULL DEFAULT '{}', mg TEXT NOT NULL DEFAULT '{}',
    bank INTEGER NOT NULL DEFAULT 0, blocked INTEGER NOT NULL DEFAULT 0, started INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS cats(
    id INTEGER PRIMARY KEY AUTOINCREMENT, gkey TEXT NOT NULL UNIQUE,
    gf INTEGER NOT NULL, gp INTEGER NOT NULL, gm INTEGER NOT NULL, ge INTEGER NOT NULL, ga INTEGER NOT NULL, gu INTEGER NOT NULL, gc INTEGER NOT NULL,
    score INTEGER NOT NULL, tier INTEGER NOT NULL, owner INTEGER NOT NULL, orig INTEGER NOT NULL, born INTEGER NOT NULL,
    lvl INTEGER NOT NULL DEFAULT 1, food REAL NOT NULL DEFAULT 70, fun REAL NOT NULL DEFAULT 70, t INTEGER NOT NULL,
    pt INTEGER NOT NULL DEFAULT 0, team INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS idx_cats_owner ON cats(owner)`,
  `CREATE INDEX IF NOT EXISTS idx_cats_score ON cats(score)`,
  `CREATE TABLE IF NOT EXISTS exped(pid INTEGER NOT NULL, slot INTEGER NOT NULL, cat INTEGER NOT NULL, start INTEGER NOT NULL, hours INTEGER NOT NULL, PRIMARY KEY(pid,slot))`,
  `CREATE TABLE IF NOT EXISTS market(cat INTEGER PRIMARY KEY, seller INTEGER NOT NULL, price INTEGER NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS trades(id INTEGER PRIMARY KEY AUTOINCREMENT, from_id INTEGER NOT NULL, to_id INTEGER NOT NULL, give INTEGER NOT NULL, want INTEGER, coins INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'open', created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS bc(id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, created INTEGER NOT NULL, total INTEGER NOT NULL, cursor INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0, done INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS idx_power ON players(power DESC)`
];
var ready = false;
async function ensure(env) {
  if (ready)
    return;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT)").run();
  const v = await env.DB.prepare("SELECT v FROM meta WHERE k='schema'").first();
  if (!v || v.v !== SCHEMA_VERSION) {
    await env.DB.batch(["DROP TABLE IF EXISTS cats", "DROP TABLE IF EXISTS exped"].map((s) => env.DB.prepare(s)));
    for (const col of ["bank INTEGER NOT NULL DEFAULT 0", "blocked INTEGER NOT NULL DEFAULT 0", "started INTEGER NOT NULL DEFAULT 0"]) {
      try {
        await env.DB.prepare("ALTER TABLE players ADD COLUMN " + col).run();
      } catch {}
    }
  }
  await env.DB.batch(SCHEMA.map((s) => env.DB.prepare(s)));
  if (!v || v.v !== SCHEMA_VERSION)
    await env.DB.prepare("INSERT OR REPLACE INTO meta(k,v) VALUES('schema',?)").bind(SCHEMA_VERSION).run();
  ready = true;
}
var CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type,x-init,x-dev", "access-control-allow-methods": "GET,POST,OPTIONS" };
var J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...CORS } });

class Err extends Error {
  constructor(m, s = 400) {
    super(m);
    this.status = s;
  }
}
var rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
var enc = (s) => new TextEncoder().encode(s);
var hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc(msg)));
}
var sha = async (s) => hex(await crypto.subtle.digest("SHA-256", enc(s)));
var prep = (env, sql, ...b) => env.DB.prepare(sql).bind(...b);
var first = (env, sql, ...b) => prep(env, sql, ...b).first();
var rows = async (env, sql, ...b) => (await prep(env, sql, ...b).all()).results || [];
var exec = async (env, sql, ...b) => (await prep(env, sql, ...b).run()).meta.changes;
var jp = (s, d = {}) => {
  try {
    return JSON.parse(s) || d;
  } catch {
    return d;
  }
};
var adminId = (env) => Number(env.ADMIN_ID || ADMIN_ID);
var clean = (s, n) => String(s || "").replace(/[<>&"]/g, "").trim().slice(0, n);
async function verifyInit(initData, token) {
  const sp = new URLSearchParams(initData);
  const hash = sp.get("hash");
  if (!hash)
    return null;
  sp.delete("hash");
  const str = [...sp.entries()].map(([k, v]) => `${k}=${v}`).sort().join(`
`);
  const secret = await hmac(enc("WebAppData"), token);
  const sig = hex(await hmac(secret, str));
  if (sig.length !== hash.length)
    return null;
  let d = 0;
  for (let i = 0;i < sig.length; i++)
    d |= sig.charCodeAt(i) ^ hash.charCodeAt(i);
  if (d !== 0)
    return null;
  if (Date.now() / 1000 - Number(sp.get("auth_date") || 0) > 3 * 86400)
    return null;
  try {
    return JSON.parse(sp.get("user"));
  } catch {
    return null;
  }
}
async function authUser(req, env) {
  let u;
  if (env.DEV === "1" && req.headers.get("x-dev"))
    u = { id: Number(req.headers.get("x-dev")), first_name: "Tester" };
  else {
    if (!env.BOT_TOKEN)
      throw new Err("setup", 503);
    u = await verifyInit(req.headers.get("x-init") || "", env.BOT_TOKEN);
    if (!u || !u.id)
      throw new Err("Bitte öffne das Spiel über den Telegram-Bot.", 401);
  }
  const b = await first(env, "SELECT blocked FROM players WHERE id=?", u.id);
  if (b && b.blocked && u.id !== adminId(env))
    throw new Err("Dein Konto wurde gesperrt. Bei Fragen wende dich an den Support.", 403);
  return u;
}
async function mintCat(env, pid, { luck = 1, minTier = 0, maxTier = 5, team = 0, now = Date.now() } = {}) {
  for (let i = 0;i < 400; i++) {
    const g = rollGenes(minTier > 0 ? luck * (1 + i / 50) : luck, rnd);
    const score = scoreOf(g), tier = tierOfScore(score);
    if (tier < minTier || tier > maxTier)
      continue;
    try {
      const r = await prep(env, `INSERT INTO cats(gkey,gf,gp,gm,ge,ga,gu,gc,score,tier,owner,orig,born,t,team) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, gkeyOf(g), g.f, g.p, g.m, g.e, g.a, g.u, g.c, score, tier, pid, pid, now, now, team).run();
      return { id: r.meta.last_row_id, g: gkeyOf(g), s: score, ti: tier };
    } catch (e) {
      if (!/UNIQUE/i.test(String(e.message || e)))
        throw e;
    }
  }
  throw new Err("Gerade konnte keine Katze erzeugt werden – bitte nochmal versuchen.", 500);
}
async function ensurePlayer(env, u, ref = null) {
  const now = Date.now();
  let p = await first(env, "SELECT * FROM players WHERE id=?", u.id);
  const name = clean(u.first_name || u.username || "Katzenfreund", 20) || "Katzenfreund";
  if (!p) {
    let refOk = null;
    if (ref && ref !== u.id && await first(env, "SELECT id FROM players WHERE id=?", ref))
      refOk = ref;
    await env.DB.batch([
      prep(env, `INSERT OR IGNORE INTO players(id,name,username,created,seen,income_t,ref,kb,coins) VALUES(?,?,?,?,?,?,?,?,?)`, u.id, name, u.username || null, now, now, now, refOk, refOk ? 2 : 1, refOk ? 800 : 500),
      ...refOk ? [prep(env, "UPDATE players SET kb=kb+1, coins=coins+300 WHERE id=?", refOk)] : []
    ]);
    p = await first(env, "SELECT * FROM players WHERE id=?", u.id);
    p._new = true;
  } else {
    await exec(env, "UPDATE players SET seen=?, username=COALESCE(?,username) WHERE id=?", now, u.username || null, u.id);
  }
  if (!p.started && await exec(env, "UPDATE players SET started=1 WHERE id=? AND started=0", u.id)) {
    await mintCat(env, u.id, { luck: 0.5, maxTier: 1, team: 1, now });
    await refreshPower(env, u.id);
  }
  return p;
}
var pickQuests = (day) => {
  let h = 0;
  for (const c of day)
    h = h * 31 + c.charCodeAt(0) >>> 0;
  const a = [...QUESTS];
  const out = [];
  while (out.length < 4) {
    h = h * 1103515245 + 12345 >>> 0;
    out.push(a.splice(h % a.length, 1)[0]);
  }
  return out;
};
var questState = (p, now) => {
  const d = dayKey(now);
  let q = jp(p.quests);
  if (q.d !== d)
    q = { d, p: {}, c: {} };
  return q;
};
async function bump(env, pid, key, n = 1) {
  const p = await first(env, "SELECT quests FROM players WHERE id=?", pid);
  const now = Date.now();
  const q = questState(p, now);
  q.p[key] = (q.p[key] || 0) + n;
  await exec(env, "UPDATE players SET quests=? WHERE id=?", JSON.stringify(q), pid);
}
var addXp = (env, pid, n) => exec(env, "UPDATE players SET xp=xp+? WHERE id=?", n, pid);
var bumpStat = async (env, pid, key, n = 1, max = false) => {
  const p = await first(env, "SELECT stats FROM players WHERE id=?", pid);
  const s = jp(p.stats);
  s[key] = max ? Math.max(s[key] || 0, n) : (s[key] || 0) + n;
  await exec(env, "UPDATE players SET stats=? WHERE id=?", JSON.stringify(s), pid);
};
async function refreshPower(env, pid) {
  const cats = await rows(env, "SELECT score,lvl FROM cats WHERE owner=?", pid);
  await exec(env, "UPDATE players SET power=? WHERE id=?", power(cats), pid);
}
var give = (env, pid, r) => exec(env, "UPDATE players SET coins=coins+?, shards=shards+?, kw=kw+?, kb=kb+?, ke=ke+?, kl=kl+? WHERE id=?", r.coins || 0, r.shards || 0, r.kw || 0, r.kb || 0, r.ke || 0, r.kl || 0, pid);
var catTeamView = (c) => ({ score: c.score, lvl: c.lvl, food: c.food, fun: c.fun, t: c.t });
function pendingOf(p, cats, now) {
  const team = cats.filter((c) => c.team).map(catTeamView);
  const t1 = Math.min(now, p.income_t + INCOME_CAP_H * 3600000);
  const live = Math.floor(accrue(team, p.income_t, t1));
  let rate = 0, eff = 0;
  for (const c of team) {
    rate += catRate(c.score, c.lvl);
    eff += catRate(c.score, c.lvl) * (0.5 + 0.5 * moodOf(decayed(c.food, c.t, now, DECAY.food), decayed(c.fun, c.t, now, DECAY.fun)) / 100);
  }
  const left = Math.max(0, INCOME_CAP_H - (now - p.income_t) / 3600000);
  return { rate, eff: Math.round(eff), pending: p.bank + live, live, left };
}
async function settle(env, pid, now = Date.now()) {
  const p = await first(env, "SELECT * FROM players WHERE id=?", pid);
  const cats = await rows(env, "SELECT * FROM cats WHERE owner=? AND team=1", pid);
  const { live } = pendingOf(p, cats, now);
  await exec(env, "UPDATE players SET bank=bank+?, income_t=? WHERE id=?", live, now, pid);
}
async function fullState(env, pid) {
  const now = Date.now();
  const p = await first(env, "SELECT * FROM players WHERE id=?", pid);
  const cats = await rows(env, "SELECT c.*, m.price AS price FROM cats c LEFT JOIN market m ON m.cat=c.id WHERE c.owner=? ORDER BY c.score DESC, c.id", pid);
  const exp = await rows(env, "SELECT slot,cat,start,hours FROM exped WHERE pid=?", pid);
  const q = questState(p, now);
  const level = levelOf(p.xp);
  const inc = pendingOf(p, cats, now);
  const stats = jp(p.stats);
  const mg = jp(p.mg);
  const day = dayKey(now);
  const inbox = (await first(env, "SELECT COUNT(*) n FROM trades WHERE to_id=? AND status='open'", pid)).n;
  return {
    now,
    p: {
      id: p.id,
      name: p.name,
      coins: p.coins,
      shards: p.shards,
      kw: p.kw,
      kb: p.kb,
      ke: p.ke,
      kl: p.kl,
      xp: p.xp,
      level,
      slots: teamSlots(level),
      expSlots: expSlots(level),
      streak: p.streak,
      dailyReady: p.last_daily !== day,
      nextDay: p.last_daily === day ? p.streak : p.last_daily === dayKey(now - 86400000) ? p.streak % 7 + 1 : 1,
      wheelReady: p.wheel_day !== day,
      pityE: p.pity_e,
      pityL: p.pity_l,
      power: p.power,
      notif: !!p.notif,
      stats,
      mgLeft: Math.max(0, 8 - (mg.day === day ? mg.plays || 0 : 0)),
      created: p.created,
      admin: pid === adminId(env),
      inbox
    },
    cats: cats.map((c) => ({
      cid: c.id,
      g: c.gkey,
      s: c.score,
      ti: c.tier,
      lvl: c.lvl,
      team: !!c.team,
      pt: c.pt,
      price: c.price || 0,
      food: Math.round(decayed(c.food, c.t, now, DECAY.food)),
      fun: Math.round(decayed(c.fun, c.t, now, DECAY.fun))
    })),
    exp: exp.map((e) => ({ slot: e.slot, cid: e.cat, start: e.start, hours: e.hours })),
    quests: pickQuests(q.d).map((x) => ({ k: x.k, p: Math.min(x.n, q.p[x.k] || 0), claimed: !!q.c[x.k] })),
    inc: { rate: inc.rate, eff: inc.eff, pending: inc.pending, since: p.income_t, left: inc.left }
  };
}
var A = {};
A.me = async (env, u) => {
  await ensurePlayer(env, u);
  return fullState(env, u.id);
};
A.collect = async (env, u) => {
  const p = await first(env, "SELECT * FROM players WHERE id=?", u.id);
  const cats = await rows(env, "SELECT * FROM cats WHERE owner=? AND team=1", u.id);
  const now = Date.now();
  const { pending } = pendingOf(p, cats, now);
  if (pending < 1)
    throw new Err("Noch nichts zum Einsammeln.");
  const ch = await exec(env, "UPDATE players SET coins=coins+?, bank=0, income_t=? WHERE id=? AND income_t=? AND bank=?", pending, now, u.id, p.income_t, p.bank);
  if (!ch)
    throw new Err("Bitte nochmal versuchen.");
  await addXp(env, u.id, 5);
  await bump(env, u.id, "collect");
  await bumpStat(env, u.id, "earned", pending);
  return { msg: `+${pending} Coins eingesammelt`, got: pending };
};
async function ownCat(env, pid, cid) {
  const c = await first(env, "SELECT * FROM cats WHERE id=? AND owner=?", Number(cid), pid);
  if (!c)
    throw new Err("Diese Katze gehört dir nicht.");
  return c;
}
async function assertFree(env, c) {
  if (await first(env, "SELECT 1 x FROM exped WHERE cat=?", c.id))
    throw new Err("Diese Katze ist gerade auf Expedition.");
  if (await first(env, "SELECT 1 x FROM market WHERE cat=?", c.id))
    throw new Err("Diese Katze steht auf dem Markt. Nimm sie zuerst vom Markt.");
}
var label = (c) => `${catName(c.id)} #${c.id}`;
A.care = async (env, u, b) => {
  const c = await ownCat(env, u.id, b.cid);
  const now = Date.now();
  const food = decayed(c.food, c.t, now, DECAY.food), fun = decayed(c.fun, c.t, now, DECAY.fun);
  if (b.act === "feed") {
    if (food > 92)
      throw new Err("Satt und zufrieden! \uD83D\uDE38");
    const ch = await exec(env, "UPDATE players SET coins=coins-? WHERE id=? AND coins>=?", FEED_COST, u.id, FEED_COST);
    if (!ch)
      throw new Err("Nicht genug Coins.");
    await settle(env, u.id, now);
    await exec(env, "UPDATE cats SET food=?, fun=?, t=? WHERE id=?", Math.min(100, food + 45), fun, now, c.id);
    await bump(env, u.id, "feed");
    await addXp(env, u.id, 3);
    return { msg: "\uD83D\uDC1F Lecker!" };
  }
  if (b.act === "play") {
    if (now - c.pt < PLAY_COOLDOWN_MS)
      throw new Err(`Die Katze ist noch müde – in ${Math.ceil((PLAY_COOLDOWN_MS - (now - c.pt)) / 60000)} Min. wieder.`);
    await settle(env, u.id, now);
    await exec(env, "UPDATE cats SET food=?, fun=?, t=?, pt=? WHERE id=?", Math.max(0, food - 4), Math.min(100, fun + 45), now, now, c.id);
    await bump(env, u.id, "play");
    await addXp(env, u.id, 3);
    return { msg: "\uD83E\uDDF6 Das hat Spaß gemacht!" };
  }
  throw new Err("Unbekannte Aktion.");
};
A.team = async (env, u, b) => {
  const c = await ownCat(env, u.id, b.cid);
  const p = await first(env, "SELECT xp FROM players WHERE id=?", u.id);
  const cnt = (await first(env, "SELECT COUNT(*) n FROM cats WHERE owner=? AND team=1", u.id)).n;
  const on = b.on ? 1 : 0;
  if (on && !c.team)
    await assertFree(env, c);
  if (on && !c.team && cnt >= teamSlots(levelOf(p.xp)))
    throw new Err("Alle Team-Plätze sind belegt. Du schaltest mit höherem Level weitere frei.");
  await settle(env, u.id);
  await exec(env, "UPDATE cats SET team=? WHERE id=?", on, c.id);
  return { msg: on ? "Im Team!" : "Aus dem Team genommen. Deine verdienten Coins bleiben gespeichert." };
};
A.upgrade = async (env, u, b) => {
  const c = await ownCat(env, u.id, b.cid);
  if (c.lvl >= MAX_LVL)
    throw new Err("Maximales Level erreicht.");
  const cost = upgradeCost(c.tier, c.lvl);
  const ch = await exec(env, "UPDATE players SET shards=shards-? WHERE id=? AND shards>=?", cost, u.id, cost);
  if (!ch)
    throw new Err(`Du brauchst ${cost} Sternensplitter.`);
  await settle(env, u.id);
  await exec(env, "UPDATE cats SET lvl=lvl+1 WHERE id=?", c.id);
  await refreshPower(env, u.id);
  await addXp(env, u.id, 10);
  await bump(env, u.id, "upgrade");
  return { msg: `${label(c)} ist jetzt Level ${c.lvl + 1}!` };
};
A.recycle = async (env, u, b) => {
  const c = await ownCat(env, u.id, b.cid);
  await assertFree(env, c);
  const sh = recycleValue(c.score);
  await settle(env, u.id);
  if (!await exec(env, "UPDATE cats SET owner=0, team=0 WHERE id=? AND owner=?", c.id, u.id))
    throw new Err("Bitte nochmal versuchen.");
  await give(env, u.id, { shards: sh });
  await refreshPower(env, u.id);
  return { msg: `${label(c)} wurde verabschiedet: +${sh} ✨` };
};
A.chest = async (env, u, b) => {
  const ch = CHESTS[b.id];
  if (!ch)
    throw new Err("Unbekannte Truhe.");
  const n = b.n === 5 ? 5 : 1;
  let paid;
  if (b.pay === "key") {
    const k = ch.key;
    if (!await exec(env, `UPDATE players SET ${k}=${k}-? WHERE id=? AND ${k}>=?`, n, u.id, n))
      throw new Err("Nicht genug Schlüssel.");
    paid = { [k]: n };
  } else {
    const price = Math.round(ch.price * n * (n === 5 ? 0.9 : 1));
    if (!await exec(env, "UPDATE players SET coins=coins-? WHERE id=? AND coins>=?", price, u.id, price))
      throw new Err("Nicht genug Coins.");
    paid = { coins: price };
  }
  const res = [];
  try {
    const pl = await first(env, "SELECT pity_e,pity_l FROM players WHERE id=?", u.id);
    let { pity_e: pe, pity_l: plg } = pl;
    const usesE = ch.id !== "wooden", usesL = ch.id === "epic" || ch.id === "legendary";
    for (let i = 0;i < n; i++) {
      let minTier = 0;
      if (usesL && plg + 1 >= PITY_LEG)
        minTier = 4;
      else if (usesE && pe + 1 >= PITY_EPIC)
        minTier = 3;
      const cat = await mintCat(env, u.id, { luck: ch.luck, minTier });
      if (usesE)
        pe = cat.ti >= 3 ? 0 : pe + 1;
      if (usesL)
        plg = cat.ti >= 4 ? 0 : plg + 1;
      res.push({ cid: cat.id, g: cat.g, s: cat.s, ti: cat.ti });
    }
    await exec(env, "UPDATE players SET pity_e=?, pity_l=? WHERE id=?", pe, plg, u.id);
  } catch (e) {
    if (!res.length)
      await give(env, u.id, paid);
    throw e;
  }
  await refreshPower(env, u.id);
  await addXp(env, u.id, 8 * n);
  await bump(env, u.id, "chest", n);
  await bumpStat(env, u.id, "chests", n);
  return { res };
};
A.buykey = async (env, u, b) => {
  if (!KEY_SHARDS[b.k])
    throw new Err("Unbekannter Schlüssel.");
  const cost = KEY_SHARDS[b.k];
  if (!await exec(env, `UPDATE players SET shards=shards-?, ${b.k}=${b.k}+1 WHERE id=? AND shards>=?`, cost, u.id, cost))
    throw new Err(`Du brauchst ${cost} Sternensplitter.`);
  return { msg: "Schlüssel gekauft!" };
};
A.expStart = async (env, u, b) => {
  const c = await ownCat(env, u.id, b.cid);
  const ex = EXPEDITIONS.find((e) => e.h === b.h);
  if (!ex)
    throw new Err("Ungültige Dauer.");
  await assertFree(env, c);
  const p = await first(env, "SELECT xp FROM players WHERE id=?", u.id);
  const cur = await rows(env, "SELECT slot,cat FROM exped WHERE pid=?", u.id);
  const max = expSlots(levelOf(p.xp));
  let slot = -1;
  for (let s = 0;s < max; s++)
    if (!cur.some((e) => e.slot === s)) {
      slot = s;
      break;
    }
  if (slot < 0)
    throw new Err("Alle Expeditions-Plätze sind belegt.");
  await exec(env, "INSERT INTO exped(pid,slot,cat,start,hours) VALUES(?,?,?,?,?)", u.id, slot, c.id, Date.now(), ex.h);
  await bump(env, u.id, "exp");
  await addXp(env, u.id, 5);
  return { msg: `${label(c)} ist auf ${ex.name} gegangen!` };
};
A.expClaim = async (env, u, b) => {
  const e = await first(env, "SELECT * FROM exped WHERE pid=? AND slot=?", u.id, Number(b.slot));
  if (!e)
    throw new Err("Keine Expedition.");
  if (Date.now() < e.start + e.hours * 3600000)
    throw new Err("Noch unterwegs …");
  if (!await exec(env, "DELETE FROM exped WHERE pid=? AND slot=?", u.id, e.slot))
    throw new Err("Bereits abgeholt.");
  const cat = await first(env, "SELECT score,lvl,tier FROM cats WHERE id=?", e.cat) || { score: 5, lvl: 1, tier: 0 };
  const ri = cat.tier;
  const r = { coins: Math.round(catRate(cat.score, cat.lvl) * e.hours * 2.2 * (0.9 + rnd() * 0.2)), shards: Math.round(e.hours * (ri + 1) * 0.8) };
  if (rnd() < Math.min(0.9, 0.06 * e.hours + 0.04 * ri))
    r[ri >= 4 ? "ke" : ri >= 2 ? "kb" : "kw"] = 1;
  await give(env, u.id, r);
  await addXp(env, u.id, 20 + e.hours * 3);
  return { reward: r };
};
A.daily = async (env, u) => {
  const p = await first(env, "SELECT streak,last_daily FROM players WHERE id=?", u.id);
  const now = Date.now(), day = dayKey(now);
  if (p.last_daily === day)
    throw new Err("Heute schon abgeholt.");
  const streak = p.last_daily === dayKey(now - 86400000) ? p.streak % 7 + 1 : 1;
  if (!await exec(env, "UPDATE players SET streak=?, last_daily=? WHERE id=? AND last_daily<>?", streak, day, u.id, day))
    throw new Err("Heute schon abgeholt.");
  const r = DAILY[streak - 1];
  await give(env, u.id, r);
  await addXp(env, u.id, 10);
  return { reward: r, streak };
};
A.wheel = async (env, u) => {
  const day = dayKey(Date.now());
  if (!await exec(env, `UPDATE players SET wheel_day=? WHERE id=? AND wheel_day<>?`, day, u.id, day))
    throw new Err("Du hast heute schon gedreht.");
  const tot = WHEEL.reduce((s, w) => s + w.w, 0);
  let r = rnd() * tot, i = 0;
  for (;i < WHEEL.length; i++) {
    r -= WHEEL[i].w;
    if (r < 0)
      break;
  }
  i = Math.min(i, WHEEL.length - 1);
  await give(env, u.id, WHEEL[i]);
  await addXp(env, u.id, 5);
  return { idx: i, prize: WHEEL[i] };
};
A.questClaim = async (env, u, b) => {
  const p = await first(env, "SELECT quests FROM players WHERE id=?", u.id);
  const q = questState(p, Date.now());
  const def = pickQuests(q.d).find((x) => x.k === b.k);
  if (!def)
    throw new Err("Unbekannte Aufgabe.");
  if ((q.p[def.k] || 0) < def.n)
    throw new Err("Noch nicht geschafft.");
  if (q.c[def.k])
    throw new Err("Bereits abgeholt.");
  q.c[def.k] = 1;
  if (!await exec(env, "UPDATE players SET quests=? WHERE id=? AND quests=?", JSON.stringify(q), u.id, p.quests))
    throw new Err("Bitte nochmal versuchen.");
  await give(env, u.id, { coins: def.coins, shards: 3 });
  await addXp(env, u.id, 20);
  return { msg: `+${def.coins} \uD83E\uDE99 +3 ✨` };
};
A.mgStart = async (env, u, b) => {
  if (!["fish", "memory"].includes(b.g))
    throw new Err("Unbekanntes Spiel.");
  const p = await first(env, "SELECT mg FROM players WHERE id=?", u.id);
  const mg = jp(p.mg), day = dayKey(Date.now());
  const plays = mg.day === day ? mg.plays || 0 : 0;
  mg.day = day;
  mg.plays = plays;
  mg.tok = hex(crypto.getRandomValues(new Uint8Array(8)));
  mg.g = b.g;
  mg.t = Date.now();
  await exec(env, "UPDATE players SET mg=? WHERE id=?", JSON.stringify(mg), u.id);
  return { tok: mg.tok, left: Math.max(0, 8 - plays) };
};
A.mgFinish = async (env, u, b) => {
  const p = await first(env, "SELECT mg FROM players WHERE id=?", u.id);
  const mg = jp(p.mg), now = Date.now(), day = dayKey(now);
  if (!mg.tok || mg.tok !== b.tok || mg.day !== day)
    throw new Err("Spiel ungültig.");
  const sec = (now - mg.t) / 1000;
  const g = mg.g;
  mg.tok = null;
  let coins = 0, shards = 0;
  const score = Math.max(0, Math.floor(Number(b.score) || 0));
  if (g === "fish") {
    if (sec < 24 || score > sec * 6)
      throw new Err("Ergebnis unplausibel.");
    coins = Math.min(score * 3, 600);
    shards = score >= 80 ? 3 : score >= 40 ? 1 : 0;
    await bumpStat(env, u.id, "fishBest", score, true);
  } else {
    const moves = score;
    if (sec < 10 || moves < 8 || moves > 300)
      throw new Err("Ergebnis unplausibel.");
    coins = Math.max(60, 420 - 14 * (moves - 8));
    shards = moves <= 14 ? 2 : 0;
    await bumpStat(env, u.id, "memoryWins", 1);
  }
  const rewarded = (mg.plays || 0) < 8;
  if (rewarded) {
    mg.plays = (mg.plays || 0) + 1;
    await give(env, u.id, { coins, shards });
  } else {
    coins = 0;
    shards = 0;
  }
  await exec(env, "UPDATE players SET mg=? WHERE id=?", JSON.stringify(mg), u.id);
  await bump(env, u.id, "mg");
  await addXp(env, u.id, 10);
  return { coins, shards, rewarded, left: Math.max(0, 8 - mg.plays) };
};
A.rename = async (env, u, b) => {
  const name = clean(b.name, 20);
  if (name.length < 2)
    throw new Err("Der Name ist zu kurz.");
  await exec(env, "UPDATE players SET name=? WHERE id=?", name, u.id);
  return { msg: "Name gespeichert" };
};
A.notif = async (env, u, b) => {
  await exec(env, "UPDATE players SET notif=? WHERE id=?", b.on ? 1 : 0, u.id);
  return {};
};
var pubCat = (c) => ({ cid: c.id, g: c.gkey, s: c.score, ti: c.tier, lvl: c.lvl });
A.top = async (env, u) => {
  const list = await rows(env, "SELECT id,name,power,xp FROM players WHERE blocked=0 ORDER BY power DESC, id LIMIT 20");
  const me = await first(env, "SELECT power FROM players WHERE id=?", u.id);
  const rank = (await first(env, "SELECT COUNT(*)+1 r FROM players WHERE power>? AND blocked=0", me.power)).r;
  return { list: list.map((r) => ({ id: r.id, name: r.name, power: r.power, level: levelOf(r.xp) })), rank, total: (await first(env, "SELECT COUNT(*) n FROM players WHERE blocked=0")).n };
};
A.player = async (env, u, b) => {
  const p = await first(env, "SELECT id,name,power,xp,created FROM players WHERE id=? AND blocked=0", Number(b.id));
  if (!p)
    throw new Err("Spieler nicht gefunden.");
  const cats = await rows(env, `SELECT c.*, (SELECT price FROM market WHERE cat=c.id) price, EXISTS(SELECT 1 FROM exped WHERE cat=c.id) away
     FROM cats c WHERE c.owner=? ORDER BY c.score DESC LIMIT 60`, p.id);
  const n = (await first(env, "SELECT COUNT(*) n FROM cats WHERE owner=?", p.id)).n;
  return { player: { id: p.id, name: p.name, power: p.power, level: levelOf(p.xp), created: p.created, count: n }, cats: cats.map((c) => ({ ...pubCat(c), price: c.price || 0, away: !!c.away })) };
};
A.catInfo = async (env, u, b) => {
  const c = await first(env, "SELECT * FROM cats WHERE id=?", Number(b.cid));
  if (!c)
    throw new Err("Katze nicht gefunden.");
  const alive = (await first(env, "SELECT COUNT(*) n FROM cats WHERE owner>0")).n;
  const below = (await first(env, "SELECT COUNT(*) n FROM cats WHERE owner>0 AND score<?", c.score)).n;
  const same = await env.DB.batch(SLOTS.map((s) => prep(env, `SELECT COUNT(*) n FROM cats WHERE owner>0 AND g${s}=?`, c["g" + s])));
  const own = c.owner ? await first(env, "SELECT id,name FROM players WHERE id=?", c.owner) : null;
  const org = await first(env, "SELECT id,name FROM players WHERE id=?", c.orig);
  const m = await first(env, "SELECT price FROM market WHERE cat=?", c.id);
  return {
    cat: { ...pubCat(c), born: c.born, price: m ? m.price : 0 },
    owner: own,
    finder: org,
    alive,
    below,
    rank: (await first(env, "SELECT COUNT(*)+1 r FROM cats WHERE owner>0 AND score>?", c.score)).r,
    same: Object.fromEntries(SLOTS.map((s, i) => [s, same[i].results[0].n]))
  };
};
A.marketList = async (env, u, b) => {
  const sorts = { price: "m.price ASC", score: "c.score DESC", new: "m.created DESC" };
  const order = sorts[b.sort] || sorts.score;
  const tier = Number.isInteger(b.tier) && b.tier >= 0 && b.tier <= 5 ? b.tier : -1;
  const list = await rows(env, `SELECT c.*, m.price, m.seller, p.name sname FROM market m JOIN cats c ON c.id=m.cat JOIN players p ON p.id=m.seller
     WHERE (?1<0 OR c.tier=?1) AND p.blocked=0 ORDER BY ${order} LIMIT 40`, tier);
  const total = (await first(env, "SELECT COUNT(*) n FROM market")).n;
  return { list: list.map((c) => ({ ...pubCat(c), price: c.price, seller: { id: c.seller, name: c.sname } })), total };
};
A.marketSell = async (env, u, b) => {
  const c = await ownCat(env, u.id, b.cid);
  const price = Math.floor(Number(b.price));
  if (!(price >= 10 && price <= 5000000))
    throw new Err("Der Preis muss zwischen 10 und 5.000.000 Coins liegen.");
  await assertFree(env, c);
  if ((await first(env, "SELECT COUNT(*) n FROM market WHERE seller=?", u.id)).n >= 12)
    throw new Err("Du kannst höchstens 12 Katzen gleichzeitig anbieten.");
  await settle(env, u.id);
  await env.DB.batch([prep(env, "UPDATE cats SET team=0 WHERE id=?", c.id), prep(env, "INSERT INTO market(cat,seller,price,created) VALUES(?,?,?,?)", c.id, u.id, price, Date.now())]);
  return { msg: `${label(c)} steht jetzt für ${price} \uD83E\uDE99 auf dem Markt.` };
};
A.marketCancel = async (env, u, b) => {
  if (!await exec(env, "DELETE FROM market WHERE cat=? AND seller=?", Number(b.cid), u.id))
    throw new Err("Diese Katze steht nicht auf dem Markt.");
  return { msg: "Vom Markt genommen." };
};
async function moveCat(env, catId, from, to) {
  return exec(env, "UPDATE cats SET owner=?, team=0 WHERE id=? AND owner=?", to, catId, from);
}
A.marketBuy = async (env, u, b) => {
  const m = await first(env, "SELECT * FROM market WHERE cat=?", Number(b.cid));
  if (!m)
    throw new Err("Diese Katze wurde gerade verkauft oder zurückgezogen.");
  if (m.seller === u.id)
    throw new Err("Das ist deine eigene Katze.");
  const c = await first(env, "SELECT * FROM cats WHERE id=?", m.cat);
  if (!await exec(env, "DELETE FROM market WHERE cat=? AND price=?", m.cat, m.price))
    throw new Err("Diese Katze wurde gerade verkauft oder zurückgezogen.");
  if (!await exec(env, "UPDATE players SET coins=coins-? WHERE id=? AND coins>=?", m.price, u.id, m.price)) {
    await exec(env, "INSERT OR IGNORE INTO market(cat,seller,price,created) VALUES(?,?,?,?)", m.cat, m.seller, m.price, m.created);
    throw new Err("Nicht genug Coins.");
  }
  await settle(env, m.seller);
  if (!await moveCat(env, c.id, m.seller, u.id)) {
    await give(env, u.id, { coins: m.price });
    throw new Err("Der Verkäufer besitzt diese Katze nicht mehr.");
  }
  const net = Math.floor(m.price * (1 - MARKET_FEE));
  await give(env, m.seller, { coins: net });
  await refreshPower(env, u.id);
  await refreshPower(env, m.seller);
  await bumpStat(env, u.id, "bought");
  await bumpStat(env, m.seller, "sold");
  await notifyUser(env, m.seller, `\uD83D\uDCB0 <b>${esc(label(c))}</b> wurde für <b>${m.price} \uD83E\uDE99</b> verkauft! Du erhältst ${net} \uD83E\uDE99 (nach ${Math.round(MARKET_FEE * 100)} % Marktgebühr).`);
  return { msg: `Gekauft: ${label(c)}!` };
};
var tradeCats = async (env, t) => {
  const give = await first(env, "SELECT * FROM cats WHERE id=?", t.give);
  const want = t.want ? await first(env, "SELECT * FROM cats WHERE id=?", t.want) : null;
  return { give: give && pubCat(give), want: want && pubCat(want) };
};
A.tradeOffer = async (env, u, b) => {
  const to = Number(b.to), coins = Math.max(0, Math.floor(Number(b.coins) || 0));
  if (!to || to === u.id)
    throw new Err("Wähle einen anderen Spieler.");
  const rcp = await first(env, "SELECT id,name,blocked FROM players WHERE id=?", to);
  if (!rcp || rcp.blocked)
    throw new Err("Spieler nicht gefunden.");
  const give = await ownCat(env, u.id, b.give);
  await assertFree(env, give);
  let want = null;
  if (b.want) {
    want = await first(env, "SELECT * FROM cats WHERE id=? AND owner=?", Number(b.want), to);
    if (!want)
      throw new Err("Der andere Spieler besitzt diese Katze nicht (mehr).");
  }
  if (!want)
    throw new Err("Wähle die Katze, die du haben möchtest.");
  if (coins > 5000000)
    throw new Err("Zu viele Coins.");
  const open = (await first(env, "SELECT COUNT(*) n FROM trades WHERE from_id=? AND status='open'", u.id)).n;
  if (open >= 8)
    throw new Err("Du hast schon 8 offene Angebote. Ziehe eines zurück.");
  if (await first(env, "SELECT 1 x FROM trades WHERE from_id=? AND to_id=? AND give=? AND status='open'", u.id, to, give.id))
    throw new Err("Dieses Angebot gibt es schon.");
  await exec(env, "INSERT INTO trades(from_id,to_id,give,want,coins,created) VALUES(?,?,?,?,?,?)", u.id, to, give.id, want ? want.id : null, coins, Date.now());
  const me = await first(env, "SELECT name FROM players WHERE id=?", u.id);
  await notifyUser(env, to, `\uD83D\uDD04 <b>${esc(me.name)}</b> bietet dir einen Tausch an:
${esc(label(give))} (Wert ${give.score})${want ? `
gegen deine ${esc(label(want))} (Wert ${want.score})` : ""}${coins ? `
${want ? "+" : "für"} ${coins} \uD83E\uDE99` : ""}

Öffne das Spiel → Handel → Angebote.`);
  return { msg: `Angebot an ${rcp.name} gesendet.` };
};
A.tradeList = async (env, u) => {
  const list = await rows(env, `SELECT t.*, pf.name fname, pt.name tname FROM trades t JOIN players pf ON pf.id=t.from_id JOIN players pt ON pt.id=t.to_id
     WHERE t.status='open' AND (t.to_id=?1 OR t.from_id=?1) ORDER BY t.id DESC LIMIT 40`, u.id);
  const out = [];
  for (const t of list)
    out.push({ id: t.id, mine: t.from_id === u.id, from: { id: t.from_id, name: t.fname }, to: { id: t.to_id, name: t.tname }, coins: t.coins, ...await tradeCats(env, t) });
  return { list: out };
};
A.tradeAccept = async (env, u, b) => {
  const t = await first(env, "SELECT * FROM trades WHERE id=? AND to_id=? AND status='open'", Number(b.id), u.id);
  if (!t)
    throw new Err("Dieses Angebot gibt es nicht mehr.");
  const give = await first(env, "SELECT * FROM cats WHERE id=? AND owner=?", t.give, t.from_id);
  const want = t.want ? await first(env, "SELECT * FROM cats WHERE id=? AND owner=?", t.want, u.id) : null;
  const fail = async (m) => {
    await exec(env, "UPDATE trades SET status='void' WHERE id=?", t.id);
    throw new Err(m);
  };
  if (!give)
    await fail("Der Absender besitzt die Katze nicht mehr. Das Angebot wurde entfernt.");
  if (t.want && !want)
    await fail("Die gewünschte Katze gehört dir nicht mehr. Das Angebot wurde entfernt.");
  await assertFree(env, give);
  if (want)
    await assertFree(env, want);
  const sender = await first(env, "SELECT coins FROM players WHERE id=?", t.from_id);
  if (t.coins && sender.coins < t.coins)
    throw new Err("Der Absender hat gerade nicht genug Coins.");
  if (!await exec(env, "UPDATE trades SET status='done' WHERE id=? AND status='open'", t.id))
    throw new Err("Bereits erledigt.");
  if (t.coins && !await exec(env, "UPDATE players SET coins=coins-? WHERE id=? AND coins>=?", t.coins, t.from_id, t.coins)) {
    await exec(env, "UPDATE trades SET status='open' WHERE id=?", t.id);
    throw new Err("Der Absender hat gerade nicht genug Coins.");
  }
  await settle(env, t.from_id);
  await settle(env, u.id);
  await moveCat(env, give.id, t.from_id, u.id);
  if (want)
    await moveCat(env, want.id, u.id, t.from_id);
  if (t.coins)
    await give_(env, u.id, t.coins);
  await exec(env, "UPDATE trades SET status='void' WHERE status='open' AND (give IN (?1,?2) OR want IN (?1,?2))", give.id, want ? want.id : -1);
  await refreshPower(env, u.id);
  await refreshPower(env, t.from_id);
  await bumpStat(env, u.id, "trades");
  await bumpStat(env, t.from_id, "trades");
  const me = await first(env, "SELECT name FROM players WHERE id=?", u.id);
  await notifyUser(env, t.from_id, `✅ <b>${esc(me.name)}</b> hat deinen Tausch angenommen! Du hast jetzt ${want ? `<b>${esc(label(want))}</b>` : `<b>${t.coins} \uD83E\uDE99</b>`}.`);
  return { msg: `Tausch abgeschlossen: ${label(give)} gehört jetzt dir!` };
};
var give_ = (env, pid, coins) => give(env, pid, { coins });
A.tradeDecline = async (env, u, b) => {
  if (!await exec(env, "UPDATE trades SET status='declined' WHERE id=? AND to_id=? AND status='open'", Number(b.id), u.id))
    throw new Err("Dieses Angebot gibt es nicht mehr.");
  return { msg: "Angebot abgelehnt." };
};
A.tradeCancel = async (env, u, b) => {
  if (!await exec(env, "UPDATE trades SET status='cancelled' WHERE id=? AND from_id=? AND status='open'", Number(b.id), u.id))
    throw new Err("Dieses Angebot gibt es nicht mehr.");
  return { msg: "Angebot zurückgezogen." };
};
var needAdmin = (env, u) => {
  if (u.id !== adminId(env))
    throw new Err("Kein Zugriff.", 403);
};
A.adminStats = async (env, u) => {
  needAdmin(env, u);
  const now = Date.now();
  const q = async (sql, ...a) => (await first(env, sql, ...a)).n;
  return {
    users: await q("SELECT COUNT(*) n FROM players"),
    active24: await q("SELECT COUNT(*) n FROM players WHERE seen>?", now - 86400000),
    active7: await q("SELECT COUNT(*) n FROM players WHERE seen>?", now - 7 * 86400000),
    new24: await q("SELECT COUNT(*) n FROM players WHERE created>?", now - 86400000),
    blocked: await q("SELECT COUNT(*) n FROM players WHERE blocked=1"),
    cats: await q("SELECT COUNT(*) n FROM cats WHERE owner>0"),
    minted: await q("SELECT COUNT(*) n FROM cats"),
    coins: await q("SELECT COALESCE(SUM(coins),0) n FROM players"),
    market: await q("SELECT COUNT(*) n FROM market"),
    trades: await q("SELECT COUNT(*) n FROM trades WHERE status='done'"),
    notif: await q("SELECT COUNT(*) n FROM players WHERE notif=1 AND blocked=0")
  };
};
A.adminUsers = async (env, u, b) => {
  needAdmin(env, u);
  const page = Math.max(0, Math.floor(Number(b.page) || 0)), per = 25;
  const term = String(b.q || "").trim();
  const like = "%" + term.replace(/[%_]/g, "") + "%";
  const id = /^\d+$/.test(term) ? Number(term) : -1;
  const orders = { seen: "seen DESC", new: "created DESC", power: "power DESC", coins: "coins DESC" };
  const list = await rows(env, `SELECT id,name,username,xp,power,coins,seen,created,blocked,(SELECT COUNT(*) FROM cats WHERE owner=players.id) cats
     FROM players WHERE (?1='' OR name LIKE ?2 OR username LIKE ?2 OR id=?3) ORDER BY ${orders[b.sort] || orders.seen} LIMIT ${per} OFFSET ?4`, term, like, id, page * per);
  const total = (await first(env, `SELECT COUNT(*) n FROM players WHERE (?1='' OR name LIKE ?2 OR username LIKE ?2 OR id=?3)`, term, like, id)).n;
  return { list: list.map((r) => ({ id: r.id, name: r.name, username: r.username, level: levelOf(r.xp), power: r.power, coins: r.coins, seen: r.seen, created: r.created, blocked: !!r.blocked, cats: r.cats })), total, page, per };
};
A.adminBlock = async (env, u, b) => {
  needAdmin(env, u);
  const id = Number(b.id);
  if (id === adminId(env))
    throw new Err("Du kannst dich nicht selbst sperren.");
  if (!await exec(env, "UPDATE players SET blocked=? WHERE id=?", b.on ? 1 : 0, id))
    throw new Err("Spieler nicht gefunden.");
  if (b.on) {
    await exec(env, "DELETE FROM market WHERE seller=?", id);
    await exec(env, "UPDATE trades SET status='void' WHERE status='open' AND (from_id=? OR to_id=?)", id, id);
  }
  return { msg: b.on ? "Spieler gesperrt." : "Sperre aufgehoben." };
};
A.adminGift = async (env, u, b) => {
  needAdmin(env, u);
  const id = Number(b.id), amt = Math.floor(Number(b.amount));
  if (!Number.isFinite(amt) || amt < 1 || amt > 1e7)
    throw new Err("Bitte eine Menge zwischen 1 und 10.000.000 eingeben.");
  if (!await exec(env, "UPDATE players SET coins=coins+? WHERE id=?", amt, id))
    throw new Err("Spieler nicht gefunden.");
  const note = String(b.text || "").trim().slice(0, 500);
  const r = await tg(env, "sendMessage", { chat_id: id, text: `\uD83C\uDF81 Du hast ${amt.toLocaleString("de-DE")} \uD83E\uDE99 Coins geschenkt bekommen!${note ? `

` + note : ""}`, reply_markup: playKb(env.APP_URL || "") }).catch(() => ({ ok: false }));
  return { msg: `${amt.toLocaleString("de-DE")} Coins gesendet ✓${r && r.ok ? "" : " (Benachrichtigung nicht zugestellt)"}` };
};
A.adminMsg = async (env, u, b) => {
  needAdmin(env, u);
  const text = String(b.text || "").trim().slice(0, 3500);
  if (!text)
    throw new Err("Bitte eine Nachricht eingeben.");
  const r = await tg(env, "sendMessage", { chat_id: Number(b.id), text, reply_markup: playKb(env.APP_URL || "") });
  if (!r.ok)
    throw new Err("Konnte nicht zugestellt werden: " + (r.description || "unbekannter Fehler"));
  return { msg: "Nachricht gesendet ✓" };
};
A.adminBroadcastStart = async (env, u, b) => {
  needAdmin(env, u);
  const text = String(b.text || "").trim().slice(0, 3500);
  if (text.length < 3)
    throw new Err("Die Nachricht ist zu kurz.");
  const total = (await first(env, "SELECT COUNT(*) n FROM players WHERE blocked=0")).n;
  const r = await prep(env, "INSERT INTO bc(text,created,total) VALUES(?,?,?)", text, Date.now(), total).run();
  return { id: r.meta.last_row_id, total };
};
A.adminBroadcastStep = async (env, u, b) => {
  needAdmin(env, u);
  const bc = await first(env, "SELECT * FROM bc WHERE id=?", Number(b.id));
  if (!bc)
    throw new Err("Rundnachricht nicht gefunden.");
  if (bc.done)
    return { ...bc };
  const batch = await rows(env, "SELECT id FROM players WHERE blocked=0 AND id>? ORDER BY id LIMIT 20", bc.cursor);
  let sent = 0, failed = 0, cursor = bc.cursor;
  for (const r of batch) {
    const res = await tg(env, "sendMessage", { chat_id: r.id, text: bc.text, reply_markup: playKb(env.APP_URL || "") });
    if (res.ok)
      sent++;
    else {
      failed++;
      if (res.error_code === 403)
        await exec(env, "UPDATE players SET notif=0 WHERE id=?", r.id);
    }
    cursor = r.id;
  }
  const done = batch.length < 20 ? 1 : 0;
  await exec(env, "UPDATE bc SET cursor=?, sent=sent+?, failed=failed+?, done=? WHERE id=?", cursor, sent, failed, done, bc.id);
  return { ...await first(env, "SELECT * FROM bc WHERE id=?", bc.id) };
};
A.adminBroadcastList = async (env, u) => {
  needAdmin(env, u);
  return { list: await rows(env, "SELECT id,text,created,total,sent,failed,done FROM bc ORDER BY id DESC LIMIT 5") };
};
async function api(req, env, url) {
  await ensure(env);
  const u = await authUser(req, env);
  const act = url.pathname.slice(5);
  const name = act.replace(/\/(\w)/g, (_, c) => c.toUpperCase());
  const fn = Object.prototype.hasOwnProperty.call(A, name) ? A[name] : null;
  if (!fn)
    throw new Err("Unbekannter Endpunkt.", 404);
  const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  if (act !== "me")
    await ensurePlayer(env, u);
  const out = await fn(env, u, body);
  if (act === "me")
    return out;
  if (/^(top|player|catInfo|market\/list|trade\/list|admin\/)/.test(act))
    return out;
  return { ...out, state: await fullState(env, u.id) };
}
var tg = (env, method, body) => fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body)
}).then((r) => r.json()).catch((e) => ({ ok: false, description: String(e) }));
var esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
var playKb = (url, extra = []) => ({ inline_keyboard: [[{ text: "\uD83D\uDC31 Cat World spielen", web_app: { url } }], ...extra] });
async function notifyUser(env, pid, html) {
  if (!env.BOT_TOKEN)
    return;
  const p = await first(env, "SELECT notif,blocked FROM players WHERE id=?", pid);
  if (!p || p.blocked)
    return;
  try {
    await tg(env, "sendMessage", { chat_id: pid, text: html, parse_mode: "HTML", reply_markup: playKb(env.APP_URL || "") });
  } catch {}
}
async function botName(env) {
  const m = await first(env, "SELECT v FROM meta WHERE k='bot'");
  if (m)
    return m.v;
  const r = await tg(env, "getMe", {});
  if (r.ok) {
    await exec(env, "INSERT OR REPLACE INTO meta(k,v) VALUES('bot',?)", r.result.username);
    return r.result.username;
  }
  return null;
}
async function handleUpdate(env, upd, origin) {
  await ensure(env);
  const url = env.APP_URL || origin;
  if (upd.my_chat_member) {
    const st = upd.my_chat_member.new_chat_member?.status;
    if (upd.my_chat_member.chat.type === "private" && (st === "kicked" || st === "left"))
      await exec(env, "UPDATE players SET notif=0 WHERE id=?", upd.my_chat_member.from.id);
    return;
  }
  const m = upd.message;
  if (!m || !m.text || !m.from)
    return;
  const chat = m.chat.id;
  const blocked = await first(env, "SELECT blocked FROM players WHERE id=?", m.from.id);
  if (blocked && blocked.blocked && m.from.id !== adminId(env)) {
    await tg(env, "sendMessage", { chat_id: chat, text: "Dein Konto wurde gesperrt." });
    return;
  }
  const text = m.text.trim();
  const cmd = text.split(/[\s@]/)[0].toLowerCase();
  const arg = text.split(/\s+/)[1] || "";
  const bot = await botName(env);
  if (cmd === "/start") {
    const ref = /^ref_(\d+)$/.exec(arg) ? Number(arg.slice(4)) : null;
    const p = await ensurePlayer(env, m.from, ref);
    const share = bot ? `https://t.me/share/url?url=${encodeURIComponent(`https://t.me/${bot}?start=ref_${m.from.id}`)}&text=${encodeURIComponent("Komm in meine Cat World! \uD83D\uDC31 Wir bekommen beide einen Bonus.")}` : null;
    const welcome = p._new ? `\uD83D\uDC31 <b>Willkommen in Cat World, ${esc(m.from.first_name || "Katzenfreund")}!</b>

Jede Katze hier ist <b>einzigartig</b>: ihre Gene gibt es nur ein einziges Mal auf der Welt. Sammle, pflege und tausche sie mit anderen Spielern!

\uD83C\uDF81 Dein Startpaket wartet schon: Coins, Schlüssel und deine erste Katze.${ref ? `
\uD83E\uDD1D Einladungs-Bonus: +1 Saphir-Schlüssel und 300 Coins extra!` : ""}` : `\uD83D\uDE3A <b>Schön, dass du wieder da bist, ${esc(m.from.first_name || "")}!</b>
Deine Katzen haben fleißig Coins gesammelt.`;
    await tg(env, "sendMessage", { chat_id: chat, text: welcome, parse_mode: "HTML", reply_markup: playKb(url, share ? [[{ text: "\uD83E\uDD1D Freunde einladen", url: share }]] : []) });
  } else if (cmd === "/play" || cmd === "/spielen") {
    await ensurePlayer(env, m.from);
    await tg(env, "sendMessage", { chat_id: chat, text: "Los geht’s! \uD83D\uDC3E", reply_markup: playKb(url) });
  } else if (cmd === "/profil" || cmd === "/profile") {
    const p = await ensurePlayer(env, m.from);
    const n = (await first(env, "SELECT COUNT(*) n FROM cats WHERE owner=?", p.id)).n;
    const rank = (await first(env, "SELECT COUNT(*)+1 r FROM players WHERE power>? AND blocked=0", p.power)).r;
    await tg(env, "sendMessage", {
      chat_id: chat,
      parse_mode: "HTML",
      reply_markup: playKb(url),
      text: `\uD83D\uDC64 <b>${esc(p.name)}</b> · Level ${levelOf(p.xp)}

\uD83D\uDC31 Katzen: <b>${n}</b>
\uD83E\uDE99 Coins: <b>${p.coins}</b>   ✨ Splitter: <b>${p.shards}</b>
\uD83D\uDD25 Login-Serie: <b>${p.streak}</b> Tage
\uD83C\uDFC6 Rang: <b>#${rank}</b> (Sammlerstärke ${p.power})`
    });
  } else if (cmd === "/top") {
    const list = await rows(env, "SELECT name,power FROM players WHERE blocked=0 ORDER BY power DESC LIMIT 10");
    const medals = ["\uD83E\uDD47", "\uD83E\uDD48", "\uD83E\uDD49"];
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", reply_markup: playKb(url), text: `\uD83C\uDFC6 <b>Top 10 Sammler</b>

` + list.map((r, i) => `${medals[i] || `${i + 1}.`} ${esc(r.name)} – ${r.power}`).join(`
`) });
  } else if (cmd === "/hilfe" || cmd === "/help") {
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", reply_markup: playKb(url), text: `\uD83D\uDC3E <b>So funktioniert Cat World</b>

• Jede Katze ist <b>einzigartig</b> und hat einen Katzenwert. Je seltener ihre Gene, desto wertvoller.
• Katzen im <b>Team</b> verdienen Coins – auch wenn du schläfst (max. 8 Std.).
• Füttere und spiele mit ihnen, sonst sinkt die Laune.
• Öffne <b>Truhen</b> für neue Katzen, <b>handle</b> mit anderen Spielern, schicke Katzen auf <b>Expeditionen</b>.

Im Spiel erklärt dir das ❓ im Profil alles genau.

/play · /profil · /top` });
  } else {
    await tg(env, "sendMessage", { chat_id: chat, text: "Tippe auf den Knopf, um zu spielen \uD83D\uDC31", reply_markup: playKb(url) });
  }
}
async function setup(env, origin) {
  await ensure(env);
  const secret = (await sha(env.BOT_TOKEN)).slice(0, 48);
  const url = env.APP_URL || origin;
  const out = {};
  out.me = await tg(env, "getMe", {});
  if (out.me.ok)
    await exec(env, "INSERT OR REPLACE INTO meta(k,v) VALUES('bot',?)", out.me.result.username);
  out.webhook = await tg(env, "setWebhook", { url: origin + "/tg", secret_token: secret, allowed_updates: ["message", "my_chat_member"], max_connections: 40 });
  out.commands = await tg(env, "setMyCommands", { commands: [
    { command: "play", description: "\uD83D\uDC31 Cat World spielen" },
    { command: "profil", description: "\uD83D\uDC64 Mein Profil" },
    { command: "top", description: "\uD83C\uDFC6 Bestenliste" },
    { command: "hilfe", description: "❓ Spielanleitung" }
  ] });
  out.menu = await tg(env, "setChatMenuButton", { menu_button: { type: "web_app", text: "\uD83D\uDC31 Spielen", web_app: { url } } });
  out.desc = await tg(env, "setMyDescription", { description: "Sammle einzigartige Katzen, öffne Truhen, tausche mit Freunden und baue dein Katzenzimmer! \uD83D\uDC31" });
  out.short = await tg(env, "setMyShortDescription", { short_description: "Einzigartige Katzen sammeln und tauschen \uD83D\uDC3E" });
  out.ok = !!(out.me.ok && out.webhook.ok && out.menu.ok);
  return out;
}
async function notifyIdle(env) {
  if (!env.BOT_TOKEN)
    return 0;
  await ensure(env);
  const now = Date.now();
  const list = await rows(env, `SELECT id,name FROM players WHERE notif=1 AND blocked=0 AND seen<? AND last_notif<? ORDER BY seen DESC LIMIT 40`, now - 20 * 3600000, now - 3 * 86400000);
  let sent = 0;
  for (const p of list) {
    const r = await tg(env, "sendMessage", {
      chat_id: p.id,
      parse_mode: "HTML",
      reply_markup: playKb(env.APP_URL || ""),
      text: `\uD83D\uDC3E <b>${esc(p.name)}</b>, deine Katzen vermissen dich!
Die Einnahmen warten, und das Tagesgeschenk wartet auch. \uD83C\uDF81`
    });
    await exec(env, "UPDATE players SET last_notif=?, notif=? WHERE id=?", now, r.ok ? 1 : r.error_code === 403 ? 0 : 1, p.id);
    if (r.ok)
      sent++;
  }
  return sent;
}
var worker_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = env.APP_URL || url.origin;
    if (req.method === "OPTIONS")
      return new Response(null, { status: 204, headers: CORS });
    try {
      if (url.pathname.startsWith("/api/"))
        return J(await api(req, env, url));
      if (url.pathname === "/tg" && req.method === "POST") {
        if (!env.BOT_TOKEN)
          return J({ ok: false }, 503);
        const secret = (await sha(env.BOT_TOKEN)).slice(0, 48);
        if (req.headers.get("x-telegram-bot-api-secret-token") !== secret)
          return J({ ok: false }, 403);
        const upd = await req.json();
        try {
          await handleUpdate(env, upd, origin);
        } catch (e) {
          console.error("update", e);
        }
        return J({ ok: true });
      }
      if (url.pathname === "/setup") {
        if (!env.BOT_TOKEN)
          return new Response("BOT_TOKEN fehlt. Setze das Secret BOT_TOKEN im Cloudflare-Dashboard (Workers → catworld → Einstellungen → Variablen und Secrets) und öffne diese Seite erneut.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
        return J(await setup(env, origin));
      }
      if (url.pathname === "/health") {
        await ensure(env);
        const players = (await first(env, "SELECT COUNT(*) n FROM players")).n;
        const cats = (await first(env, "SELECT COUNT(*) n FROM cats")).n;
        const out = { ok: true, db: true, players, cats, botToken: !!env.BOT_TOKEN, schema: SCHEMA_VERSION };
        if (env.BOT_TOKEN) {
          const w = await tg(env, "getWebhookInfo", {});
          out.webhook = w.result ? { url: w.result.url, pending: w.result.pending_update_count, lastError: w.result.last_error_message || null } : w;
        }
        return J(out);
      }
      if (url.pathname === "/" || url.pathname === "/index.html")
        return new Response(HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
      return new Response("Not found", { status: 404 });
    } catch (e) {
      if (e instanceof Err)
        return J({ err: e.message }, e.status);
      console.error(e);
      return J({ err: "Serverfehler – bitte gleich nochmal versuchen." }, 500);
    }
  },
  async scheduled(_ev, env, ctx) {
    ctx.waitUntil(notifyIdle(env));
  }
};
export {
  worker_default as default
};
