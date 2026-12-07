import { test, expect } from 'bun:test';
import worker from '../src/worker.js';
import { makeD1 } from './d1mock.js';
import { CHESTS, RARITIES, CHEST_ODDS, GENES, SLOTS, rollGenes, scoreOf, tierOfScore, genesOf, ADMIN_ID } from '../src/shared.js';

const env = { DB: makeD1(), DEV: '1', ADMIN_ID: '999' };
const call = async (path, body, uid = 111) => {
  const r = await worker.fetch(new Request('https://x.test/api/' + path, { method: body ? 'POST' : 'GET', headers: { 'x-dev': String(uid), 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }), env);
  return { status: r.status, j: await r.json() };
};

test('Daten: Gene, Wertung, Truhen-Chancen', () => {
  for (const s of SLOTS) expect(GENES[s].list.length).toBeGreaterThan(3);
  for (const o of Object.values(CHEST_ODDS)) expect(Math.round(o.reduce((a, b) => a + b, 0))).toBe(100);
  const g = rollGenes(1); expect(scoreOf(g)).toBeGreaterThan(0);
  expect(tierOfScore(0)).toBe(0); expect(tierOfScore(10000)).toBe(5);
  expect(ADMIN_ID).toBe(8979248747);
});

test('Neuer Spieler bekommt Startpaket mit einzigartiger Katze', async () => {
  const { j } = await call('me');
  expect(j.p.coins).toBe(500); expect(j.cats.length).toBe(1); expect(j.cats[0].team).toBe(true);
  expect(j.cats[0].g.split('.').length).toBe(7);
  expect(j.p.admin).toBe(false);
});

test('Ungültige Auth wird abgelehnt', async () => {
  const r = await worker.fetch(new Request('https://x.test/api/me'), { DB: env.DB, BOT_TOKEN: 'abc' });
  expect(r.status).toBe(401);
  const r2 = await worker.fetch(new Request('https://x.test/api/me'), { DB: env.DB });
  expect(r2.status).toBe(503);
});

test('Einsammeln & Pflege', async () => {
  env.DB._db.run('UPDATE players SET income_t=income_t-7200000 WHERE id=111');
  const me = (await call('me')).j;
  expect(me.inc.pending).toBeGreaterThan(10);
  const c = await call('collect', {});
  expect(c.j.state.p.coins).toBeGreaterThan(500);
  expect((await call('collect', {})).status).toBe(400);
  expect((await call('care', { cid: 1, act: 'feed' })).status).toBe(200);
  expect((await call('care', { cid: 1, act: 'feed' })).status).toBe(400);
  expect((await call('care', { cid: 1, act: 'play' })).status).toBe(200);
  expect((await call('care', { cid: 1, act: 'play' })).status).toBe(400);
});

test('Coins gehen beim Team-Wechsel nicht verloren', async () => {
  env.DB._db.run('UPDATE players SET income_t=income_t-7200000 WHERE id=111');
  const before = (await call('me')).j.inc.pending;
  expect(before).toBeGreaterThan(0);
  await call('team', { cid: 1, on: false });
  const mid = (await call('me')).j.inc.pending;
  expect(mid).toBeGreaterThanOrEqual(before);
  await call('team', { cid: 1, on: true });
  const after = (await call('me')).j.inc.pending;
  expect(after).toBeGreaterThanOrEqual(before);
  await call('collect', {});
});

test('Truhen erzeugen einzigartige Katzen, Pity greift', async () => {
  env.DB._db.run('UPDATE players SET coins=100000000, kw=3 WHERE id=111');
  let r = await call('chest', { id: 'wooden', pay: 'key', n: 1 });
  expect(r.j.res.length).toBe(1);
  expect((await call('chest', { id: 'wooden', pay: 'key', n: 5 })).status).toBe(400);
  let epic = 0;
  for (let i = 0; i < 12; i++) { const x = await call('chest', { id: 'blue', pay: 'coins', n: 1 }); if (x.j.res[0].ti >= 3) epic++; }
  expect(epic).toBeGreaterThanOrEqual(1);
  const x5 = await call('chest', { id: 'legendary', pay: 'coins', n: 5 });
  expect(x5.j.res.length).toBe(5);
  const all = env.DB._db.query('SELECT gkey FROM cats').all().map(x => x.gkey);
  expect(new Set(all).size).toBe(all.length);
});

test('Upgrade, Team, Expedition', async () => {
  env.DB._db.run('UPDATE players SET shards=100000, xp=3000 WHERE id=111');
  const s = (await call('upgrade', { cid: 1 })).j.state;
  expect(s.cats.find(c => c.cid === 1).lvl).toBe(2);
  const other = s.cats.find(c => c.cid !== 1);
  expect((await call('team', { cid: other.cid, on: true })).status).toBe(200);
  const e = await call('exp/start', { cid: 1, h: 1 });
  expect(e.j.state.exp.length).toBe(1);
  expect((await call('exp/claim', { slot: 0 })).status).toBe(400);
  env.DB._db.run('UPDATE exped SET start=start-7200000');
  const cl = await call('exp/claim', { slot: 0 });
  expect(cl.j.reward.coins).toBeGreaterThan(0);
});

test('Markt: verkaufen, kaufen mit Gebühr, Schutz', async () => {
  await call('me', null, 222);
  env.DB._db.run('UPDATE players SET coins=100000 WHERE id=222');
  const mine = (await call('me')).j.cats.find(c => !c.team && c.cid !== 1);
  expect((await call('market/sell', { cid: mine.cid, price: 5 })).status).toBe(400);
  expect((await call('market/sell', { cid: mine.cid, price: 1000 }, 222)).status).toBe(400); // gehört nicht 222
  expect((await call('market/sell', { cid: mine.cid, price: 1000 })).status).toBe(200);
  expect((await call('market/buy', { cid: mine.cid })).status).toBe(400); // eigene
  const sellerBefore = (await call('me')).j.p.coins;
  const b = await call('market/buy', { cid: mine.cid }, 222);
  expect(b.status).toBe(200);
  expect(b.j.state.cats.some(c => c.cid === mine.cid)).toBe(true);
  expect((await call('me')).j.p.coins).toBe(sellerBefore + 950);
  expect((await call('market/buy', { cid: mine.cid }, 222)).status).toBe(400);
  const info = (await call('cat/info', { cid: mine.cid })).j;
  expect(info.owner.name).toBeTruthy(); expect(info.alive).toBeGreaterThan(1);
});

test('Tausch: Angebot, Annahme, ungültig', async () => {
  const a = (await call('me')).j.cats.find(c => !c.team);
  const b = (await call('me', null, 222)).j.cats[0];
  expect((await call('trade/offer', { to: 222, give: a.cid, want: 9999 })).status).toBe(400);
  expect((await call('trade/offer', { to: 222, give: a.cid, want: b.cid })).status).toBe(200);
  const list = (await call('trade/list', {}, 222)).j.list;
  expect(list.length).toBe(1);
  expect((await call('trade/accept', { id: list[0].id })).status).toBe(400); // nicht der Empfänger
  expect((await call('trade/accept', { id: list[0].id }, 222)).status).toBe(200);
  expect((await call('me')).j.cats.some(c => c.cid === b.cid)).toBe(true);
  expect((await call('me', null, 222)).j.cats.some(c => c.cid === a.cid)).toBe(true);
});

test('Admin: nur Admin, Sperre, Rundnachricht', async () => {
  await call('me', null, 999);
  expect((await call('admin/stats', {}, 111)).status).toBe(403);
  const st = (await call('admin/stats', {}, 999)).j;
  expect(st.users).toBeGreaterThanOrEqual(3);
  const us = (await call('admin/users', { q: '' }, 999)).j;
  expect(us.total).toBe(st.users);
  expect((await call('admin/block', { id: 222, on: true }, 999)).status).toBe(200);
  expect((await call('me', null, 222)).status).toBe(403);
  await call('admin/block', { id: 222, on: false }, 999);
  expect((await call('me', null, 222)).status).toBe(200);
  const before = (await call('me', null, 222)).j.p.coins;
  expect((await call('admin/gift', { id: 222, amount: 500 }, 111)).status).toBe(403);
  expect((await call('admin/gift', { id: 222, amount: -5 }, 999)).status).toBe(400);
  expect((await call('admin/gift', { id: 222, amount: 500 }, 999)).status).toBe(200);
  expect((await call('me', null, 222)).j.p.coins).toBe(before + 500);
  const real = globalThis.fetch; let n = 0;
  globalThis.fetch = async () => { n++; return new Response(JSON.stringify({ ok: true })); };
  const e2 = { ...env, BOT_TOKEN: 'x:y' }; env.BOT_TOKEN = 'x:y';
  const bc = (await call('admin/broadcast/start', { text: 'Hallo alle' }, 999)).j;
  let r; let guard = 0; do { r = (await call("admin/broadcast/step", { id: bc.id }, 999)).j; } while (!r.done && ++guard < 20);
  globalThis.fetch = real; delete env.BOT_TOKEN;
  expect(r.sent).toBe(bc.total); expect(n).toBe(bc.total);
});

test('Tagesbonus, Rad, Aufgaben', async () => {
  const d = await call('daily', {});
  expect(d.j.streak).toBe(1);
  expect((await call('daily', {})).status).toBe(400);
  const w = await call('wheel', {});
  expect(w.j.idx).toBeGreaterThanOrEqual(0);
  expect((await call('wheel', {})).status).toBe(400);
  const q = (await call('me')).j.quests;
  const done = q.find(x => x.p >= 1);
  if (done) { const c = await call('quest/claim', { k: done.k }); expect([200, 400]).toContain(c.status); }
  expect((await call('quest/claim', { k: 'nope' })).status).toBe(400);
});

test('Minispiele: Plausibilitätsprüfung', async () => {
  const s = (await call('mg/start', { g: 'fish' })).j;
  expect((await call('mg/finish', { tok: s.tok, score: 50 })).status).toBe(400); // zu schnell
  const s2 = (await call('mg/start', { g: 'fish' })).j;
  env.DB._db.run(`UPDATE players SET mg=json_set(mg,'$.t',json_extract(mg,'$.t')-31000) WHERE id=111`);
  expect((await call('mg/finish', { tok: s2.tok, score: 9999 })).status).toBe(400);
  const s3 = (await call('mg/start', { g: 'fish' })).j;
  env.DB._db.run(`UPDATE players SET mg=json_set(mg,'$.t',json_extract(mg,'$.t')-31000) WHERE id=111`);
  const f = await call('mg/finish', { tok: s3.tok, score: 40 });
  expect(f.j.coins).toBe(120);
  expect((await call('mg/finish', { tok: s3.tok, score: 40 })).status).toBe(400); // Token nur einmal
});

test('Rangliste, Umbenennen, Schlüsselkauf', async () => {
  await call('me', null, 222);
  const t = (await call('top')).j;
  expect(t.list.length).toBeGreaterThanOrEqual(2);
  expect((await call('rename', { name: 'A' })).status).toBe(400);
  expect((await call('rename', { name: 'Miez<b>' })).status).toBe(200);
  env.DB._db.run('UPDATE players SET shards=500 WHERE id=111');
  expect((await call('buykey', { k: 'kb' })).j.state.p.kb).toBeGreaterThan(0);
});

test('Gesundheit & Seite', async () => {
  const h = await (await worker.fetch(new Request('https://x.test/health'), env)).json();
  expect(h.ok).toBe(true);
  const page = await worker.fetch(new Request('https://x.test/'), env);
  expect((await page.text()).includes('Cat World')).toBe(true);
});

test('Bot-Webhook /start (ohne Netz)', async () => {
  const real = globalThis.fetch; const sent = [];
  globalThis.fetch = async (u, o) => { sent.push([String(u), o && o.body]); return new Response(JSON.stringify({ ok: true, result: { username: 'testbot' } })); };
  const e2 = { DB: env.DB, BOT_TOKEN: '123:abc' };
  const secret = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('123:abc')))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 48);
  const post = (body, sec) => worker.fetch(new Request('https://x.test/tg', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': sec, 'content-type': 'application/json' }, body: JSON.stringify(body) }), e2);
  expect((await post({}, 'falsch')).status).toBe(403);
  await post({ message: { text: '/start ref_111', chat: { id: 333, type: 'private' }, from: { id: 333, first_name: 'Neu' } } }, secret);
  globalThis.fetch = real;
  expect(sent.some(([u, b]) => u.includes('sendMessage') && b.includes('web_app'))).toBe(true);
  const me = (await call('me', null, 333)).j;
  expect(me.p.kb).toBe(2); expect(me.p.coins).toBe(800);
  const ref = (await call('me', null, 111)).j; expect(ref.p.kb).toBeGreaterThan(0);
});
