const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const { getDb, hashPassword, formatRestaurantRow, formatMenuRow, HUST_CENTER } = require('./src/db');

// Load .env thủ công (không cần phụ thuộc dotenv bên ngoài)
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}
loadEnv();

const PORT = Number(process.env.PORT) || 3000;
const VALID_CATEGORIES = new Set(['com', 'bun_pho', 'fast_food', 'all']);
const VALID_BADGES = new Set(['clean', 'under_5min', 'hust_favorite']);
const VALID_CROWD = new Set(['empty', 'medium', 'crowded']);
const VALID_ORDER_STATUS = new Set(['received', 'preparing', 'ready']);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function sendJson(res, statusCode, payload) {
  setCorsHeaders(res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function sendOk(res, data, detail = 'Thành công', statusCode = 200) {
  return sendJson(res, statusCode, {
    status: 'OK',
    message: 'OK',
    detail,
    data
  });
}

function sendError(res, statusCode, detail) {
  return sendJson(res, statusCode, {
    status: 'error',
    message: 'error',
    detail,
    data: null
  });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Payload quá lớn'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('JSON body không hợp lệ'));
      }
    });
    req.on('error', reject);
  });
}

function isPeakHourNow(timeParam) {
  let minutesTotal;
  if (timeParam && /^\d{1,2}:\d{2}$/.test(timeParam)) {
    const [h, m] = timeParam.split(':').map(Number);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      minutesTotal = h * 60 + m;
    }
  }
  if (minutesTotal === undefined) {
    const now = new Date();
    minutesTotal = now.getHours() * 60 + now.getMinutes();
  }
  // Khung giờ cao điểm: 11:30 (690) – 13:00 (780)
  return minutesTotal >= 11 * 60 + 30 && minutesTotal <= 13 * 60;
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function inferCategoryFromName(name = '') {
  const lower = name.toLowerCase();
  if (/phở|pho|bún|bun|miến|mì|cháo|bánh đa/.test(lower)) return 'bun_pho';
  if (/bánh mì|banh mi|xôi|xoi|burger|gà rán|pizza|fast|chảo|nem/.test(lower)) return 'fast_food';
  return 'com';
}

function slugify(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 42);
}

