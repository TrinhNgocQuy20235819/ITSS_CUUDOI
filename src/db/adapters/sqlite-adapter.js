const fs = require('node:fs');
const path = require('node:path');
const { createBaseSqlAdapter } = require('./base-sql-adapter');

const SQLITE_DDL = [
  `CREATE TABLE IF NOT EXISTS restaurants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    category TEXT NOT NULL,
    distance_meters INTEGER NOT NULL,
    walk_minutes INTEGER NOT NULL,
    crowd_status TEXT NOT NULL,
    eta_minutes INTEGER NOT NULL,
    hygiene_score REAL NOT NULL,
    review_count INTEGER NOT NULL DEFAULT 0,
    trust_badges TEXT NOT NULL,
    portion_note TEXT NOT NULL DEFAULT '',
    data_source TEXT NOT NULL DEFAULT '',
    eta_updated_at TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    google_place_id TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS menus (
    id TEXT PRIMARY KEY,
    restaurant_id TEXT NOT NULL,
    dish_name TEXT NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL,
    prep_minutes INTEGER NOT NULL,
    is_peak_combo INTEGER NOT NULL DEFAULT 1,
    combo_includes TEXT NOT NULL DEFAULT '',
    is_best_seller INTEGER NOT NULL DEFAULT 0,
    is_addon INTEGER NOT NULL DEFAULT 0,
    image_url TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    student_id TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 50,
    auth_provider TEXT NOT NULL DEFAULT 'password',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    order_code TEXT NOT NULL,
    user_id TEXT,
    restaurant_id TEXT NOT NULL,
    dish_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    items_json TEXT NOT NULL,
    total_price INTEGER NOT NULL,
    arrival_minutes INTEGER NOT NULL,
    payment_method TEXT NOT NULL DEFAULT 'cash',
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    receipt_code TEXT NOT NULL DEFAULT '',
    paid_at TEXT NOT NULL DEFAULT '',
    voucher_discount INTEGER NOT NULL DEFAULT 0,
    building TEXT NOT NULL DEFAULT 'library_tqb',
    customer_note TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'received',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    restaurant_id TEXT NOT NULL,
    user_id TEXT,
    author_name TEXT NOT NULL,
    author_mssv TEXT NOT NULL DEFAULT '',
    rating REAL NOT NULL,
    hygiene_rating REAL NOT NULL DEFAULT 5,
    actual_wait_minutes INTEGER NOT NULL DEFAULT 5,
    comment TEXT NOT NULL,
    image_url TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT ''
  )`
];

const MIGRATION_ALTERS = [
  "ALTER TABLE restaurants ADD COLUMN portion_note TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE restaurants ADD COLUMN data_source TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE restaurants ADD COLUMN eta_updated_at TEXT NOT NULL DEFAULT ''",
  'ALTER TABLE menus ADD COLUMN is_addon INTEGER NOT NULL DEFAULT 0',
  'ALTER TABLE users ADD COLUMN points INTEGER NOT NULL DEFAULT 50',
  "ALTER TABLE users ADD COLUMN auth_provider TEXT NOT NULL DEFAULT 'password'",
  "ALTER TABLE orders ADD COLUMN receipt_code TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE orders ADD COLUMN paid_at TEXT NOT NULL DEFAULT ''",
  'ALTER TABLE orders ADD COLUMN voucher_discount INTEGER NOT NULL DEFAULT 0',
  "ALTER TABLE orders ADD COLUMN building TEXT NOT NULL DEFAULT 'library_tqb'"
];

function createSqliteAdapter(dbPath) {
  const modName = 'node:' + 'sqlite';
  const sqliteMod = require(modName);
  let db = null;

  const driver = {
    client: 'sqlite',
    async init() {
      if (db) return;
      if (dbPath !== ':memory:') {
        fs.mkdirSync(path.dirname(dbPath), { recursive: true });
      }
      db = new sqliteMod.DatabaseSync(dbPath);
      db.exec('PRAGMA journal_mode = WAL;');
      for (const ddl of SQLITE_DDL) {
        db.exec(ddl);
      }
      // Smoothly migrate any pre-existing Phase 2 SQLite DB on disk
      for (const alterSql of MIGRATION_ALTERS) {
        try {
          db.exec(alterSql);
        } catch {
          // Column already exists
        }
      }
    },
    async all(sql, params = []) {
      return db.prepare(sql).all(...params);
    },
    async get(sql, params = []) {
      return db.prepare(sql).get(...params) || null;
    },
    async run(sql, params = []) {
      return db.prepare(sql).run(...params);
    },
    async insertIgnore(table, row) {
      const cols = Object.keys(row);
      const placeholders = cols.map(() => '?').join(', ');
      const sql = `INSERT OR IGNORE INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`;
      const info = db.prepare(sql).run(...cols.map((c) => row[c]));
      return info.changes > 0;
    },
    async close() {
      if (db && typeof db.close === 'function') {
        db.close();
        db = null;
      }
    }
  };

  return createBaseSqlAdapter(driver);
}

module.exports = { createSqliteAdapter };
