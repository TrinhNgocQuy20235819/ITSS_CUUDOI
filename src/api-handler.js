const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const {
  getStore,
  hashPassword,
  HUST_CENTER,
  HUST_BUILDINGS,
  haversineMeters
} = require('./db');

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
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

const VALID_CATEGORIES = new Set(['com', 'bun_pho', 'fast_food', 'all']);
const VALID_BADGES = new Set(['clean', 'under_5min', 'hust_favorite']);
const VALID_CROWD = new Set(['empty', 'medium', 'crowded']);
const VALID_ORDER_STATUS = new Set(['received', 'preparing', 'ready', 'completed', 'cancelled']);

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
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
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
  return minutesTotal >= 11 * 60 + 30 && minutesTotal <= 13 * 60;
}

function inferCategoryFromName(name = '') {
  const lower = name.toLowerCase();
  if (/phở|pho|bún|bun|miến|mì|cháo|bánh đa/.test(lower)) return 'bun_pho';
  if (/bánh mì|banh mi|xôi|xoi|burger|gà rán|pizza|fast|chảo|nem/.test(lower)) return 'fast_food';
  return 'com';
}

function slugify(str) {
  return String(str || '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 42);
}

function enrichByBuildingAndBudget(rows, buildingId, maxPriceParam) {
  const building = HUST_BUILDINGS.find((b) => b.id === buildingId) || HUST_BUILDINGS[0];
  const maxPrice = Number(maxPriceParam);
  const hasPriceLimit = Number.isFinite(maxPrice) && maxPrice > 0;

  let list = rows.map((r) => {
    const distFromBuilding = Math.max(40, haversineMeters(building.lat, building.lng, r.lat, r.lng));
    const walkFromBuilding = Math.max(1, Math.round(distFromBuilding / 78));
    return {
      ...r,
      target_building_id: building.id,
      target_building_name: building.name,
      distance_meters: buildingId ? distFromBuilding : r.distance_meters,
      walk_minutes: buildingId ? walkFromBuilding : r.walk_minutes
    };
  });

  if (hasPriceLimit) {
    list = list.filter((r) => {
      const mainDishes = (r.menus || []).filter((m) => !m.is_addon);
      return mainDishes.some((m) => m.price <= maxPrice);
    });
  }

  return list;
}

async function handleApi(req, res, urlObj) {
  const store = await getStore();
  const parsedUrl = urlObj || new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  if (method === 'OPTIONS') {
    setCorsHeaders(res);
    res.writeHead(204);
    return res.end();
  }

  try {
    if (method === 'GET' && pathname === '/api/health') {
      return sendOk(res, {
        ok: true,
        db_client: store.client,
        restaurants_count: await store.getRestaurantCount(),
        peak_hour_default: isPeakHourNow(),
        buildings: HUST_BUILDINGS
      });
    }

    // ==================== AUTH ENDPOINTS ====================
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
      if (await store.findUserByEmail(email)) {
        return sendError(res, 400, 'Email này đã được đăng ký tài khoản');
      }

      const id = `u-${Date.now().toString(36)}`;
      const user = await store.createUser({
        id,
        full_name: fullName,
        student_id: studentId || 'HUST',
        email,
        phone,
        password_hash: hashPassword(password),
        points: 50,
        auth_provider: 'password',
        created_at: new Date().toISOString()
      });

      return sendOk(res, { user, token: `hust-token-${id}` }, 'Đăng ký thành công (+50 điểm SV)', 201);
    }

    if (method === 'POST' && pathname === '/api/auth/login') {
      const body = await readJsonBody(req);
      const identifier = String(body.identifier || body.email || '').trim();
      const password = String(body.password || '');

      if (!identifier || !password) {
        return sendError(res, 400, 'Vui lòng nhập Email/MSSV và Mật khẩu');
      }

      const userRow = await store.findUserByIdentifier(identifier);
      if (!userRow || userRow.password_hash !== hashPassword(password)) {
        return sendError(res, 400, 'Thông tin đăng nhập hoặc mật khẩu không đúng');
      }

      return sendOk(res, {
        user: {
          id: userRow.id,
          full_name: userRow.full_name,
          student_id: userRow.student_id,
          email: userRow.email,
          phone: userRow.phone,
          points: Number(userRow.points ?? 50),
          auth_provider: userRow.auth_provider || 'password'
        },
        token: `hust-token-${userRow.id}`
      }, 'Đăng nhập thành công');
    }

    // Streamlined 1-tap Microsoft HUST SSO (Demo)
    if (method === 'POST' && pathname === '/api/auth/sso-hust') {
      const userRow = await store.findUserByIdentifier('sv.hust@sis.hust.edu.vn');
      const user = userRow
        ? {
            id: userRow.id,
            full_name: userRow.full_name,
            student_id: userRow.student_id,
            email: userRow.email,
            phone: userRow.phone,
            points: Number(userRow.points ?? 120),
            auth_provider: 'sso_hust'
          }
        : await store.createUser({
            id: `u-sso-${Date.now().toString(36)}`,
            full_name: 'Sinh viên HUST (Microsoft SSO)',
            student_id: '20220001',
            email: 'sv.hust@sis.hust.edu.vn',
            phone: '0987654321',
            password_hash: hashPassword('123456'),
            points: 120,
            auth_provider: 'sso_hust',
            created_at: new Date().toISOString()
          });
      return sendOk(res, { user, token: `hust-sso-${user.id}` }, 'Đăng nhập Microsoft HUST thành công');
    }

    // Minimal 1-field quick sign-in via MSSV or Phone
    if (method === 'POST' && pathname === '/api/auth/quick') {
      const body = await readJsonBody(req);
      const identifier = String(body.identifier || body.student_id || body.phone || '').trim();
      const fullName = String(body.full_name || '').trim();
      if (!identifier || identifier.length < 4) {
        return sendError(res, 400, 'Vui lòng nhập MSSV hoặc Số điện thoại hợp lệ (>= 4 ký tự)');
      }

      const existing = await store.findUserByIdentifier(identifier);
      if (existing) {
        return sendOk(res, {
          user: {
            id: existing.id,
            full_name: existing.full_name,
            student_id: existing.student_id,
            email: existing.email,
            phone: existing.phone,
            points: Number(existing.points ?? 50),
            auth_provider: existing.auth_provider || 'quick'
          },
          token: `hust-quick-${existing.id}`
        }, 'Đã nhận diện tài khoản sinh viên HUST');
      }

      const isPhone = /^0\d{8,10}$/.test(identifier);
      const id = `u-q-${Date.now().toString(36)}`;
      const cleanId = slugify(identifier) || id;
      const newUser = await store.createUser({
        id,
        full_name: fullName || `SV HUST (${identifier})`,
        student_id: isPhone ? 'HUST-SV' : identifier.toUpperCase(),
        email: `${cleanId}@quick.sis.hust.edu.vn`,
        phone: isPhone ? identifier : '',
        password_hash: hashPassword(`quick_${identifier}`),
        points: 50,
        auth_provider: 'quick',
        created_at: new Date().toISOString()
      });

      return sendOk(res, { user: newUser, token: `hust-quick-${id}` }, 'Đăng nhập nhanh thành công (+50 điểm thưởng)', 201);
    }

    if (method === 'GET' && pathname === '/api/auth/me') {
      const userId = parsedUrl.searchParams.get('user_id') || '';
      if (!userId) return sendError(res, 400, 'Thiếu user_id');
      const user = await store.findUserById(userId);
      if (!user) return sendError(res, 404, 'Không tìm thấy tài khoản');
      return sendOk(res, { user });
    }

    // ==================== RESTAURANTS & DISCOVERY ====================
    if (method === 'GET' && pathname === '/api/restaurants/quick-pick') {
      const category = parsedUrl.searchParams.get('category') || 'all';
      const building = parsedUrl.searchParams.get('building') || '';
      const maxPrice = parsedUrl.searchParams.get('max_price') || '';

      if (!VALID_CATEGORIES.has(category)) {
        return sendError(res, 400, 'category chỉ nhận: com, bun_pho, fast_food hoặc all');
      }

      const baseRows = await store.getAllRestaurants(category);
      const rows = enrichByBuildingAndBudget(baseRows, building, maxPrice);
      const crowdWeight = { empty: 0, medium: 1, crowded: 3 };
      const sorted = [...rows].sort((a, b) => {
        const overA = a.eta_minutes > 15 ? 1 : 0;
        const overB = b.eta_minutes > 15 ? 1 : 0;
        if (overA !== overB) return overA - overB;
        const cw = (crowdWeight[a.crowd_status] ?? 2) - (crowdWeight[b.crowd_status] ?? 2);
        if (cw !== 0) return cw;
        return (b.hygiene_score * 100 - b.distance_meters * 0.18) - (a.hygiene_score * 100 - a.distance_meters * 0.18);
      });

      const top3 = sorted.slice(0, 3);
      return sendOk(res, top3, `Đã chọn Top ${top3.length} quán tối ưu nhất`);
    }

    if (method === 'GET' && pathname === '/api/restaurants/hunger-rescue') {
      const excludeId = parsedUrl.searchParams.get('exclude_restaurant_id') || '';
      const category = parsedUrl.searchParams.get('category') || 'all';
      const building = parsedUrl.searchParams.get('building') || '';
      const maxPrice = parsedUrl.searchParams.get('max_price') || '';

      if (!VALID_CATEGORIES.has(category)) {
        return sendError(res, 400, 'category không hợp lệ');
      }

      const baseRows = await store.getAllRestaurants(category);
      const candidates = enrichByBuildingAndBudget(baseRows, building, maxPrice).filter(
        (r) => r.hygiene_score >= 4.0 && r.eta_minutes <= 15
      );

      const filtered = excludeId && candidates.length > 1
        ? candidates.filter((r) => r.id !== excludeId)
        : candidates;

      if (filtered.length === 0) {
        return sendError(res, 404, 'Không tìm thấy quán phù hợp theo bộ lọc hiện tại');
      }

      const chosen = filtered[Math.floor(Math.random() * filtered.length)];
      return sendOk(res, { restaurant: chosen, best_seller: chosen.best_seller });
    }

    if (method === 'GET' && pathname === '/api/restaurants') {
      const category = parsedUrl.searchParams.get('category') || 'all';
      const badge = parsedUrl.searchParams.get('badge') || '';
      const q = (parsedUrl.searchParams.get('q') || '').trim().toLowerCase();
      const building = parsedUrl.searchParams.get('building') || '';
      const maxPrice = parsedUrl.searchParams.get('max_price') || '';

      if (!VALID_CATEGORIES.has(category)) {
        return sendError(res, 400, 'category không hợp lệ');
      }
      if (badge && !VALID_BADGES.has(badge)) {
        return sendError(res, 400, 'badge chỉ nhận: clean, under_5min, hust_favorite');
      }

      let result = enrichByBuildingAndBudget(await store.getAllRestaurants(category), building, maxPrice);
      if (badge) {
        result = result.filter((r) => r.trust_badges.includes(badge));
      }
      if (q) {
        result = result.filter((r) => {
          if (r.name.toLowerCase().includes(q) || r.address.toLowerCase().includes(q)) return true;
          return (r.menus || []).some((d) => d.dish_name.toLowerCase().includes(q));
        });
      }

      if (building) {
        result.sort((a, b) => a.distance_meters - b.distance_meters || a.eta_minutes - b.eta_minutes);
      }

      return sendOk(res, result);
    }

    // ==================== REVIEWS CRUD ENDPOINTS ====================
    const restReviewsMatch = pathname.match(/^\/api\/restaurants\/([^/]+)\/reviews$/);
    if (restReviewsMatch) {
      const restaurantId = decodeURIComponent(restReviewsMatch[1]);
      const rest = await store.getRestaurantById(restaurantId);
      if (!rest) return sendError(res, 404, 'Không tìm thấy quán ăn');

      if (method === 'GET') {
        const reviews = await store.getReviewsByRestaurant(restaurantId);
        return sendOk(res, {
          restaurant: rest,
          reviews
        });
      }

      if (method === 'POST') {
        const body = await readJsonBody(req);
        const authorName = String(body.author_name || '').trim();
        const authorMssv = String(body.author_mssv || '').trim();
        const comment = String(body.comment || '').trim();
        const rating = Number(body.rating);
        const hygieneRating = body.hygiene_rating !== undefined ? Number(body.hygiene_rating) : rating;
        const waitMinutes = body.actual_wait_minutes !== undefined ? Number(body.actual_wait_minutes) : rest.eta_minutes;
        const imageUrl = String(body.image_url || '').trim();
        const userId = body.user_id || null;

        if (!authorName) return sendError(res, 400, 'Vui lòng nhập tên người đánh giá');
        if (!comment) return sendError(res, 400, 'Vui lòng nhập nội dung nhận xét');
        if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
          return sendError(res, 400, 'rating phải từ 1 đến 5 sao');
        }
        if (!Number.isFinite(hygieneRating) || hygieneRating < 1 || hygieneRating > 5) {
          return sendError(res, 400, 'hygiene_rating phải từ 1 đến 5 sao');
        }

        const reviewId = `rev-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
        const created = await store.createReview({
          id: reviewId,
          restaurant_id: restaurantId,
          user_id: userId,
          author_name: authorName.slice(0, 80),
          author_mssv: authorMssv.slice(0, 32),
          rating,
          hygiene_rating: hygieneRating,
          actual_wait_minutes: Math.min(60, Math.max(1, Math.round(waitMinutes || 5))),
          comment: comment.slice(0, 500),
          image_url: imageUrl.slice(0, 500)
        });
        const updatedRestaurant = await store.getRestaurantById(restaurantId);
        return sendOk(res, { review: created, restaurant: updatedRestaurant }, 'Đã đăng đánh giá của bạn', 201);
      }
    }

    const reviewItemMatch = pathname.match(/^\/api\/reviews\/([^/]+)$/);
    if (reviewItemMatch) {
      const reviewId = decodeURIComponent(reviewItemMatch[1]);
      const existing = await store.getReviewById(reviewId);
      if (!existing) return sendError(res, 404, 'Không tìm thấy đánh giá');

      if (method === 'PATCH') {
        const body = await readJsonBody(req);
        if (body.rating !== undefined && (!Number.isFinite(Number(body.rating)) || Number(body.rating) < 1 || Number(body.rating) > 5)) {
          return sendError(res, 400, 'rating phải từ 1 đến 5 sao');
        }
        if (body.hygiene_rating !== undefined && (!Number.isFinite(Number(body.hygiene_rating)) || Number(body.hygiene_rating) < 1 || Number(body.hygiene_rating) > 5)) {
          return sendError(res, 400, 'hygiene_rating phải từ 1 đến 5 sao');
        }
        if (body.comment !== undefined && !String(body.comment).trim()) {
          return sendError(res, 400, 'Nội dung đánh giá không được để trống');
        }
        const updated = await store.updateReview(reviewId, {
          author_name: body.author_name !== undefined ? String(body.author_name).trim().slice(0, 80) : undefined,
          rating: body.rating !== undefined ? Number(body.rating) : undefined,
          hygiene_rating: body.hygiene_rating !== undefined ? Number(body.hygiene_rating) : undefined,
          actual_wait_minutes: body.actual_wait_minutes !== undefined ? Math.min(60, Math.max(1, Math.round(Number(body.actual_wait_minutes)))) : undefined,
          comment: body.comment !== undefined ? String(body.comment).trim().slice(0, 500) : undefined,
          image_url: body.image_url !== undefined ? String(body.image_url).trim().slice(0, 500) : undefined
        });
        const updatedRestaurant = await store.getRestaurantById(existing.restaurant_id);
        return sendOk(res, { review: updated, restaurant: updatedRestaurant }, 'Đã cập nhật đánh giá');
      }

      if (method === 'DELETE') {
        const deleted = await store.deleteReview(reviewId);
        const updatedRestaurant = await store.getRestaurantById(existing.restaurant_id);
        return sendOk(res, { deleted_id: deleted.id, restaurant: updatedRestaurant }, 'Đã xóa đánh giá');
      }
    }

    // ==================== ETA & DETAIL ENDPOINTS ====================
    const etaMatch = pathname.match(/^\/api\/restaurants\/([^/]+)\/eta$/);
    if (etaMatch) {
      const id = decodeURIComponent(etaMatch[1]);
      const row = await store.getRestaurantById(id);
      if (!row) return sendError(res, 404, 'Không tìm thấy quán ăn');

      if (method === 'GET') {
        return sendOk(res, {
          id: row.id,
          name: row.name,
          eta_minutes: row.eta_minutes,
          crowd_status: row.crowd_status,
          active_orders_count: row.active_orders_count,
          eta_updated_at: row.eta_updated_at,
          eta_updated_minutes_ago: row.eta_updated_minutes_ago,
          data_source: row.data_source,
          is_overloaded: row.is_overloaded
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

        const updated = await store.updateRestaurantEta(id, eta, crowd);
        return sendOk(res, updated);
      }
    }

    const menuMatch = pathname.match(/^\/api\/restaurants\/([^/]+)\/express-menu$/);
    if (method === 'GET' && menuMatch) {
      const id = decodeURIComponent(menuMatch[1]);
      const restaurant = await store.getRestaurantById(id);
      if (!restaurant) return sendError(res, 404, 'Không tìm thấy quán ăn');

      const mode = parsedUrl.searchParams.get('mode');
      const currentTime = parsedUrl.searchParams.get('current_time');
      const isPeak = mode === 'peak' ? true : mode === 'full' ? false : isPeakHourNow(currentTime);

      const allMenus = await store.getMenusByRestaurant(id);
      const filteredMenus = isPeak
        ? allMenus.filter((m) => m.is_peak_combo && m.prep_minutes < 5).slice(0, 5)
        : allMenus;

      return sendOk(res, {
        restaurant,
        is_peak_mode: isPeak,
        menus: filteredMenus.length > 0 ? filteredMenus : allMenus.slice(0, 5)
      });
    }

    const detailMatch = pathname.match(/^\/api\/restaurants\/([^/]+)$/);
    if (method === 'GET' && detailMatch) {
      const id = decodeURIComponent(detailMatch[1]);
      const restaurant = await store.getRestaurantById(id);
      if (!restaurant) return sendError(res, 404, 'Không tìm thấy quán ăn');

      const [allMenus, alternative, reviews] = await Promise.all([
        store.getMenusByRestaurant(id),
        store.findAlternativeRestaurant(restaurant.category, restaurant.id),
        store.getReviewsByRestaurant(id)
      ]);

      return sendOk(res, {
        restaurant,
        menus: allMenus,
        alternative_restaurant: alternative,
        reviews,
        buildings: HUST_BUILDINGS
      });
    }

    // ==================== REAL ORDERS ENDPOINTS ====================
    if (method === 'GET' && pathname === '/api/orders') {
      const userId = parsedUrl.searchParams.get('user_id') || '';
      const restaurantId = parsedUrl.searchParams.get('restaurant_id') || '';
      const status = parsedUrl.searchParams.get('status') || '';
      const limit = Number(parsedUrl.searchParams.get('limit') || 40);
      const orders = await store.getOrders({ userId, restaurantId, status, limit });
      return sendOk(res, orders);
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
        user_id = null,
        use_points = false,
        building = 'library_tqb'
      } = body;

      const rest = await store.getRestaurantById(restaurant_id);
      if (!rest) return sendError(res, 400, 'restaurant_id không tồn tại');

      const arrival = Number(arrival_minutes);
      if (!Number.isInteger(arrival) || arrival < 3 || arrival > 30) {
        return sendError(res, 400, 'arrival_minutes phải là số nguyên trong khoảng 3–30 phút');
      }

      let orderItems = [];
      let primaryDishId = dish_id;
      let totalQty = 0;
      let rawPrice = 0;

      if (Array.isArray(items) && items.length > 0) {
        for (const it of items) {
          const qty = Number(it.quantity);
          if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
            return sendError(res, 400, 'quantity của mỗi món phải từ 1 đến 10');
          }
          const menuRow = await store.findMenuItem(it.dish_id, restaurant_id);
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
          rawPrice += menuRow.price * qty;
        }
        primaryDishId = orderItems[0].dish_id;
      } else {
        const qty = Number(quantity);
        if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
          return sendError(res, 400, 'quantity phải là số nguyên từ 1 đến 10');
        }
        const menuRow = await store.findMenuItem(dish_id, restaurant_id);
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
        rawPrice = menuRow.price * qty;
      }

      // Check student loyalty points redemption (50 pts = -5.000đ)
      let voucherDiscount = 0;
      if (use_points && user_id) {
        const u = await store.findUserById(user_id);
        if (u && Number(u.points) >= 50) {
          voucherDiscount = Math.min(5000, rawPrice);
        }
      }
      const totalPrice = Math.max(0, rawPrice - voucherDiscount);

      const numPart = Math.floor(10 + Math.random() * 89);
      const letter = ['A', 'B', 'H', 'K'][Math.floor(Math.random() * 4)];
      const orderCode = `#${letter}${numPart}`;
      const orderId = `${letter}${numPart}-${Date.now().toString().slice(-4)}`;
      const createdAt = new Date().toISOString();
      const payMethod = payment_method === 'momo' ? 'momo' : 'cash';
      const payStatus = payMethod === 'momo' && payment_status === 'paid' ? 'paid' : 'unpaid';
      const receiptCode = payStatus === 'paid' ? `MOMO-${letter}${numPart}-${Date.now().toString().slice(-4)}` : '';
      const paidAt = payStatus === 'paid' ? createdAt : '';

      const createdOrder = await store.createOrder({
        id: orderId,
        order_code: orderCode,
        user_id: user_id || null,
        restaurant_id,
        dish_id: primaryDishId,
        quantity: totalQty,
        items: orderItems,
        total_price: totalPrice,
        arrival_minutes: arrival,
        payment_method: payMethod,
        payment_status: payStatus,
        receipt_code: receiptCode,
        paid_at: paidAt,
        voucher_discount: voucherDiscount,
        building: String(building || 'library_tqb'),
        customer_note: String(customer_note || '').slice(0, 200),
        status: 'received',
        created_at: createdAt
      });

      const refreshedUser = user_id ? await store.findUserById(user_id) : null;
      return sendOk(res, { ...createdOrder, user_points: refreshedUser?.points }, 'Đặt trước thành công', 201);
    }

    const orderStatusMatch = pathname.match(/^\/api\/orders\/([^/]+)\/status$/);
    if (method === 'PATCH' && orderStatusMatch) {
      const orderId = decodeURIComponent(orderStatusMatch[1]);
      const body = await readJsonBody(req);
      const nextStatus = body.status;

      if (!VALID_ORDER_STATUS.has(nextStatus)) {
        return sendError(res, 400, 'status chỉ nhận: received, preparing, ready, completed, cancelled');
      }

      const updated = await store.updateOrderStatus(orderId, nextStatus);
      if (!updated) return sendError(res, 404, 'Không tìm thấy đơn hàng');
      return sendOk(res, updated);
    }

    const orderGetMatch = pathname.match(/^\/api\/orders\/([^/]+)$/);
    if (method === 'GET' && orderGetMatch) {
      const orderId = decodeURIComponent(orderGetMatch[1]);
      const existing = await store.getOrderById(orderId);
      if (!existing) return sendError(res, 404, 'Không tìm thấy đơn hàng');
      return sendOk(res, existing);
    }

    // ==================== MAPS ENDPOINTS ====================
    if (method === 'GET' && pathname === '/api/maps/config') {
      return sendOk(res, {
        has_google_maps_key: Boolean(process.env.GOOGLE_MAPS_API_KEY),
        center: HUST_CENTER,
        buildings: HUST_BUILDINGS,
        total_restaurants: await store.getRestaurantCount()
      });
    }

    if (method === 'POST' && pathname === '/api/maps/sync-hust') {
      const body = await readJsonBody(req);
      const apiKey = body.api_key || process.env.GOOGLE_MAPS_API_KEY;
      const provider = body.provider || (apiKey ? 'google' : 'osm');

      if (provider === 'google') {
        if (!apiKey) {
          return sendError(res, 400, 'Chưa cấu hình GOOGLE_MAPS_API_KEY trong file .env.');
        }
        const placesUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${HUST_CENTER.lat},${HUST_CENTER.lng}&radius=700&type=restaurant&language=vi&key=${encodeURIComponent(apiKey)}`;
        const resp = await fetch(placesUrl);
        const json = await resp.json();
        if (!resp.ok || (json.status !== 'OK' && json.status !== 'ZERO_RESULTS')) {
          return sendError(res, 400, `Google Places API lỗi: ${json.error_message || json.status}`);
        }
        const inserted = await upsertExternalPlaces(store, (json.results || []).slice(0, 12).map((p) => ({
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

      const overpassQuery = `[out:json][timeout:12];(node["amenity"~"restaurant|fast_food|cafe"](around:750,${HUST_CENTER.lat},${HUST_CENTER.lng}););out body 20;`;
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
      const inserted = await upsertExternalPlaces(store, elements.slice(0, 15).map((el) => ({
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

async function upsertExternalPlaces(store, places, source) {
  let count = 0;
  const fallbackImgs = {
    com: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    bun_pho: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80',
    fast_food: 'https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80'
  };

  for (const p of places) {
    const id = `${source}-${slugify(p.name) || p.place_id}`;
    const cat = inferCategoryFromName(p.name);
    const dist = Math.max(50, haversineMeters(HUST_CENTER.lat, HUST_CENTER.lng, p.lat, p.lng));
    const walk = Math.max(1, Math.round(dist / 78));
    const img = fallbackImgs[cat];

    const inserted = await store.insertPlace(
      {
        id,
        name: p.name,
        address: p.address,
        category: cat,
        distance_meters: dist,
        walk_minutes: walk,
        crowd_status: 'empty',
        eta_minutes: 4,
        hygiene_score: Math.min(5, Math.max(4.1, Number(p.rating) || 4.5)),
        review_count: Number(p.reviews) || 120,
        trust_badges: ['clean', 'under_5min', 'hust_favorite'],
        portion_note: 'Suất ăn sinh viên phục vụ nhanh quanh Bách Khoa',
        data_source: source === 'google' ? 'Google Places API' : 'OpenStreetMap Live Sync',
        image_url: img,
        lat: p.lat,
        lng: p.lng,
        google_place_id: p.place_id
      },
      {
        id: `m-${id}-1`,
        restaurant_id: id,
        dish_name: `Suất đặc biệt - ${p.name}`,
        description: 'Combo giờ cao điểm phục vụ nhanh cho sinh viên Bách Khoa.',
        price: 35000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm trà đá miễn phí',
        is_best_seller: true,
        image_url: img
      }
    );
    if (inserted) count++;
  }
  return count;
}

module.exports = { handleApi };
