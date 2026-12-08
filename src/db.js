const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { SEED_RESTAURANTS, HUST_CENTER } = require('./seed');

const DB_DIR = path.join(__dirname, '..', 'db');
const DB_PATH = path.join(DB_DIR, 'hust_lunch.db');

const BADGE_LABELS = {
  clean: 'Quán sạch sẽ',
  under_5min: 'Lên món <5p',
  hust_favorite: 'SV HUST hay ăn'
};

let dbInstance = null;

function getDb() {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA foreign_keys = ON;');

  // 3 bảng dữ liệu chính theo Sheet MVP(Phase2)開発進捗管理シート (No.3)
  db.exec(`
    CREATE TABLE IF NOT EXISTS restaurants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('com', 'bun_pho', 'fast_food')),
      distance_meters INTEGER NOT NULL DEFAULT 200,
      walk_minutes INTEGER NOT NULL DEFAULT 3,
      crowd_status TEXT NOT NULL DEFAULT 'empty' CHECK (crowd_status IN ('empty', 'medium', 'crowded')),
      eta_minutes INTEGER NOT NULL DEFAULT 4,
      hygiene_score REAL NOT NULL DEFAULT 4.5,
      review_count INTEGER NOT NULL DEFAULT 100,
      trust_badges TEXT NOT NULL DEFAULT '[]',
      image_url TEXT NOT NULL DEFAULT '',
      lat REAL NOT NULL DEFAULT 21.0046,
      lng REAL NOT NULL DEFAULT 105.8431,
      google_place_id TEXT DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS menus (
      id TEXT PRIMARY KEY,
      restaurant_id TEXT NOT NULL,
      dish_name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL,
      prep_minutes INTEGER NOT NULL DEFAULT 3,
      is_peak_combo INTEGER NOT NULL DEFAULT 1,
      combo_includes TEXT NOT NULL DEFAULT '',
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      image_url TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      student_id TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_code TEXT NOT NULL,
      user_id TEXT DEFAULT NULL,
      restaurant_id TEXT NOT NULL,
      dish_id TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      items_json TEXT NOT NULL DEFAULT '[]',
      total_price INTEGER NOT NULL DEFAULT 0,
      arrival_minutes INTEGER NOT NULL DEFAULT 5,
      payment_method TEXT NOT NULL DEFAULT 'cash',
      payment_status TEXT NOT NULL DEFAULT 'unpaid',
      customer_note TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'preparing', 'ready')),
      created_at TEXT NOT NULL,
      FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
    );
  `);

  // Migration an toàn nếu db/hust_lunch.db đã được tạo từ trước
  const orderCols = db.prepare('PRAGMA table_info(orders)').all().map((c) => c.name);
  if (!orderCols.includes('user_id')) {
    db.exec('ALTER TABLE orders ADD COLUMN user_id TEXT DEFAULT NULL;');
  }
  if (!orderCols.includes('payment_status')) {
    db.exec("ALTER TABLE orders ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid';");
  }

  seedIfEmpty(db);
  seedDemoUser(db);
  dbInstance = db;
  return db;
}

function seedIfEmpty(db) {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM restaurants').get();
  if (countRow && countRow.cnt > 0) return;

  const insertRestaurant = db.prepare(`
    INSERT INTO restaurants (
      id, name, address, category, distance_meters, walk_minutes,
      crowd_status, eta_minutes, hygiene_score, review_count,
      trust_badges, image_url, lat, lng, google_place_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMenu = db.prepare(`
    INSERT INTO menus (
      id, restaurant_id, dish_name, description, price, prep_minutes,
      is_peak_combo, combo_includes, is_best_seller, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const r of SEED_RESTAURANTS) {
    insertRestaurant.run(
      r.id,
      r.name,
      r.address,
      r.category,
      r.distance_meters,
      r.walk_minutes,
      r.crowd_status,
      r.eta_minutes,
      r.hygiene_score,
      r.review_count,
      JSON.stringify(r.trust_badges),
      r.image_url,
      r.lat,
      r.lng,
      r.google_place_id || null
    );

    for (const m of r.menus) {
      insertMenu.run(
        m.id,
        r.id,
        m.dish_name,
        m.description || '',
        m.price,
        m.prep_minutes,
        m.is_peak_combo ? 1 : 0,
        m.combo_includes || '',
        m.is_best_seller ? 1 : 0,
        m.image_url || r.image_url
      );
    }
  }
}

function hashPassword(password) {
  const salt = 'hust-lunch-2026';
  return crypto.scryptSync(String(password), salt, 32).toString('hex');
}

function seedDemoUser(db) {
  const cnt = db.prepare('SELECT COUNT(*) AS cnt FROM users').get();
  if (cnt && cnt.cnt > 0) return;
  db.prepare(`
    INSERT INTO users (id, full_name, student_id, email, phone, password_hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    'user-demo-hust',
    'Nguyễn Minh Đức',
    '20220001',
    'sv.hust@sis.hust.edu.vn',
    '0987654321',
    hashPassword('123456'),
    new Date().toISOString()
  );
}

function formatRestaurantRow(row, db) {
  if (!row) return null;
  const badges = safeParseJson(row.trust_badges, []);
  const bestSeller = db
    .prepare('SELECT * FROM menus WHERE restaurant_id = ? ORDER BY is_best_seller DESC, prep_minutes ASC LIMIT 1')
    .get(row.id);

  return {
    id: row.id,
    name: row.name,
    address: row.address,
    category: row.category,
    distance_meters: row.distance_meters,
    walk_minutes: row.walk_minutes,
    crowd_status: row.crowd_status,
    eta_minutes: row.eta_minutes,
    is_overloaded: row.eta_minutes > 15,
    hygiene_score: row.hygiene_score,
    review_count: row.review_count,
    trust_badges: badges,
    trust_badges_vi: badges.map((b) => ({
      code: b,
      label: BADGE_LABELS[b] || b
    })),
    image_url: row.image_url,
    lat: row.lat,
    lng: row.lng,
    google_place_id: row.google_place_id,
    google_maps_url: `https://www.google.com/maps/dir/?api=1&origin=${HUST_CENTER.lat},${HUST_CENTER.lng}&destination=${row.lat},${row.lng}&travelmode=walking`,
    best_seller: bestSeller ? formatMenuRow(bestSeller) : null
  };
}

function formatMenuRow(m) {
  return {
    id: m.id,
    restaurant_id: m.restaurant_id,
    dish_name: m.dish_name,
    description: m.description,
    price: m.price,
    prep_minutes: m.prep_minutes,
    is_peak_combo: Boolean(m.is_peak_combo),
    combo_includes: m.combo_includes,
    is_best_seller: Boolean(m.is_best_seller),
    image_url: m.image_url
  };
}

function safeParseJson(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

module.exports = {
  getDb,
  hashPassword,
  formatRestaurantRow,
  formatMenuRow,
  BADGE_LABELS,
  HUST_CENTER
};
