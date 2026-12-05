// Gemeinsame Spieldaten: werden von Worker (Server) UND Client benutzt.

export const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
export const RAR = {
  common:    { name: 'Gewöhnlich',   color: '#9AA8BC', rate: 12,  dup: 3,   up: 4,   pts: 1 },
  uncommon:  { name: 'Ungewöhnlich', color: '#34D399', rate: 25,  dup: 8,   up: 8,   pts: 3 },
  rare:      { name: 'Selten',       color: '#60A5FA', rate: 55,  dup: 20,  up: 16,  pts: 8 },
  epic:      { name: 'Episch',       color: '#A78BFA', rate: 130, dup: 50,  up: 35,  pts: 20 },
  legendary: { name: 'Legendär',     color: '#FBBF24', rate: 320, dup: 150, up: 80,  pts: 60 },
  mythic:    { name: 'Mythisch',     color: '#F472B6', rate: 800, dup: 500, up: 200, pts: 200 },
};

// f=Fell, g=Zweitfarbe/Bauch, p=Muster, pc=Musterfarbe, e=Augenfarbe, a=Accessoire
const C = (n, r, f, p, e, a = 'none', g, pc) => ({ n, r, f, p, e, a, g, pc });
export const CATS = [
  // Gewöhnlich
  C('Schneeflöckchen', 'common', '#F4F7FB', 'solid', '#5BA7F7'),
  C('Mohrle', 'common', '#46506A', 'solid', '#FBBF24'),
  C('Karamell', 'common', '#F2A33A', 'solid', '#4CAF50'),
  C('Tigerli', 'common', '#F2A33A', 'stripes', '#8BC34A', 'none', '#FFE3B0', '#B5651D'),
  C('Grauchen', 'common', '#A3AFC2', 'stripes', '#F5A524', 'none', '#E6EBF2', '#6B7891'),
  C('Nebelchen', 'common', '#7C8AA5', 'solid', '#34D399'),
  C('Pünktchen', 'common', '#F4F7FB', 'spots', '#FBBF24', 'none', '#FFFFFF', '#2B3248'),
  C('Frack', 'common', '#2B3248', 'tuxedo', '#FBBF24', 'none', '#FFFFFF'),
  C('Keks', 'common', '#D9A66B', 'solid', '#8B5A2B', 'none', '#F6DDB8'),
  C('Wölkchen', 'common', '#D5DEEB', 'solid', '#38BDF8', 'none', '#FFFFFF'),
  // Ungewöhnlich
  C('Siam-Prinz', 'uncommon', '#F3E3C8', 'siamese', '#3B82F6', 'none', '#FFF6E8', '#5B4636'),
  C('Ginger-Fee', 'uncommon', '#F68B3C', 'stripes', '#22C55E', 'bow', '#FFD9B0', '#C2570C'),
  C('Brillenkater', 'uncommon', '#8A94A8', 'solid', '#F59E0B', 'glasses', '#D5DAE4'),
  C('Glückskatze', 'uncommon', '#FFFFFF', 'calico', '#F59E0B', 'none', '#FFFFFF', '#F2873A'),
  C('Pfirsich', 'uncommon', '#FFC4A3', 'solid', '#E0527A', 'flower', '#FFE8D9'),
  C('Mitternacht', 'uncommon', '#2A2F45', 'solid', '#A3E635', 'scarf', '#3B4260'),
  C('Minzi', 'uncommon', '#A7F0D2', 'solid', '#0EA5A5', 'none', '#E8FFF5'),
  C('Schleifchen', 'uncommon', '#FFD6E8', 'solid', '#C026D3', 'bow', '#FFF0F7'),
  C('Sonnenschein', 'uncommon', '#FFE066', 'stripes', '#F97316', 'none', '#FFF5BF', '#E0A800'),
  C('Waldgeist', 'uncommon', '#7CC38F', 'spots', '#FDE047', 'flower', '#D2F2DA', '#3E8E5A'),
  // Selten
  C('Kapitän Pelz', 'rare', '#9B6B43', 'stripes', '#38BDF8', 'pirate', '#E8CFAE', '#5E3A1E'),
  C('Ninja Nami', 'rare', '#1F2437', 'solid', '#EF4444', 'ninja', '#343B57'),
  C('DJ Kai', 'rare', '#FDE7F3', 'solid', '#8B5CF6', 'headphones', '#FFFFFF'),
  C('Zuckerwatte', 'rare', '#FFB3E6', 'solid', '#60A5FA', 'bow', '#B8E0FF'),
  C('Saphir', 'rare', '#4C7DF0', 'solid', '#FDE047', 'none', '#BBD0FF'),
  C('Rubin', 'rare', '#E5484D', 'solid', '#FDE047', 'none', '#FFC9CB'),
  C('Schneeleopard', 'rare', '#E3E9F3', 'spots', '#38BDF8', 'none', '#FFFFFF', '#59647E'),
  C('Koi', 'rare', '#FFFFFF', 'calico', '#0EA5E9', 'none', '#FFFFFF', '#FF6B2C'),
  C('Bambus-Panda', 'rare', '#FFFFFF', 'panda', '#2B3248', 'none', '#FFFFFF', '#1F2437'),
  C('Cyber-Kater', 'rare', '#AEB9CE', 'robot', '#22D3EE', 'headphones', '#E4EAF5', '#5F6B85'),
  // Episch
  C('Merlin', 'epic', '#7C5CFF', 'stars', '#FDE047', 'wizard', '#C9BBFF', '#FFFFFF'),
  C('Astro-Kat', 'epic', '#F4F7FB', 'solid', '#38BDF8', 'astro', '#FFFFFF'),
  C('Löwenherz', 'epic', '#C8CFDD', 'solid', '#F59E0B', 'knight', '#F4F7FB'),
  C('Eisprinzessin', 'epic', '#BFE9FF', 'stars', '#2563EB', 'crown', '#F0FBFF', '#FFFFFF'),
  C('Vulkan', 'epic', '#F25A2A', 'stripes', '#FDE047', 'none', '#FFB067', '#7F1D1D'),
  C('Blitz', 'epic', '#FFD93D', 'stripes', '#2563EB', 'none', '#FFF3B0', '#8A6A00'),
  C('Galaxia', 'epic', '#3B2A8F', 'cosmic', '#F0ABFC', 'none', '#6C54D6', '#FFFFFF'),
  C('Sakura', 'epic', '#FFC2D9', 'spots', '#E11D74', 'flower', '#FFF0F6', '#FF8DB8'),
  // Legendär
  C('König Leo', 'legendary', '#F5B93A', 'stripes', '#7C2D12', 'crown', '#FFE9A8', '#B7791F'),
  C('Engelchen', 'legendary', '#FFFFFF', 'solid', '#38BDF8', 'halo', '#FFF8E1'),
  C('Phönix', 'legendary', '#FF7A1A', 'stripes', '#FFE600', 'halo', '#FFD166', '#D62828'),
  C('Nebula-Königin', 'legendary', '#4A2FBF', 'cosmic', '#FF8AD8', 'crown', '#8A6CFF', '#FFFFFF'),
  C('Jade-Drache', 'legendary', '#34C98B', 'stripes', '#FDE047', 'horns', '#C4F5E0', '#0F7B52'),
  C('Mondgöttin', 'legendary', '#DDE6FF', 'stars', '#6366F1', 'halo', '#FFFFFF', '#8B9BFF'),
  // Mythisch
  C('Weltenwächter', 'mythic', '#1B2150', 'cosmic', '#5EEAD4', 'knight', '#3A4496', '#FFFFFF'),
  C('Regenbogen-Orakel', 'mythic', '#FF8ADF', 'rainbow', '#FFFFFF', 'wizard', '#7AD7FF'),
  C('Kosmos-Kaiser', 'mythic', '#2A0F6B', 'cosmic', '#FFD700', 'crown', '#7B2CBF', '#FFE066'),
  C('Goldene Sphinx', 'mythic', '#F6C945', 'stripes', '#0EA5E9', 'crown', '#FFF0B0', '#B8860B'),
].map((c, i) => ({ ...c, id: i + 1 }));

