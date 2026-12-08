const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { SEED_RESTAURANTS, HUST_CENTER } = require('./seed');

const BADGE_LABELS = {
  clean: 'Quán sạch sẽ',
  under_5min: 'Lên món <5p',
  hust_favorite: 'SV HUST hay ăn'
};

function hashPassword(password) {
  const salt = 'hust-lunch-2026';
  return crypto.scryptSync(String(password), salt, 32).toString('hex');
}

function safeParseJson(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function isWritableDir(dir) {
  try {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.accessSync(dir, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function loadSqliteModule() {
  try {
    const modName = 'node:' + 'sqlite';
    return require(modName);
  } catch {
    return null;
  }
}

function formatMenuRow(m) {
  return {
    id: m.id,
    restaurant_id: m.restaurant_id,
    dish_name: m.dish_name,
    description: m.description || '',
    price: m.price,
    prep_minutes: m.prep_minutes,
    is_peak_combo: Boolean(m.is_peak_combo),
    combo_includes: m.combo_includes || '',
    is_best_seller: Boolean(m.is_best_seller),
    image_url: m.image_url || ''
  };
}

function enrichRestaurant(r, bestSeller) {
  const badges = Array.isArray(r.trust_badges) ? r.trust_badges : safeParseJson(r.trust_badges, []);
  return {
    id: r.id,
    name: r.name,
    address: r.address,
    category: r.category,
    distance_meters: r.distance_meters,
    walk_minutes: r.walk_minutes,
    crowd_status: r.crowd_status,
    eta_minutes: r.eta_minutes,
    is_overloaded: r.eta_minutes > 15,
    hygiene_score: r.hygiene_score,
    review_count: r.review_count,
    trust_badges: badges,
    trust_badges_vi: badges.map((b) => ({ code: b, label: BADGE_LABELS[b] || b })),
    image_url: r.image_url,
    lat: r.lat,
    lng: r.lng,
    google_place_id: r.google_place_id || null,
    google_maps_url: `https://www.google.com/maps/dir/?api=1&origin=${HUST_CENTER.lat},${HUST_CENTER.lng}&destination=${r.lat},${r.lng}&travelmode=walking`,
    best_seller: bestSeller ? formatMenuRow(bestSeller) : null
  };
}

// =========================================================================
// ENGINE 1: SQLite Store (Dùng ở Local Node 22.5+ / Node 26)
// =========================================================================
function createSqliteStore(sqliteMod, dbPath) {
  const db = new sqliteMod.DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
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

  const orderCols = db.prepare('PRAGMA table_info(orders)').all().map((c) => c.name);
  if (!orderCols.includes('user_id')) db.exec('ALTER TABLE orders ADD COLUMN user_id TEXT DEFAULT NULL;');
  if (!orderCols.includes('payment_status')) db.exec("ALTER TABLE orders ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid';");

  // Seed restaurants if empty
  if (db.prepare('SELECT COUNT(*) AS cnt FROM restaurants').get().cnt === 0) {
    const insR = db.prepare(`
      INSERT INTO restaurants (id, name, address, category, distance_meters, walk_minutes, crowd_status, eta_minutes, hygiene_score, review_count, trust_badges, image_url, lat, lng, google_place_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insM = db.prepare(`
      INSERT INTO menus (id, restaurant_id, dish_name, description, price, prep_minutes, is_peak_combo, combo_includes, is_best_seller, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of SEED_RESTAURANTS) {
      insR.run(r.id, r.name, r.address, r.category, r.distance_meters, r.walk_minutes, r.crowd_status, r.eta_minutes, r.hygiene_score, r.review_count, JSON.stringify(r.trust_badges), r.image_url, r.lat, r.lng, r.google_place_id || null);
      for (const m of r.menus) {
        insM.run(m.id, r.id, m.dish_name, m.description || '', m.price, m.prep_minutes, m.is_peak_combo ? 1 : 0, m.combo_includes || '', m.is_best_seller ? 1 : 0, m.image_url || r.image_url);
      }
    }
  }

  // Seed demo user if empty
  if (db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt === 0) {
    db.prepare(`INSERT INTO users (id, full_name, student_id, email, phone, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run('user-demo-hust', 'Nguyễn Minh Đức', '20220001', 'sv.hust@sis.hust.edu.vn', '0987654321', hashPassword('123456'), new Date().toISOString());
  }

  const getBestSeller = (resId) =>
    db.prepare('SELECT * FROM menus WHERE restaurant_id = ? ORDER BY is_best_seller DESC, prep_minutes ASC LIMIT 1').get(resId);

  const hydrateOrder = (row) => {
    const rest = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(row.restaurant_id);
    return {
      order_id: row.id,
      order_code: row.order_code,
      user_id: row.user_id || null,
      restaurant_id: row.restaurant_id,
      restaurant_name: rest ? rest.name : row.restaurant_id,
      restaurant_address: rest ? rest.address : '',
      restaurant_image: rest ? rest.image_url : '',
      restaurant_lat: rest ? rest.lat : HUST_CENTER.lat,
      restaurant_lng: rest ? rest.lng : HUST_CENTER.lng,
      dish_id: row.dish_id,
      quantity: row.quantity,
      items: safeParseJson(row.items_json, []),
      total_price: row.total_price,
      arrival_minutes: row.arrival_minutes,
      payment_method: row.payment_method,
      payment_status: row.payment_status || 'unpaid',
      customer_note: row.customer_note,
      status: row.status,
      created_at: row.created_at
    };
  };

  return {
    getRestaurantCount: () => db.prepare('SELECT COUNT(*) AS cnt FROM restaurants').get().cnt,
    getAllRestaurants: (category = 'all') => {
      const rows = category === 'all'
        ? db.prepare('SELECT * FROM restaurants ORDER BY distance_meters ASC').all()
        : db.prepare('SELECT * FROM restaurants WHERE category = ? ORDER BY distance_meters ASC').all(category);
      return rows.map((r) => enrichRestaurant(r, getBestSeller(r.id)));
    },
    getRestaurantById: (id) => {
      const r = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(id);
      return r ? enrichRestaurant(r, getBestSeller(r.id)) : null;
    },
    updateRestaurantEta: (id, etaMinutes, crowdStatus) => {
      const r = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(id);
      if (!r) return null;
      db.prepare('UPDATE restaurants SET eta_minutes = ?, crowd_status = ? WHERE id = ?').run(etaMinutes, crowdStatus, id);
      return { id, eta_minutes: etaMinutes, crowd_status: crowdStatus, is_overloaded: etaMinutes > 15 };
    },
    getMenusByRestaurant: (restaurantId) =>
      db.prepare('SELECT * FROM menus WHERE restaurant_id = ? ORDER BY is_best_seller DESC, prep_minutes ASC').all(restaurantId).map(formatMenuRow),
    findMenuItem: (dishId, restaurantId) => {
      const m = db.prepare('SELECT * FROM menus WHERE id = ? AND restaurant_id = ?').get(dishId, restaurantId);
      return m ? formatMenuRow(m) : null;
    },
    findAlternativeRestaurant: (category, excludeId) => {
      let alt = db.prepare('SELECT * FROM restaurants WHERE category = ? AND eta_minutes <= 15 AND id != ? ORDER BY eta_minutes ASC, distance_meters ASC LIMIT 1').get(category, excludeId);
      if (!alt) alt = db.prepare('SELECT * FROM restaurants WHERE eta_minutes <= 15 AND id != ? ORDER BY eta_minutes ASC, distance_meters ASC LIMIT 1').get(excludeId);
      return alt ? enrichRestaurant(alt, getBestSeller(alt.id)) : null;
    },
    findUserByEmail: (email) => db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(email.toLowerCase()) || null,
    findUserByIdentifier: (identifier) => {
      const iden = identifier.toLowerCase();
      return db.prepare('SELECT * FROM users WHERE lower(email) = ? OR lower(student_id) = ? OR phone = ?').get(iden, iden, identifier) || null;
    },
    createUser: ({ id, full_name, student_id, email, phone, password_hash, created_at }) => {
      db.prepare('INSERT INTO users (id, full_name, student_id, email, phone, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(id, full_name, student_id, email, phone, password_hash, created_at);
      return { id, full_name, student_id, email, phone };
    },
    createOrder: (order) => {
      db.prepare(`
        INSERT INTO orders (id, order_code, user_id, restaurant_id, dish_id, quantity, items_json, total_price, arrival_minutes, payment_method, payment_status, customer_note, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        order.id, order.order_code, order.user_id || null, order.restaurant_id, order.dish_id,
        order.quantity, JSON.stringify(order.items), order.total_price, order.arrival_minutes,
        order.payment_method, order.payment_status, order.customer_note, order.status, order.created_at
      );
      return hydrateOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id));
    },
    getOrderById: (orderId) => {
      const row = db.prepare('SELECT * FROM orders WHERE id = ? OR order_code = ?').get(orderId, orderId);
      return row ? hydrateOrder(row) : null;
    },
    getOrdersByUser: (userId) => {
      const rows = userId
        ? db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(userId)
        : db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 20').all();
      return rows.map(hydrateOrder);
    },
    updateOrderStatus: (orderId, nextStatus) => {
      const existing = db.prepare('SELECT * FROM orders WHERE id = ? OR order_code = ?').get(orderId, orderId);
      if (!existing) return null;
      db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(nextStatus, existing.id);
      return hydrateOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(existing.id));
    },
    insertPlace: (rest, menu) => {
      const rInfo = db.prepare(`
        INSERT OR IGNORE INTO restaurants (id, name, address, category, distance_meters, walk_minutes, crowd_status, eta_minutes, hygiene_score, review_count, trust_badges, image_url, lat, lng, google_place_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(rest.id, rest.name, rest.address, rest.category, rest.distance_meters, rest.walk_minutes, rest.crowd_status, rest.eta_minutes, rest.hygiene_score, rest.review_count, JSON.stringify(rest.trust_badges), rest.image_url, rest.lat, rest.lng, rest.google_place_id);
      if (rInfo.changes > 0 && menu) {
        db.prepare(`
          INSERT OR IGNORE INTO menus (id, restaurant_id, dish_name, description, price, prep_minutes, is_peak_combo, combo_includes, is_best_seller, image_url)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(menu.id, menu.restaurant_id, menu.dish_name, menu.description, menu.price, menu.prep_minutes, 1, menu.combo_includes, 1, menu.image_url);
        return true;
      }
      return false;
    }
  };
}

// =========================================================================
// ENGINE 2: JSON /tmp Store (Chạy ổn định trên Vercel Node 18/20/22 Serverless)
// =========================================================================
function createJsonStore(filePath) {
  function loadState() {
    if (filePath && fs.existsSync(filePath)) {
      const parsed = safeParseJson(fs.readFileSync(filePath, 'utf8'), null);
      if (parsed && Array.isArray(parsed.restaurants)) return parsed;
    }
    const restaurants = SEED_RESTAURANTS.map((r) => ({
      ...r,
      menus: undefined
    }));
    const menus = SEED_RESTAURANTS.flatMap((r) =>
      r.menus.map((m) => ({
        ...m,
        restaurant_id: r.id,
        image_url: m.image_url || r.image_url
      }))
    );
    const users = [
      {
        id: 'user-demo-hust',
        full_name: 'Nguyễn Minh Đức',
        student_id: '20220001',
        email: 'sv.hust@sis.hust.edu.vn',
        phone: '0987654321',
        password_hash: hashPassword('123456'),
        created_at: new Date().toISOString()
      }
    ];
    const initial = { restaurants, menus, users, orders: [] };
    saveState(initial);
    return initial;
  }

  function saveState(st) {
    if (!filePath) return;
    try {
      fs.writeFileSync(filePath, JSON.stringify(st), 'utf8');
    } catch {
      // ignore if serverless container prevents write
    }
  }

  const data = loadState();

  const getBestSeller = (resId) => {
    const list = data.menus
      .filter((m) => m.restaurant_id === resId)
      .sort((a, b) => (b.is_best_seller ? 1 : 0) - (a.is_best_seller ? 1 : 0) || a.prep_minutes - b.prep_minutes);
    return list[0] || null;
  };

  const hydrateOrder = (row) => {
    const rest = data.restaurants.find((r) => r.id === row.restaurant_id);
    return {
      order_id: row.id,
      order_code: row.order_code,
      user_id: row.user_id || null,
      restaurant_id: row.restaurant_id,
      restaurant_name: rest ? rest.name : row.restaurant_id,
      restaurant_address: rest ? rest.address : '',
      restaurant_image: rest ? rest.image_url : '',
      restaurant_lat: rest ? rest.lat : HUST_CENTER.lat,
      restaurant_lng: rest ? rest.lng : HUST_CENTER.lng,
      dish_id: row.dish_id,
      quantity: row.quantity,
      items: row.items || [],
      total_price: row.total_price,
      arrival_minutes: row.arrival_minutes,
      payment_method: row.payment_method,
      payment_status: row.payment_status || 'unpaid',
      customer_note: row.customer_note,
      status: row.status,
      created_at: row.created_at
    };
  };

  return {
    getRestaurantCount: () => data.restaurants.length,
    getAllRestaurants: (category = 'all') => {
      const list = category === 'all' ? data.restaurants : data.restaurants.filter((r) => r.category === category);
      return [...list]
        .sort((a, b) => a.distance_meters - b.distance_meters)
        .map((r) => enrichRestaurant(r, getBestSeller(r.id)));
    },
    getRestaurantById: (id) => {
      const r = data.restaurants.find((item) => item.id === id);
      return r ? enrichRestaurant(r, getBestSeller(r.id)) : null;
    },
    updateRestaurantEta: (id, etaMinutes, crowdStatus) => {
      const r = data.restaurants.find((item) => item.id === id);
      if (!r) return null;
      r.eta_minutes = etaMinutes;
      r.crowd_status = crowdStatus;
      saveState(data);
      return { id, eta_minutes: etaMinutes, crowd_status: crowdStatus, is_overloaded: etaMinutes > 15 };
    },
    getMenusByRestaurant: (restaurantId) =>
      data.menus
        .filter((m) => m.restaurant_id === restaurantId)
        .sort((a, b) => (b.is_best_seller ? 1 : 0) - (a.is_best_seller ? 1 : 0) || a.prep_minutes - b.prep_minutes)
        .map(formatMenuRow),
    findMenuItem: (dishId, restaurantId) => {
      const m = data.menus.find((x) => x.id === dishId && x.restaurant_id === restaurantId);
      return m ? formatMenuRow(m) : null;
    },
    findAlternativeRestaurant: (category, excludeId) => {
      const pool = data.restaurants
        .filter((r) => r.eta_minutes <= 15 && r.id !== excludeId)
        .sort((a, b) => a.eta_minutes - b.eta_minutes || a.distance_meters - b.distance_meters);
      const sameCat = pool.find((r) => r.category === category);
      const chosen = sameCat || pool[0];
      return chosen ? enrichRestaurant(chosen, getBestSeller(chosen.id)) : null;
    },
    findUserByEmail: (email) => data.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null,
    findUserByIdentifier: (identifier) => {
      const iden = identifier.toLowerCase();
      return data.users.find((u) => u.email.toLowerCase() === iden || u.student_id.toLowerCase() === iden || u.phone === identifier) || null;
    },
    createUser: (user) => {
      data.users.push(user);
      saveState(data);
      return { id: user.id, full_name: user.full_name, student_id: user.student_id, email: user.email, phone: user.phone };
    },
    createOrder: (order) => {
      data.orders.unshift(order);
      saveState(data);
      return hydrateOrder(order);
    },
    getOrderById: (orderId) => {
      const found = data.orders.find((o) => o.id === orderId || o.order_code === orderId);
      return found ? hydrateOrder(found) : null;
    },
    getOrdersByUser: (userId) => {
      const rows = userId ? data.orders.filter((o) => o.user_id === userId) : data.orders;
      return rows.slice(0, 20).map(hydrateOrder);
    },
    updateOrderStatus: (orderId, nextStatus) => {
      const found = data.orders.find((o) => o.id === orderId || o.order_code === orderId);
      if (!found) return null;
      found.status = nextStatus;
      saveState(data);
      return hydrateOrder(found);
    },
    insertPlace: (rest, menu) => {
      if (data.restaurants.some((r) => r.id === rest.id)) return false;
      data.restaurants.push(rest);
      if (menu) data.menus.push(menu);
      saveState(data);
      return true;
    }
  };
}

let cachedStore = null;

function getStore() {
  if (cachedStore) return cachedStore;

  const isVercel = Boolean(process.env.VERCEL);
  const sqliteMod = loadSqliteModule();
  const localDbDir = path.join(__dirname, '..', 'db');

  if (!isVercel && sqliteMod && isWritableDir(localDbDir)) {
    cachedStore = createSqliteStore(sqliteMod, path.join(localDbDir, 'hust_lunch.db'));
    return cachedStore;
  }

  const tmpDir = '/tmp';
  if (sqliteMod && isWritableDir(tmpDir)) {
    try {
      cachedStore = createSqliteStore(sqliteMod, path.join(tmpDir, 'hust_lunch.db'));
      return cachedStore;
    } catch {
      // fallback to JSON store
    }
  }

  const jsonPath = isWritableDir(tmpDir) ? path.join(tmpDir, 'hust_lunch_store.json') : null;
  cachedStore = createJsonStore(jsonPath);
  return cachedStore;
}

module.exports = {
  getStore,
  hashPassword,
  BADGE_LABELS,
  HUST_CENTER
};
