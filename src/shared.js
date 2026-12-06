// Gemeinsame Spieldaten: werden von Worker (Server) UND Client benutzt.

export const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
export const RAR = {
  common:    { name: 'Gewöhnlich',   color: '#9AA8BC', up: 4 },
  uncommon:  { name: 'Ungewöhnlich', color: '#34D399', up: 8 },
  rare:      { name: 'Selten',       color: '#60A5FA', up: 16 },
  epic:      { name: 'Episch',       color: '#A78BFA', up: 35 },
  legendary: { name: 'Legendär',     color: '#FBBF24', up: 80 },
  mythic:    { name: 'Mythisch',     color: '#F472B6', up: 200 },
};

// ======================================================================
//  EINZIGARTIGE KATZEN: jede Katze besteht aus 7 Genen. Die Kombination
//  aller Gene ist weltweit nur einmal vergeben (gkey). Aus den Genen
//  ergibt sich der Katzenwert (Score) und daraus die Seltenheit.
// ======================================================================
export const TIER_PTS = [1, 3, 8, 20, 60, 200];          // Punkte pro Gen-Seltenheit
export const GENE_W = [100, 38, 14, 4.5, 1.4, 0.35];     // Grundgewicht pro Eintrag und Seltenheit
export const TIER_MIN = [0, 18, 45, 110, 260, 520];      // ab diesem Katzenwert gilt die Seltenheit
export const COMBO = [[5, 3], [4, 2], [3, 1.5], [2, 1.2]]; // ab n epischen+ Genen: Multiplikator