export const CAT_BY_ID = Object.fromEntries(CATS.map(c => [c.id, c]));

export const CHESTS = {
  wooden:    { id: 'wooden',    name: 'Holztruhe',       key: 'kw', price: 250,   color: '#C27B3A', odds: { common: 65, uncommon: 28, rare: 7 } },
  blue:      { id: 'blue',      name: 'Saphirtruhe',     key: 'kb', price: 900,   color: '#3B82F6', odds: { common: 20, uncommon: 45, rare: 28, epic: 7 } },
  epic:      { id: 'epic',      name: 'Arkane Truhe',    key: 'ke', price: 3500,  color: '#8B5CF6', odds: { uncommon: 20, rare: 50, epic: 25, legendary: 5 } },
  legendary: { id: 'legendary', name: 'Legendäre Truhe', key: 'kl', price: 12000, color: '#F59E0B', odds: { rare: 30, epic: 45, legendary: 22, mythic: 3 } },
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
export const catRate = (cid, lvl) => Math.round(RAR[CAT_BY_ID[cid].r].rate * lvlMult(lvl));
export const upgradeCost = (cid, lvl) => Math.ceil(RAR[CAT_BY_ID[cid].r].up * Math.pow(lvl, 1.3));
export const decayed = (v, t, now, rate) => Math.max(0, Math.min(100, v - ((now - t) / 3600000) * rate));
export const moodOf = (food, fun) => Math.round((food + fun) / 2);
export const dayKey = ms => new Date(ms + 3600000).toISOString().slice(0, 10); // UTC+1
export const power = cats => cats.reduce((s, c) => s + RAR[CAT_BY_ID[c.cid].r].pts * c.lvl, 0);
