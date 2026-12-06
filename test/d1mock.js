// Minimale D1-Attrappe auf bun:sqlite (gleiche API: prepare/bind/first/all/run/batch)
import { Database } from 'bun:sqlite';
export function makeD1() {
  const db = new Database(':memory:');
  const mk = (sql, args = []) => ({
    bind: (...a) => mk(sql, a),
    first: async () => db.query(sql).get(...args) ?? null,
    all: async () => ({ results: db.query(sql).all(...args) }),
    run: async () => { const r = db.query(sql).run(...args); return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; },
    _run: () => /^\s*SELECT/i.test(sql) ? { results: db.query(sql).all(...args) } : db.query(sql).run(...args),
  });
  return {
    prepare: sql => mk(sql),
    batch: async stmts => { db.exec('BEGIN'); try { const out = stmts.map(s => s._run()); db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; } },
    _db: db,
  };
}