const G = (name, tier, v = {}) => ({ name, tier, ...v });
export const GENES = {
  f: { label: 'Fell', list: [
    G('Schneeweiß', 0, { c: '#F4F7FB' }), G('Rußschwarz', 0, { c: '#3A4157' }), G('Karamell', 0, { c: '#F2A33A' }),
    G('Aschgrau', 0, { c: '#A3AFC2' }), G('Keksbraun', 0, { c: '#D9A66B' }), G('Nebelgrau', 0, { c: '#7C8AA5' }),
    G('Ingwer', 1, { c: '#F68B3C' }), G('Pfirsich', 1, { c: '#FFC4A3' }), G('Minze', 1, { c: '#A7F0D2' }),
    G('Rosé', 1, { c: '#FFD6E8' }), G('Butter', 1, { c: '#FFE066' }), G('Waldgrün', 1, { c: '#7CC38F' }),
    G('Zuckerwatte', 2, { c: '#FFB3E6' }), G('Saphir', 2, { c: '#4C7DF0' }), G('Rubin', 2, { c: '#E5484D' }),
    G('Mitternacht', 2, { c: '#1F2437' }), G('Lavendel', 2, { c: '#C9BBFF' }), G('Türkis', 2, { c: '#3EC9D6' }),
    G('Gold', 3, { c: '#F5B93A' }), G('Smaragd', 3, { c: '#34C98B' }), G('Vulkan', 3, { c: '#F25A2A' }), G('Eiskristall', 3, { c: '#BFE9FF' }),
    G('Galaxie', 4, { c: '#3B2A8F' }), G('Mondsilber', 4, { c: '#DDE6FF' }), G('Nebula', 4, { c: '#4A2FBF' }),
    G('Kosmos', 5, { c: '#2A0F6B' }), G('Phönixglut', 5, { c: '#FF4D1A' }),
  ] },
  p: { label: 'Muster', list: [
    G('Einfarbig', 0, { k: 'solid' }), G('Tigerstreifen', 0, { k: 'stripes' }),
    G('Tupfen', 1, { k: 'spots' }), G('Frack', 1, { k: 'tuxedo' }),
    G('Glückskatze', 2, { k: 'calico' }), G('Siam-Maske', 2, { k: 'siamese' }),
    G('Panda', 3, { k: 'panda' }), G('Sternenstaub', 3, { k: 'stars' }),
    G('Cyber', 4, { k: 'robot' }), G('Kosmisch', 4, { k: 'cosmic' }),
    G('Regenbogen', 5, { k: 'rainbow' }),
  ] },
  m: { label: 'Musterfarbe', list: [
    G('–', 0, { c: null, z: 1 }),
    G('Braun', 0, { c: '#B5651D' }), G('Grau', 0, { c: '#6B7891' }), G('Schwarz', 0, { c: '#2B3248' }), G('Creme', 0, { c: '#FFE3B0' }),
    G('Orange', 1, { c: '#F2873A' }), G('Moos', 1, { c: '#3E8E5A' }), G('Rosa', 1, { c: '#FF8DB8' }), G('Honig', 1, { c: '#E0A800' }),
    G('Blau', 2, { c: '#4C7DF0' }), G('Violett', 2, { c: '#8B5CF6' }), G('Rot', 2, { c: '#D62828' }), G('Türkis', 2, { c: '#0EA5A5' }),
    G('Gold', 3, { c: '#FFD23F' }), G('Silber', 3, { c: '#E4EAF5' }),
    G('Perlmutt', 4, { c: '#FFFFFF' }), G('Neonpink', 5, { c: '#FF2EC4' }),
  ] },
  e: { label: 'Augen', list: [
    G('Blau', 0, { c: '#5BA7F7' }), G('Grün', 0, { c: '#4CAF50' }), G('Bernstein', 0, { c: '#FBBF24' }), G('Braun', 0, { c: '#8B5A2B' }),
    G('Himmel', 1, { c: '#38BDF8' }), G('Smaragd', 1, { c: '#22C55E' }), G('Honig', 1, { c: '#F59E0B' }), G('Rosa', 1, { c: '#E0527A' }),
    G('Violett', 2, { c: '#8B5CF6' }), G('Rubinrot', 2, { c: '#EF4444' }), G('Türkis', 2, { c: '#22D3EE' }), G('Zitrone', 2, { c: '#FDE047' }), G('Limette', 2, { c: '#A3E635' }),
    G('Heterochromie Himmel/Gold', 3, { c: '#38BDF8', c2: '#F59E0B' }), G('Heterochromie Feuer/Eis', 3, { c: '#EF4444', c2: '#38BDF8' }), G('Magenta', 3, { c: '#E11D74' }),
    G('Sternenblick', 4, { c: '#FF8AD8' }), G('Goldblick', 4, { c: '#FFD700' }),
    G('Weißfeuer', 5, { c: '#FFFFFF' }), G('Sonne & Mond', 5, { c: '#FFD700', c2: '#6366F1' }),
  ] },
  a: { label: 'Accessoire', list: [
    G('Keins', 0, { k: 'none', z: 1 }),
    G('Schleife', 1, { k: 'bow' }), G('Blüte', 1, { k: 'flower' }), G('Schal', 1, { k: 'scarf' }), G('Brille', 1, { k: 'glasses' }),
    G('Kopfhörer', 2, { k: 'headphones' }), G('Piratenhut', 2, { k: 'pirate' }), G('Ninja-Band', 2, { k: 'ninja' }),
    G('Zauberhut', 3, { k: 'wizard' }), G('Astro-Helm', 3, { k: 'astro' }), G('Ritterhelm', 3, { k: 'knight' }), G('Drachenhörner', 3, { k: 'horns' }),
    G('Heiligenschein', 4, { k: 'halo' }), G('Krone', 4, { k: 'crown' }),
  ] },
  u: { label: 'Aura', list: [
    G('Keine', 0, { au: 0, z: 1 }), G('Schimmer', 1, { au: 1 }), G('Funkeln', 2, { au: 2 }), G('Sternenregen', 3, { au: 3 }), G('Himmelsring', 4, { au: 4 }),
  ] },
  c: { label: 'Wangen', list: [
    G('Rosa', 0, { c: '#FF8FB1' }), G('Pfirsich', 0, { c: '#FFB38A' }), G('Natur', 0, { c: '#E9A0A0' }),
    G('Zartlila', 1, { c: '#C9A3FF' }), G('Minze', 1, { c: '#7ADFC0' }),
    G('Himmel', 2, { c: '#7CC8FF' }), G('Gold', 2, { c: '#FFD23F' }),
    G('Neon', 3, { c: '#FF2EC4' }), G('Sternenglanz', 4, { c: '#FFFFFF' }),
  ] },
};
export const SLOTS = ['f', 'p', 'm', 'e', 'a', 'u', 'c'];

export const gkeyOf = g => SLOTS.map(s => g[s]).join('.');
export const genesOf = key => { const a = String(key).split('.').map(Number); return Object.fromEntries(SLOTS.map((s, i) => [s, a[i] | 0])); };
const geneTier = (s, i) => (GENES[s].list[i] || GENES[s].list[0]).tier;
const genePts = (s, i) => { const e = GENES[s].list[i] || GENES[s].list[0]; return e.z ? 0 : TIER_PTS[e.tier]; };

