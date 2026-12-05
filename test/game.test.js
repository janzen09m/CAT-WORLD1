import { test, expect } from 'bun:test';
import worker from '../src/worker.js';
import { makeD1 } from './d1mock.js';
import { CATS, CHESTS, RARITIES, levelOf, upgradeCost, catRate } from '../src/shared.js';

const env = { DB: makeD1(), DEV: '1' };
const call = async (path, body, uid = 111) => {
  const r = await worker.fetch(new Request('https://x.test/api/' + path, { method: body ? 'POST' : 'GET', headers: { 'x-dev': String(uid), 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }), env);
  return { status: r.status, j: await r.json() };
};

test('Daten: Katalog & Wahrscheinlichkeiten', () => {
  expect(CATS.length).toBe(48);
  expect(new Set(CATS.map(c => c.id)).size).toBe(48);
  for (const r of RARITIES) expect(CATS.filter(c => c.r === r).length).toBeGreaterThan(0);
  for (const c of Object.values(CHESTS)) expect(Object.values(c.odds).reduce((a, b) => a + b, 0)).toBe(100);
});

test('Neuer Spieler bekommt Startpaket', async () => {
  const { j } = await call('me');
  expect(j.p.coins).toBe(500); expect(j.cats.length).toBe(1); expect(j.cats[0].team).toBe(true);
  expect(j.p.dailyReady).toBe(true); expect(j.quests.length).toBe(4);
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
  expect((await call('care', { cid: 1, act: 'feed' })).status).toBe(200); // 70 -> 100
  expect((await call('care', { cid: 1, act: 'feed' })).status).toBe(400); // satt
  expect((await call('care', { cid: 1, act: 'play' })).status).toBe(200);
  expect((await call('care', { cid: 1, act: 'play' })).status).toBe(400); // Cooldown
});

test('Truhen: Schlüssel, Duplikate, Pity', async () => {
  let r = await call('chest', { id: 'wooden', pay: 'key', n: 1 });
  expect(r.j.res.length).toBe(1);
  expect(r.j.state.p.kw).toBe(1);
  r = await call('chest', { id: 'wooden', pay: 'key', n: 5 });
  expect(r.status).toBe(400); // nur 1 Schlüssel
  env.DB._db.run('UPDATE players SET coins=1000000, kw=0 WHERE id=111');
  let epicSeen = 0;
  for (let i = 0; i < 12; i++) { const x = await call('chest', { id: 'blue', pay: 'coins', n: 1 }); if (RARITIES.indexOf(CATS[x.j.res[0].cid - 1].r) >= 3) epicSeen++; }
  expect(epicSeen).toBeGreaterThanOrEqual(1); // Pity greift spätestens bei 10
  const x5 = await call('chest', { id: 'legendary', pay: 'coins', n: 5 });
  expect(x5.j.res.length).toBe(5);
  expect(x5.j.state.cats.length).toBeGreaterThan(3);
});

test('Upgrade, Team, Expedition', async () => {
  env.DB._db.run('UPDATE players SET shards=1000, xp=3000 WHERE id=111');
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
  expect(t.list.length).toBe(2); expect(t.rank).toBe(1);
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