// =====================================================================
// API ROUTER
// =====================================================================
async function handleApi(req, res, urlObj) {
  const db = getDb();
  const pathname = urlObj.pathname;
  const method = req.method.toUpperCase();

  try {
    // 0. Health check
    if (method === 'GET' && pathname === '/api/health') {
      const count = db.prepare('SELECT COUNT(*) AS cnt FROM restaurants').get().cnt;
      return sendOk(res, { ok: true, restaurants_count: count, peak_hour_default: isPeakHourNow() });
    }

    // 0b. Auth: Đăng ký tài khoản sinh viên (POST /api/auth/register)
    if (method === 'POST' && pathname === '/api/auth/register') {
      const body = await readJsonBody(req);
      const fullName = String(body.full_name || '').trim();
      const studentId = String(body.student_id || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      const password = String(body.password || '');

      if (!fullName || !email || !password) {
        return sendError(res, 400, 'Vui lòng nhập đầy đủ Họ tên, Email và Mật khẩu');
      }
      if (password.length < 6) {
        return sendError(res, 400, 'Mật khẩu phải có ít nhất 6 ký tự');
      }
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        return sendError(res, 400, 'Email này đã được đăng ký tài khoản');
      }

      const id = `u-${Date.now().toString(36)}`;
      const createdAt = new Date().toISOString();
      db.prepare(`
        INSERT INTO users (id, full_name, student_id, email, phone, password_hash, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, fullName, studentId || 'HUST', email, phone, hashPassword(password), createdAt);

      return sendOk(res, {
        user: { id, full_name: fullName, student_id: studentId || 'HUST', email, phone },
        token: `hust-token-${id}`
      }, 'Đăng ký thành công', 201);
    }

    // 0c. Auth: Đăng nhập bằng Email / MSSV / SĐT (POST /api/auth/login)
    if (method === 'POST' && pathname === '/api/auth/login') {
      const body = await readJsonBody(req);
      const identifier = String(body.identifier || body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!identifier || !password) {
        return sendError(res, 400, 'Vui lòng nhập Email/MSSV và Mật khẩu');
      }

      const userRow = db
        .prepare('SELECT * FROM users WHERE lower(email) = ? OR lower(student_id) = ? OR phone = ?')
        .get(identifier, identifier, identifier);

      if (!userRow || userRow.password_hash !== hashPassword(password)) {
        return sendError(res, 400, 'Thông tin đăng nhập hoặc mật khẩu không đúng');
      }

      return sendOk(res, {
        user: {
          id: userRow.id,
          full_name: userRow.full_name,
          student_id: userRow.student_id,
          email: userRow.email,
          phone: userRow.phone
        },
        token: `hust-token-${userRow.id}`
      }, 'Đăng nhập thành công');
    }

    // 1. GET /api/restaurants/quick-pick?category=... (Task No.4)
    if (method === 'GET' && pathname === '/api/restaurants/quick-pick') {
      const category = urlObj.searchParams.get('category') || 'all';
      if (!VALID_CATEGORIES.has(category)) {
        return sendError(res, 400, 'category chỉ nhận: com, bun_pho, fast_food hoặc all');
      }

      const rows = category === 'all'
        ? db.prepare('SELECT * FROM restaurants').all()
        : db.prepare('SELECT * FROM restaurants WHERE category = ?').all(category);

      // Ưu tiên: không quá tải (empty/medium) -> điểm vệ sinh cao -> khoảng cách gần nhất
      const crowdWeight = { empty: 0, medium: 1, crowded: 3 };
      const sorted = [...rows].sort((a, b) => {
        const overA = a.eta_minutes > 15 ? 1 : 0;
        const overB = b.eta_minutes > 15 ? 1 : 0;
        if (overA !== overB) return overA - overB;
        const cw = (crowdWeight[a.crowd_status] ?? 2) - (crowdWeight[b.crowd_status] ?? 2);
        if (cw !== 0) return cw;
        const scoreDiff = (b.hygiene_score * 100 - b.distance_meters * 0.15) - (a.hygiene_score * 100 - a.distance_meters * 0.15);
        return scoreDiff;
      });

      const top3 = sorted.slice(0, 3).map((r) => formatRestaurantRow(r, db));
      return sendOk(res, top3, `Đã chọn Top ${top3.length} quán tối ưu nhất`);
    }

    // 2. GET /api/restaurants/hunger-rescue?exclude_restaurant_id=... (Task No.9)
    if (method === 'GET' && pathname === '/api/restaurants/hunger-rescue') {
      const excludeId = urlObj.searchParams.get('exclude_restaurant_id') || '';
      const category = urlObj.searchParams.get('category') || 'all';
      if (!VALID_CATEGORIES.has(category)) {
        return sendError(res, 400, 'category không hợp lệ');
      }

      let candidates = db
        .prepare('SELECT * FROM restaurants WHERE hygiene_score >= 4.0 AND eta_minutes <= 15')
        .all();

      if (category !== 'all') {
        candidates = candidates.filter((r) => r.category === category);
      }

      const filtered = excludeId && candidates.length > 1
        ? candidates.filter((r) => r.id !== excludeId)
        : candidates;

      if (filtered.length === 0) {
        return sendError(res, 404, 'Không tìm thấy quán phù hợp đang vắng và sạch');
      }

      const chosen = filtered[Math.floor(Math.random() * filtered.length)];
      const formatted = formatRestaurantRow(chosen, db);

      return sendOk(res, {
        restaurant: formatted,
        best_seller: formatted.best_seller
      });
    }

    // 3. GET /api/restaurants?badge=...&category=...&q=... (Task No.6)
    if (method === 'GET' && pathname === '/api/restaurants') {
      const category = urlObj.searchParams.get('category') || 'all';
      const badge = urlObj.searchParams.get('badge') || '';
      const q = (urlObj.searchParams.get('q') || '').trim().toLowerCase();

      if (!VALID_CATEGORIES.has(category)) {
        return sendError(res, 400, 'category không hợp lệ');
      }
      if (badge && !VALID_BADGES.has(badge)) {
        return sendError(res, 400, 'badge chỉ nhận: clean, under_5min, hust_favorite');
      }

      let rows = category === 'all'
        ? db.prepare('SELECT * FROM restaurants ORDER BY distance_meters ASC').all()
        : db.prepare('SELECT * FROM restaurants WHERE category = ? ORDER BY distance_meters ASC').all(category);

      let result = rows.map((r) => formatRestaurantRow(r, db));

      if (badge) {
        result = result.filter((r) => r.trust_badges.includes(badge));
      }

      if (q) {
        result = result.filter((r) => {
          if (r.name.toLowerCase().includes(q) || r.address.toLowerCase().includes(q)) return true;
          const dishes = db.prepare('SELECT dish_name FROM menus WHERE restaurant_id = ?').all(r.id);
          return dishes.some((d) => d.dish_name.toLowerCase().includes(q));
        });
      }

      return sendOk(res, result);
    }

    // 4. GET /api/restaurants/:id/eta & PATCH /api/restaurants/:id/eta (Task No.7)
    const etaMatch = pathname.match(/^\/api\/restaurants\/([^/]+)\/eta$/);
    if (etaMatch) {
      const id = decodeURIComponent(etaMatch[1]);
      const row = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(id);
      if (!row) return sendError(res, 404, 'Không tìm thấy quán ăn');

      if (method === 'GET') {
        return sendOk(res, {
          id: row.id,
          name: row.name,
          eta_minutes: row.eta_minutes,
          crowd_status: row.crowd_status,
          is_overloaded: row.eta_minutes > 15
        });
      }

      if (method === 'PATCH') {
        const body = await readJsonBody(req);
        const eta = Number(body.eta_minutes);
        const crowd = body.crowd_status || (eta > 15 ? 'crowded' : eta > 6 ? 'medium' : 'empty');

        if (!Number.isInteger(eta) || eta < 0) {
          return sendError(res, 400, 'eta_minutes phải là số nguyên >= 0');
        }
        if (!VALID_CROWD.has(crowd)) {
          return sendError(res, 400, 'crowd_status chỉ nhận: empty, medium, crowded');
        }

        db.prepare('UPDATE restaurants SET eta_minutes = ?, crowd_status = ? WHERE id = ?').run(eta, crowd, id);
        return sendOk(res, {
          id,
          eta_minutes: eta,
          crowd_status: crowd,
          is_overloaded: eta > 15
        });
      }
    }

    // 5. GET /api/restaurants/:id/express-menu?current_time=...&mode=peak|full (Task No.11)
    const menuMatch = pathname.match(/^\/api\/restaurants\/([^/]+)\/express-menu$/);
    if (method === 'GET' && menuMatch) {
      const id = decodeURIComponent(menuMatch[1]);
      const row = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(id);
      if (!row) return sendError(res, 404, 'Không tìm thấy quán ăn');

      const mode = urlObj.searchParams.get('mode'); // 'peak' | 'full' | null
      const currentTime = urlObj.searchParams.get('current_time');
      const isPeak = mode === 'peak' ? true : mode === 'full' ? false : isPeakHourNow(currentTime);

      const allMenus = db
        .prepare('SELECT * FROM menus WHERE restaurant_id = ? ORDER BY is_best_seller DESC, prep_minutes ASC')
        .all(id)
        .map(formatMenuRow);

      const filteredMenus = isPeak
        ? allMenus.filter((m) => m.is_peak_combo && m.prep_minutes < 5).slice(0, 5)
        : allMenus;

      // Fallback nếu quán có món nhưng chưa gán is_peak_combo
      const finalMenus = filteredMenus.length > 0 ? filteredMenus : allMenus.slice(0, 5);

      return sendOk(res, {
        restaurant: formatRestaurantRow(row, db),
        is_peak_mode: isPeak,
        menus: finalMenus
      });
    }

    // 6. GET /api/restaurants/:id (Chi tiết quán + gợi ý quán đang vắng nếu quá tải)
    const detailMatch = pathname.match(/^\/api\/restaurants\/([^/]+)$/);
    if (method === 'GET' && detailMatch) {
      const id = decodeURIComponent(detailMatch[1]);
      const row = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(id);
      if (!row) return sendError(res, 404, 'Không tìm thấy quán ăn');

      const restaurant = formatRestaurantRow(row, db);
      const allMenus = db
        .prepare('SELECT * FROM menus WHERE restaurant_id = ? ORDER BY is_best_seller DESC, prep_minutes ASC')
        .all(id)
        .map(formatMenuRow);

      // Tìm quán gợi ý thay thế đang vắng cùng nhóm (hoặc gần nhất)
      let alternative = db
        .prepare('SELECT * FROM restaurants WHERE category = ? AND eta_minutes <= 15 AND id != ? ORDER BY eta_minutes ASC, distance_meters ASC LIMIT 1')
        .get(row.category, row.id);
      if (!alternative) {
        alternative = db
          .prepare('SELECT * FROM restaurants WHERE eta_minutes <= 15 AND id != ? ORDER BY eta_minutes ASC, distance_meters ASC LIMIT 1')
          .get(row.id);
      }

      return sendOk(res, {
        restaurant,
        menus: allMenus,
        alternative_restaurant: alternative ? formatRestaurantRow(alternative, db) : null
      });
    }

    // 7. POST /api/orders (Task No.13) & GET /api/orders?user_id=...
    if (method === 'GET' && pathname === '/api/orders') {
      const userId = urlObj.searchParams.get('user_id') || '';
      const rows = userId
        ? db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(userId)
        : db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 20').all();
      return sendOk(res, rows.map((row) => hydrateOrder(row, db)));
    }

    if (method === 'POST' && pathname === '/api/orders') {
      const body = await readJsonBody(req);
      const {
        restaurant_id,
        dish_id,
        quantity = 1,
        items = null,
        arrival_minutes,
        customer_note = '',
        payment_method = 'cash',
        payment_status = null,
        user_id = null
      } = body;

      const rest = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(restaurant_id);
      if (!rest) {
        return sendError(res, 400, 'restaurant_id không tồn tại');
      }

      const arrival = Number(arrival_minutes);
      if (!Number.isInteger(arrival) || arrival < 3 || arrival > 30) {
        return sendError(res, 400, 'arrival_minutes phải là số nguyên trong khoảng 3–30 phút (5, 10, 15, 20)');
      }

      let orderItems = [];
      let primaryDishId = dish_id;
      let totalQty = 0;
      let totalPrice = 0;

      if (Array.isArray(items) && items.length > 0) {
        for (const it of items) {
          const qty = Number(it.quantity);
          if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
            return sendError(res, 400, 'quantity của mỗi món phải từ 1 đến 10');
          }
          const menuRow = db
            .prepare('SELECT * FROM menus WHERE id = ? AND restaurant_id = ?')
            .get(it.dish_id, restaurant_id);
          if (!menuRow) {
            return sendError(res, 400, `dish_id ${it.dish_id} không khớp với quán`);
          }
          orderItems.push({
            dish_id: menuRow.id,
            dish_name: menuRow.dish_name,
            price: menuRow.price,
            quantity: qty,
            image_url: menuRow.image_url
          });
          totalQty += qty;
          totalPrice += menuRow.price * qty;
        }
        primaryDishId = orderItems[0].dish_id;
      } else {
        const qty = Number(quantity);
        if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
          return sendError(res, 400, 'quantity phải là số nguyên từ 1 đến 10');
        }
        const menuRow = db
          .prepare('SELECT * FROM menus WHERE id = ? AND restaurant_id = ?')
          .get(dish_id, restaurant_id);
        if (!menuRow) {
          return sendError(res, 400, 'dish_id không tồn tại hoặc không thuộc quán này');
        }
        orderItems = [{
          dish_id: menuRow.id,
          dish_name: menuRow.dish_name,
          price: menuRow.price,
          quantity: qty,
          image_url: menuRow.image_url
        }];
        totalQty = qty;
        totalPrice = menuRow.price * qty;
      }

      const numPart = Math.floor(10 + Math.random() * 89);
      const letter = ['A', 'B', 'H', 'K'][Math.floor(Math.random() * 4)];
      const orderCode = `#${letter}${numPart}`;
      const orderId = `${letter}${numPart}-${Date.now().toString().slice(-4)}`;
      const createdAt = new Date().toISOString();
      const payMethod = payment_method === 'momo' ? 'momo' : 'cash';
      const payStatus = payment_status === 'paid' ? 'paid' : 'unpaid';

      db.prepare(`
        INSERT INTO orders (
          id, order_code, user_id, restaurant_id, dish_id, quantity, items_json,
          total_price, arrival_minutes, payment_method, payment_status, customer_note, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'received', ?)
      `).run(
        orderId,
        orderCode,
        user_id || null,
        restaurant_id,
        primaryDishId,
        totalQty,
        JSON.stringify(orderItems),
        totalPrice,
        arrival,
        payMethod,
        payStatus,
        String(customer_note || '').slice(0, 200),
        createdAt
      );

      return sendOk(res, {
        order_id: orderId,
        order_code: orderCode,
        user_id: user_id || null,
        restaurant_id,
        restaurant_name: rest.name,
        restaurant_address: rest.address,
        restaurant_image: rest.image_url,
        restaurant_lat: rest.lat,
        restaurant_lng: rest.lng,
        items: orderItems,
        total_price: totalPrice,
        arrival_minutes: arrival,
        payment_method: payMethod,
        payment_status: payStatus,
        customer_note: String(customer_note || '').slice(0, 200),
        status: 'received',
        created_at: createdAt
      }, 'Đặt trước thành công', 201);
    }

    // 8. PATCH /api/orders/:orderId/status (Task No.15)
    const orderStatusMatch = pathname.match(/^\/api\/orders\/([^/]+)\/status$/);
    if (method === 'PATCH' && orderStatusMatch) {
      const orderId = decodeURIComponent(orderStatusMatch[1]);
      const body = await readJsonBody(req);
      const nextStatus = body.status;

      if (!VALID_ORDER_STATUS.has(nextStatus)) {
        return sendError(res, 400, 'status chỉ nhận: received, preparing, ready');
      }

      const existing = db.prepare('SELECT * FROM orders WHERE id = ? OR order_code = ?').get(orderId, orderId);
      if (!existing) {
        return sendError(res, 404, 'Không tìm thấy đơn hàng');
      }

      db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(nextStatus, existing.id);
      const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(existing.id);
      return sendOk(res, hydrateOrder(updated, db));
    }

    // 9. GET /api/orders/:orderId (Task No.15)
    const orderGetMatch = pathname.match(/^\/api\/orders\/([^/]+)$/);
    if (method === 'GET' && orderGetMatch) {
      const orderId = decodeURIComponent(orderGetMatch[1]);
      const existing = db.prepare('SELECT * FROM orders WHERE id = ? OR order_code = ?').get(orderId, orderId);
      if (!existing) {
        return sendError(res, 404, 'Không tìm thấy đơn hàng');
      }
      return sendOk(res, hydrateOrder(existing, db));
    }

    // 10. Google Maps & OpenStreetMap Integration
    if (method === 'GET' && pathname === '/api/maps/config') {
      const total = db.prepare('SELECT COUNT(*) AS cnt FROM restaurants').get().cnt;
      return sendOk(res, {
        has_google_maps_key: Boolean(process.env.GOOGLE_MAPS_API_KEY),
        center: HUST_CENTER,
        total_restaurants: total
      });
    }

    if (method === 'POST' && pathname === '/api/maps/sync-hust') {
      const body = await readJsonBody(req);
      const apiKey = body.api_key || process.env.GOOGLE_MAPS_API_KEY;
      const provider = body.provider || (apiKey ? 'google' : 'osm');

      if (provider === 'google') {
        if (!apiKey) {
          return sendError(
            res,
            400,
            'Chưa cấu hình GOOGLE_MAPS_API_KEY trong file .env (hoặc chọn đồng bộ miễn phí qua OpenStreetMap).'
          );
        }
        const placesUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${HUST_CENTER.lat},${HUST_CENTER.lng}&radius=700&type=restaurant&language=vi&key=${encodeURIComponent(apiKey)}`;
        const resp = await fetch(placesUrl);
        const json = await resp.json();
        if (!resp.ok || (json.status !== 'OK' && json.status !== 'ZERO_RESULTS')) {
          return sendError(res, 400, `Google Places API lỗi: ${json.error_message || json.status}`);
        }
        const inserted = upsertExternalPlaces(db, (json.results || []).slice(0, 12).map((p) => ({
          place_id: p.place_id,
          name: p.name,
          address: p.vicinity || 'Khu vực ĐHBK Hà Nội',
          lat: p.geometry?.location?.lat ?? HUST_CENTER.lat,
          lng: p.geometry?.location?.lng ?? HUST_CENTER.lng,
          rating: p.rating || 4.5,
          reviews: p.user_ratings_total || 120
        })), 'google');
        return sendOk(res, { provider: 'google_places_api', synced_count: inserted });
      }

      // OpenStreetMap Overpass API fallback (miễn phí, không cần API key)
      const overpassQuery = `[out:json][timeout:12];(node["amenity"~"restaurant|fast_food|cafe"](around:650,${HUST_CENTER.lat},${HUST_CENTER.lng}););out body 15;`;
      const osmResp = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(overpassQuery)}`
      });
      if (!osmResp.ok) {
        return sendError(res, 500, 'Không thể kết nối máy chủ bản đồ OpenStreetMap lúc này');
      }
      const osmData = await osmResp.json();
      const elements = (osmData.elements || []).filter((el) => el.tags && el.tags.name);
      const inserted = upsertExternalPlaces(db, elements.slice(0, 12).map((el) => ({
        place_id: `osm_${el.id}`,
        name: el.tags.name,
        address: el.tags['addr:street']
          ? `${el.tags['addr:housenumber'] || ''} ${el.tags['addr:street']}`.trim()
          : 'Khu vực quanh ĐHBK Hà Nội',
        lat: el.lat,
        lng: el.lon,
        rating: 4.6,
        reviews: 150
      })), 'osm');
      return sendOk(res, { provider: 'openstreetmap_overpass', synced_count: inserted });
    }

    return sendError(res, 404, `Endpoint ${method} ${pathname} không tồn tại`);
  } catch (err) {
    console.error('[API Error]', err);
    return sendError(res, 500, err.message || 'Lỗi hệ thống nội bộ');
  }
}