export function comboMult(g) {
  const n = SLOTS.filter(s => geneTier(s, g[s]) >= 3).length;
  for (const [need, m] of COMBO) if (n >= need) return m;
  return 1;
}
export const scoreOf = g => Math.round(SLOTS.reduce((t, s) => t + genePts(s, g[s]), 0) * comboMult(g));
export const tierOfScore = sc => { let t = 0; TIER_MIN.forEach((m, i) => { if (sc >= m) t = i; }); return t; };

// Würfelt Gene. luck > 1 macht seltene Gene wahrscheinlicher. rng() liefert 0..1.
export function rollGenes(luck = 1, rng = Math.random) {
  const g = {};
  for (const s of SLOTS) {
    const list = GENES[s].list;
    const w = list.map(e => (e.z ? GENE_W[0] * 1.2 : GENE_W[e.tier] * Math.pow(luck, e.tier)));
    let r = rng() * w.reduce((a, b) => a + b, 0), i = 0;
    for (; i < w.length - 1; i++) { r -= w[i]; if (r < 0) break; }
    g[s] = i;
  }
  if (GENES.p.list[g.p].k === 'solid') g.m = 0;           // einfarbig → keine Musterfarbe
  else if (g.m === 0) g.m = 1 + Math.floor(rng() * 4);   // gemustert → echte Musterfarbe
  return g;
}

// Daten, die der SVG-Renderer braucht
export function catView(g, tier) {
  const F = GENES.f.list[g.f], P = GENES.p.list[g.p], M = GENES.m.list[g.m], E = GENES.e.list[g.e], A = GENES.a.list[g.a], U = GENES.u.list[g.u], C = GENES.c.list[g.c];
  return { f: F.c, p: P.k, pc: M.c || undefined, e: E.c, e2: E.c2, a: A.k, au: U.au, ch: C.c, r: RARITIES[tier] };
}
export function traitsOf(g) {
  return SLOTS.filter(s => !(GENES[s].list[g[s]].z)).map(s => ({ slot: s, label: GENES[s].label, name: GENES[s].list[g[s]].name, tier: GENES[s].list[g[s]].tier, pts: genePts(s, g[s]) }));
}

const NAMES = ['Mochi', 'Luna', 'Nala', 'Simba', 'Kiwi', 'Momo', 'Pixel', 'Toffee', 'Zimt', 'Milo', 'Coco', 'Leo', 'Maja', 'Oskar', 'Lilo', 'Fritz', 'Mimi', 'Emil', 'Bella', 'Tiger', 'Paula', 'Willi', 'Findus', 'Minka', 'Smilla', 'Ben', 'Lotte', 'Rocky', 'Nuss', 'Funke', 'Sterni', 'Wuschel', 'Cleo', 'Ruby', 'Mango', 'Pünktchen', 'Schnurri', 'Flocke', 'Kasimir', 'Sunny', 'Jolly', 'Bonbon', 'Henri', 'Tilda', 'Pepper', 'Muffin', 'Karamell', 'Blitz', 'Nebel', 'Aurora', 'Orion', 'Vega', 'Cosmo', 'Nova', 'Atlas', 'Iris', 'Echo', 'Jazz', 'Ziggy', 'Ping', 'Pong', 'Gizmo', 'Zorro'];
export const catName = id => NAMES[(id * 7919 + 13) % NAMES.length];

export const CHESTS = {
  wooden:    { id: 'wooden',    name: 'Holztruhe',       key: 'kw', price: 250,   color: '#C27B3A', luck: 1 },
  blue:      { id: 'blue',      name: 'Saphirtruhe',     key: 'kb', price: 900,   color: '#3B82F6', luck: 1.5 },
  epic:      { id: 'epic',      name: 'Arkane Truhe',    key: 'ke', price: 3500,  color: '#8B5CF6', luck: 2.0 },
  legendary: { id: 'legendary', name: 'Legendäre Truhe', key: 'kl', price: 12000, color: '#F59E0B', luck: 2.8 },
};
// Ungefähre Chancen pro Truhe in % (Gewöhnlich … Mythisch), per Simulation (tools/sim.js) ermittelt.
export const CHEST_ODDS = {
  wooden: [62.9, 31.7, 4.9, 0.5, 0.07, 0], blue: [27.9, 49.2, 17.7, 4.4, 0.8, 0.03],
  epic: [9.0, 40.7, 30.1, 15.5, 4.3, 0.4], legendary: [1.0, 14.2, 27.1, 33.8, 17.5, 6.4],
};
export const KEY_SHARDS = { kw: 20, kb: 60, ke: 200, kl: 700 }; // Preis in Sternensplittern
export const PITY_EPIC = 10;   // spätestens jede 10. Truhe (blau+) ist Episch oder besser
export const PITY_LEG = 30;    // spätestens jede 30. Truhe (arkan+) ist Legendär oder besser