function upsertExternalPlaces(db, places, source) {
  let count = 0;
  const insertRest = db.prepare(`
    INSERT OR IGNORE INTO restaurants (
      id, name, address, category, distance_meters, walk_minutes,
      crowd_status, eta_minutes, hygiene_score, review_count,
      trust_badges, image_url, lat, lng, google_place_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertMenu = db.prepare(`
    INSERT OR IGNORE INTO menus (
      id, restaurant_id, dish_name, description, price, prep_minutes,
      is_peak_combo, combo_includes, is_best_seller, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const fallbackImgs = {
    com: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    bun_pho: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80',
    fast_food: 'https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80'
  };

  for (const p of places) {
    const id = `${source}-${slugify(p.name) || p.place_id}`;
    const cat = inferCategoryFromName(p.name);
    const dist = Math.max(50, haversineMeters(HUST_CENTER.lat, HUST_CENTER.lng, p.lat, p.lng));
    const walk = Math.max(1, Math.round(dist / 75));
    const eta = 4;
    const img = fallbackImgs[cat];

    const resInfo = insertRest.run(
      id,
      p.name,
      p.address,
      cat,
      dist,
      walk,
      'empty',
      eta,
      Math.min(5, Math.max(4.1, Number(p.rating) || 4.5)),
      Number(p.reviews) || 120,
      JSON.stringify(['clean', 'under_5min', 'hust_favorite']),
      img,
      p.lat,
      p.lng,
      p.place_id
    );

    if (resInfo.changes > 0) {
      count++;
      insertMenu.run(
        `m-${id}-1`,
        id,
        `Suất đặc biệt - ${p.name}`,
        'Combo giờ cao điểm phục vụ nhanh cho sinh viên Bách Khoa.',
        35000,
        4,
        1,
        'Kèm trà đá miễn phí',
        1,
        img
      );
    }
  }
  return count;
}

function hydrateOrder(row, db) {
  const rest = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(row.restaurant_id);
  let items = [];
  try {
    items = JSON.parse(row.items_json || '[]');
  } catch {
    items = [];
  }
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
    items,
    total_price: row.total_price,
    arrival_minutes: row.arrival_minutes,
    payment_method: row.payment_method,
    payment_status: row.payment_status || 'unpaid',
    customer_note: row.customer_note,
    status: row.status,
    created_at: row.created_at
  };
}

// =====================================================================
// STATIC FILE SERVER + SPA FALLBACK
// =====================================================================
function serveStatic(req, res, urlObj) {
  let reqPath = decodeURIComponent(urlObj.pathname);
  if (reqPath === '/') reqPath = '/index.html';

  const safePath = path.normalize(path.join(__dirname, reqPath));
  if (!safePath.startsWith(__dirname)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  let fileToServe = safePath;
  if (!fs.existsSync(fileToServe) || fs.statSync(fileToServe).isDirectory()) {
    // SPA routes (/restaurants/:id, /preorder/:id, /orders/:id) -> trả về index.html
    fileToServe = path.join(__dirname, 'index.html');
  }

  const ext = path.extname(fileToServe).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(fileToServe, (err, content) => {
    if (err) {
      res.writeHead(500);
      return res.end('Internal Server Error');
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

function createAppServer() {
  getDb(); // Đảm bảo DB đã sẵn sàng khi khởi động
  return http.createServer(async (req, res) => {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (req.method.toUpperCase() === 'OPTIONS') {
      setCorsHeaders(res);
      res.writeHead(204);
      return res.end();
    }
    if (urlObj.pathname.startsWith('/api/')) {
      return handleApi(req, res, urlObj);
    }
    return serveStatic(req, res, urlObj);
  });
}

if (require.main === module) {
  const server = createAppServer();
  server.listen(PORT, () => {
    console.log(`HUST Lunch Express server running at http://localhost:${PORT}`);
  });
}

module.exports = { createAppServer };