export const FEED_COST = 15;
export const PLAY_COOLDOWN_MS = 15 * 60 * 1000;
export const MAX_LVL = 10;
export const INCOME_CAP_H = 8;
export const DECAY = { food: 4, fun: 3 }; // Punkte pro Stunde

export const EXPEDITIONS = [
  { h: 1, name: 'Spaziergang',      icon: '🌳' },
  { h: 4, name: 'Streifzug',        icon: '🏞️' },
  { h: 8, name: 'Große Expedition', icon: '🏔️' },
];

export const QUESTS = [
  { k: 'feed',    t: 'Füttere deine Katzen',      n: 3, coins: 150, icon: '🐟' },
  { k: 'play',    t: 'Spiele mit deinen Katzen',  n: 3, coins: 150, icon: '🧶' },
  { k: 'collect', t: 'Sammle Einnahmen ein',      n: 2, coins: 200, icon: '💰' },
  { k: 'chest',   t: 'Öffne eine Truhe',          n: 1, coins: 250, icon: '🎁' },
  { k: 'mg',      t: 'Spiele ein Minispiel',      n: 2, coins: 200, icon: '🎮' },
  { k: 'exp',     t: 'Schicke eine Katze los',    n: 1, coins: 200, icon: '🧭' },
  { k: 'upgrade', t: 'Verbessere eine Katze',     n: 1, coins: 300, icon: '⬆️' },
];

export const DAILY = [
  { coins: 200 }, { coins: 300 }, { coins: 400, kw: 1 }, { coins: 500 },
  { coins: 700, kb: 1 }, { coins: 900 }, { coins: 1500, ke: 1, shards: 30 },
];

export const WHEEL = [
  { w: 30, coins: 100, l: '100 🪙' }, { w: 25, coins: 300, l: '300 🪙' },
  { w: 8, coins: 1000, l: '1000 🪙' }, { w: 15, shards: 10, l: '10 ✨' },
  { w: 5, shards: 40, l: '40 ✨' }, { w: 10, kw: 1, l: '🗝️ Holz' },
  { w: 5, kb: 1, l: '🗝️ Blau' }, { w: 2, ke: 1, l: '🗝️ Episch' },
];

// ---- reine Rechenfunktionen (Server + Anzeige) ----
export const levelOf = xp => Math.min(30, 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 50)));
export const xpForLevel = l => (l - 1) * (l - 1) * 50;
export const teamSlots = lvl => Math.min(6, 3 + Math.floor((lvl - 1) / 4));
export const expSlots = lvl => 1 + (lvl >= 6 ? 1 : 0) + (lvl >= 12 ? 1 : 0);
export const lvlMult = l => 1 + 0.2 * (l - 1);
export const catRate = (score, lvl) => Math.round((score * 1.2 + 6) * lvlMult(lvl));
export const upgradeCost = (tier, lvl) => Math.ceil(RAR[RARITIES[tier]].up * Math.pow(lvl, 1.3));
export const recycleValue = score => Math.round(score * 0.35) + 2;
export const decayed = (v, t, now, rate) => Math.max(0, Math.min(100, v - ((now - t) / 3600000) * rate));
export const moodOf = (food, fun) => Math.round((food + fun) / 2);
export const dayKey = ms => new Date(ms + 3600000).toISOString().slice(0, 10); // UTC+1
export const catPower = (score, lvl) => Math.round(score * (1 + 0.1 * (lvl - 1)));
export const power = cats => cats.reduce((s, c) => s + catPower(c.score, c.lvl), 0);
export const MARKET_FEE = 0.05;
export const ADMIN_ID = 8979248747;

// Einnahmen zwischen t0 und t1 (Laune wird über den Zeitraum mitgerechnet, daher sinken Einnahmen nie rückwirkend)
export function accrue(team, t0, t1) {
  if (t1 <= t0) return 0;
  const N = 12, dt = (t1 - t0) / N;
  let sum = 0;
  for (const c of team) {
    const r = catRate(c.score, c.lvl);
    for (let i = 0; i < N; i++) {
      const tau = Math.max(t0 + dt * (i + 0.5), c.t);
      const mood = moodOf(decayed(c.food, c.t, tau, DECAY.food), decayed(c.fun, c.t, tau, DECAY.fun));
      sum += r * (dt / 3600000) * (0.5 + 0.5 * mood / 100);
    }
  }
  return sum;
}
