/**
 * API Client cho HUST Lunch Express
 * - Khi chạy qua Backend Server (`http://` / `https://`), gọi REST API thật từ CSDL (SQLite / PostgreSQL / MySQL).
 * - Không lưu hay giả lập đơn hàng giả trong chế độ HTTP; mọi đơn hàng, đánh giá, ETA và số đơn đang chờ đều lấy thật từ DB.
 * - Chỉ dùng fallback tĩnh khi mở trực tiếp file HTML qua giao thức `file://`.
 */
(function () {
  const IS_HTTP = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const STORAGE_FILE_ORDERS_KEY = 'hust_lunch_file_only_orders_v2';
  const STORAGE_FILE_REVIEWS_KEY = 'hust_lunch_file_only_reviews_v2';
  const STORAGE_FILE_USERS_KEY = 'hust_lunch_file_only_users_v2';

  const BADGE_LABELS = {
    clean: 'Quán sạch sẽ',
    under_5min: 'Lên món <5p',
    hust_favorite: 'SV HUST hay ăn'
  };

  function haversineMeters(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function enrichRestaurant(r, buildingId = '') {
    const buildings = window.HUST_FALLBACK_BUILDINGS || [];
    const targetB = buildings.find((b) => b.id === buildingId) || buildings[0];
    const menus = (r.menus || []).map((m) => ({ ...m }));
    const mainDishes = menus.filter((m) => !m.is_addon);
    const best = mainDishes.find((m) => m.is_best_seller) || mainDishes[0] || menus[0];
    const dist = buildingId && targetB ? Math.max(40, haversineMeters(targetB.lat, targetB.lng, r.lat, r.lng)) : r.distance_meters;
    return {
      ...r,
      distance_meters: dist,
      walk_minutes: buildingId && targetB ? Math.max(1, Math.round(dist / 78)) : r.walk_minutes,
      target_building_name: targetB ? targetB.name : 'Thư viện Tạ Quang Bửu',
      active_orders_count: r.active_orders_count || 0,
      eta_updated_minutes_ago: r.eta_updated_minutes_ago ?? 2,
      is_overloaded: r.eta_minutes > 15,
      trust_badges_vi: (r.trust_badges || []).map((b) => ({ code: b, label: BADGE_LABELS[b] || b })),
      google_maps_url: `https://www.google.com/maps/dir/?api=1&origin=21.0046,105.8431&destination=${r.lat},${r.lng}&travelmode=walking`,
      best_seller: best,
      menus
    };
  }

  async function requestJson(url, options = {}) {
    if (!IS_HTTP) {
      return fallbackRouter(url, options);
    }
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    const data = await res.json();
    if (!res.ok || data.status === 'error') {
      throw new Error(data.detail || data.message || 'Lỗi kết nối API');
    }
    return data;
  }

  function applyBudgetAndBuilding(list, buildingId, maxPriceStr) {
    let items = list.map((r) => enrichRestaurant(r, buildingId));
    const maxP = Number(maxPriceStr);
    if (Number.isFinite(maxP) && maxP > 0) {
      items = items.filter((r) => (r.menus || []).filter((m) => !m.is_addon).some((m) => m.price <= maxP));
    }
    return items;
  }

  function getFileReviews() {
    const raw = localStorage.getItem(STORAGE_FILE_REVIEWS_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fallback to seed reviews
      }
    }
    return [...(window.HUST_FALLBACK_REVIEWS || [])];
  }

  // Fallback chỉ dùng khi mở trực tiếp file:// không chạy server
  function fallbackRouter(urlStr, options) {
    const u = new URL(urlStr, 'http://localhost');
    const path = u.pathname;
    const method = (options.method || 'GET').toUpperCase();
    const building = u.searchParams.get('building') || '';
    const maxPrice = u.searchParams.get('max_price') || '';
    const list = applyBudgetAndBuilding(window.HUST_FALLBACK_RESTAURANTS || [], building, maxPrice);

    if (path === '/api/health') {
      return {
        status: 'OK',
        message: 'OK',
        data: {
          ok: true,
          db_client: 'file-static',
          restaurants_count: (window.HUST_FALLBACK_RESTAURANTS || []).length,
          buildings: window.HUST_FALLBACK_BUILDINGS || []
        }
      };
    }

    if (path === '/api/auth/sso-hust' && method === 'POST') {
      return {
        status: 'OK',
        message: 'OK',
        data: {
          user: { id: 'user-demo-hust', full_name: 'Nguyễn Minh Đức', student_id: '20220001', email: 'sv.hust@sis.hust.edu.vn', phone: '0987654321', points: 120, auth_provider: 'sso_hust' },
          token: 'file-sso-hust'
        }
      };
    }

    if (path === '/api/auth/quick' && method === 'POST') {
      const body = JSON.parse(options.body || '{}');
      const iden = String(body.identifier || '').trim();
      if (!iden || iden.length < 4) throw new Error('Vui lòng nhập MSSV hoặc SĐT (>= 4 ký tự)');
      return {
        status: 'OK',
        message: 'OK',
        data: {
          user: {
            id: `u-q-${iden}`,
            full_name: body.full_name || `SV HUST (${iden})`,
            student_id: iden.toUpperCase(),
            email: `${iden}@quick.sis.hust.edu.vn`,
            phone: /^0\d+$/.test(iden) ? iden : '',
            points: 50,
            auth_provider: 'quick'
          },
          token: `file-quick-${iden}`
        }
      };
    }

    if (path === '/api/auth/register' && method === 'POST') {
      const body = JSON.parse(options.body || '{}');
      const users = JSON.parse(localStorage.getItem(STORAGE_FILE_USERS_KEY) || '[]');
      const email = String(body.email || '').trim().toLowerCase();
      if (!body.full_name || !email || !body.password || body.password.length < 6) {
        throw new Error('Vui lòng nhập đầy đủ thông tin (mật khẩu >= 6 ký tự)');
      }
      if (users.some((item) => item.email === email)) throw new Error('Email này đã được đăng ký');
      const user = {
        id: `u-${Date.now().toString(36)}`,
        full_name: body.full_name,
        student_id: body.student_id || 'HUST',
        email,
        phone: body.phone || '',
        points: 50,
        password: body.password
      };
      users.push(user);
      localStorage.setItem(STORAGE_FILE_USERS_KEY, JSON.stringify(users));
      const { password, ...safeUser } = user;
      return { status: 'OK', message: 'OK', data: { user: safeUser, token: `local-${user.id}` } };
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const body = JSON.parse(options.body || '{}');
      const iden = String(body.identifier || body.email || '').trim().toLowerCase();
      const users = JSON.parse(localStorage.getItem(STORAGE_FILE_USERS_KEY) || '[]');
      if ((iden === 'sv.hust@sis.hust.edu.vn' || iden === '20220001') && body.password === '123456') {
        return {
          status: 'OK',
          message: 'OK',
          data: {
            user: { id: 'user-demo-hust', full_name: 'Nguyễn Minh Đức', student_id: '20220001', email: 'sv.hust@sis.hust.edu.vn', phone: '0987654321', points: 120 },
            token: 'local-demo-hust'
          }
        };
      }
      const found = users.find((item) => (item.email === iden || item.student_id.toLowerCase() === iden || item.phone === iden) && item.password === body.password);
      if (!found) throw new Error('Sai tài khoản hoặc mật khẩu');
      const { password, ...safeUser } = found;
      return { status: 'OK', message: 'OK', data: { user: safeUser, token: `local-${found.id}` } };
    }

    if (path === '/api/restaurants/quick-pick') {
      const cat = u.searchParams.get('category') || 'all';
      const filtered = cat === 'all' ? list : list.filter((r) => r.category === cat);
      const cw = { empty: 0, medium: 1, crowded: 3 };
      const sorted = [...filtered].sort((a, b) => {
        if (a.is_overloaded !== b.is_overloaded) return a.is_overloaded ? 1 : -1;
        const cDiff = (cw[a.crowd_status] ?? 2) - (cw[b.crowd_status] ?? 2);
        if (cDiff !== 0) return cDiff;
        return (b.hygiene_score * 100 - b.distance_meters * 0.18) - (a.hygiene_score * 100 - a.distance_meters * 0.18);
      });
      return { status: 'OK', message: 'OK', data: sorted.slice(0, 3) };
    }

    if (path === '/api/restaurants/hunger-rescue') {
      const ex = u.searchParams.get('exclude_restaurant_id') || '';
      const cat = u.searchParams.get('category') || 'all';
      const pool = list.filter((r) => (cat === 'all' || r.category === cat) && r.hygiene_score >= 4.0 && r.eta_minutes <= 15);
      const cands = ex && pool.length > 1 ? pool.filter((r) => r.id !== ex) : pool;
      if (!cands.length) throw new Error('Không tìm thấy quán phù hợp bộ lọc');
      const pick = cands[Math.floor(Math.random() * cands.length)];
      return { status: 'OK', message: 'OK', data: { restaurant: pick, best_seller: pick.best_seller } };
    }

    if (path === '/api/restaurants') {
      const cat = u.searchParams.get('category') || 'all';
      const q = (u.searchParams.get('q') || '').trim().toLowerCase();
      let resList = cat === 'all' ? list : list.filter((r) => r.category === cat);
      if (q) {
        resList = resList.filter(
          (r) => r.name.toLowerCase().includes(q) || r.address.toLowerCase().includes(q) || r.menus.some((m) => m.dish_name.toLowerCase().includes(q))
        );
      }
      return { status: 'OK', message: 'OK', data: resList };
    }

    const revRestMatch = path.match(/^\/api\/restaurants\/([^/]+)\/reviews$/);
    if (revRestMatch) {
      const rid = decodeURIComponent(revRestMatch[1]);
      const r = list.find((item) => item.id === rid);
      if (!r) throw new Error('Không tìm thấy quán ăn');
      const allRevs = getFileReviews();
      if (method === 'GET') {
        return { status: 'OK', message: 'OK', data: { restaurant: r, reviews: allRevs.filter((x) => x.restaurant_id === rid) } };
      }
      if (method === 'POST') {
        const body = JSON.parse(options.body || '{}');
        const created = {
          id: `rev-${Date.now().toString(36)}`,
          restaurant_id: rid,
          user_id: body.user_id || null,
          author_name: body.author_name || 'Sinh viên HUST',
          author_mssv: body.author_mssv || '',
          rating: Number(body.rating) || 5,
          hygiene_rating: Number(body.hygiene_rating) || 5,
          actual_wait_minutes: Number(body.actual_wait_minutes) || 4,
          comment: body.comment || '',
          image_url: body.image_url || '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          minutes_ago: 0
        };
        allRevs.unshift(created);
        localStorage.setItem(STORAGE_FILE_REVIEWS_KEY, JSON.stringify(allRevs));
        return { status: 'OK', message: 'OK', data: { review: created, restaurant: r } };
      }
    }

    const revItemMatch = path.match(/^\/api\/reviews\/([^/]+)$/);
    if (revItemMatch) {
      const revId = decodeURIComponent(revItemMatch[1]);
      const allRevs = getFileReviews();
      const idx = allRevs.findIndex((x) => x.id === revId);
      if (idx === -1) throw new Error('Không tìm thấy đánh giá');
      if (method === 'PATCH') {
        const body = JSON.parse(options.body || '{}');
        allRevs[idx] = { ...allRevs[idx], ...body, updated_at: new Date().toISOString(), minutes_ago: 0 };
        localStorage.setItem(STORAGE_FILE_REVIEWS_KEY, JSON.stringify(allRevs));
        const r = list.find((item) => item.id === allRevs[idx].restaurant_id);
        return { status: 'OK', message: 'OK', data: { review: allRevs[idx], restaurant: r } };
      }
      if (method === 'DELETE') {
        const [removed] = allRevs.splice(idx, 1);
        localStorage.setItem(STORAGE_FILE_REVIEWS_KEY, JSON.stringify(allRevs));
        const r = list.find((item) => item.id === removed.restaurant_id);
        return { status: 'OK', message: 'OK', data: { deleted_id: removed.id, restaurant: r } };
      }
    }

    const menuMatch = path.match(/^\/api\/restaurants\/([^/]+)\/express-menu$/);
    if (menuMatch) {
      const id = decodeURIComponent(menuMatch[1]);
      const r = list.find((item) => item.id === id);
      if (!r) throw new Error('Không tìm thấy quán ăn');
      const mode = u.searchParams.get('mode');
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes();
      const isPeak = mode === 'peak' ? true : mode === 'full' ? false : mins >= 690 && mins <= 780;
      const menus = isPeak ? r.menus.filter((m) => m.is_peak_combo && m.prep_minutes < 5).slice(0, 5) : r.menus;
      return { status: 'OK', message: 'OK', data: { restaurant: r, is_peak_mode: isPeak, menus: menus.length ? menus : r.menus } };
    }

    const detailMatch = path.match(/^\/api\/restaurants\/([^/]+)$/);
    if (detailMatch) {
      const id = decodeURIComponent(detailMatch[1]);
      const r = list.find((item) => item.id === id);
      if (!r) throw new Error('Không tìm thấy quán ăn');
      const alt = list.find((item) => item.category === r.category && item.eta_minutes <= 15 && item.id !== r.id) || list.find((item) => item.eta_minutes <= 15 && item.id !== r.id);
      const reviews = getFileReviews().filter((rv) => rv.restaurant_id === id);
      return { status: 'OK', message: 'OK', data: { restaurant: r, menus: r.menus, alternative_restaurant: alt || null, reviews, buildings: window.HUST_FALLBACK_BUILDINGS || [] } };
    }

    if (path === '/api/orders' && method === 'GET') {
      const uid = u.searchParams.get('user_id') || '';
      const store = JSON.parse(localStorage.getItem(STORAGE_FILE_ORDERS_KEY) || '{}');
      const rows = Object.values(store).filter((o) => !uid || o.user_id === uid).reverse();
      return { status: 'OK', message: 'OK', data: rows };
    }

    if (path === '/api/orders' && method === 'POST') {
      const body = JSON.parse(options.body || '{}');
      const r = list.find((item) => item.id === body.restaurant_id);
      if (!r) throw new Error('Quán ăn không hợp lệ');
      const orderCode = `#A${Math.floor(10 + Math.random() * 89)}`;
      const orderId = `${orderCode.slice(1)}-${Date.now().toString().slice(-4)}`;
      const items = (body.items || []).map((it) => {
        const m = r.menus.find((x) => x.id === it.dish_id) || r.menus[0];
        return { dish_id: m.id, dish_name: m.dish_name, price: m.price, quantity: it.quantity, image_url: m.image_url };
      });
      const rawTotal = items.reduce((s, x) => s + x.price * x.quantity, 0);
      const discount = body.use_points ? 5000 : 0;
      const nowIso = new Date().toISOString();
      const order = {
        order_id: orderId,
        order_code: orderCode,
        user_id: body.user_id || null,
        restaurant_id: r.id,
        restaurant_name: r.name,
        restaurant_address: r.address,
        restaurant_image: r.image_url,
        restaurant_lat: r.lat,
        restaurant_lng: r.lng,
        items,
        total_price: Math.max(0, rawTotal - discount),
        voucher_discount: discount,
        arrival_minutes: Number(body.arrival_minutes) || 5,
        payment_method: body.payment_method || 'cash',
        payment_status: body.payment_status || 'unpaid',
        receipt_code: body.payment_status === 'paid' ? `MOMO-${orderCode.slice(1)}` : '',
        paid_at: body.payment_status === 'paid' ? nowIso : '',
        building: body.building || 'library_tqb',
        customer_note: body.customer_note || '',
        status: 'received',
        created_at: nowIso
      };
      const store = JSON.parse(localStorage.getItem(STORAGE_FILE_ORDERS_KEY) || '{}');
      store[orderId] = order;
      localStorage.setItem(STORAGE_FILE_ORDERS_KEY, JSON.stringify(store));
      return { status: 'OK', message: 'OK', data: order };
    }

    const statusMatch = path.match(/^\/api\/orders\/([^/]+)\/status$/);
    if (statusMatch && method === 'PATCH') {
      const orderId = decodeURIComponent(statusMatch[1]);
      const body = JSON.parse(options.body || '{}');
      const store = JSON.parse(localStorage.getItem(STORAGE_FILE_ORDERS_KEY) || '{}');
      if (!store[orderId]) throw new Error('Không tìm thấy đơn hàng');
      store[orderId].status = body.status;
      localStorage.setItem(STORAGE_FILE_ORDERS_KEY, JSON.stringify(store));
      return { status: 'OK', message: 'OK', data: store[orderId] };
    }

    const orderGetMatch = path.match(/^\/api\/orders\/([^/]+)$/);
    if (orderGetMatch) {
      const orderId = decodeURIComponent(orderGetMatch[1]);
      const store = JSON.parse(localStorage.getItem(STORAGE_FILE_ORDERS_KEY) || '{}');
      if (!store[orderId]) throw new Error('Không tìm thấy đơn hàng');
      return { status: 'OK', message: 'OK', data: store[orderId] };
    }

    if (path === '/api/maps/config') {
      return {
        status: 'OK',
        message: 'OK',
        data: { has_google_maps_key: false, center: window.HUST_FALLBACK_CENTER, buildings: window.HUST_FALLBACK_BUILDINGS || [], total_restaurants: list.length }
      };
    }

    throw new Error('Chế độ file:// không hỗ trợ gọi API ngoài — hãy chạy `npm start`');
  }

  window.API = {
    getHealth() {
      return requestJson('/api/health');
    },
    login(payload) {
      return requestJson('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) });
    },
    register(payload) {
      return requestJson('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    },
    ssoHustLogin() {
      return requestJson('/api/auth/sso-hust', { method: 'POST', body: '{}' });
    },
    quickLogin(payload) {
      return requestJson('/api/auth/quick', { method: 'POST', body: JSON.stringify(payload) });
    },
    getMe(userId) {
      return requestJson(`/api/auth/me?user_id=${encodeURIComponent(userId)}`);
    },
    getOrders(params = {}) {
      const qs = new URLSearchParams();
      if (params.user_id) qs.set('user_id', params.user_id);
      if (params.restaurant_id) qs.set('restaurant_id', params.restaurant_id);
      if (params.status) qs.set('status', params.status);
      if (params.limit) qs.set('limit', String(params.limit));
      const str = qs.toString();
      return requestJson(`/api/orders${str ? '?' + str : ''}`);
    },
    getOrdersByUser(userId = '') {
      return this.getOrders({ user_id: userId });
    },
    getQuickPick(category = 'all', { building = '', maxPrice = '' } = {}) {
      const qs = new URLSearchParams();
      qs.set('category', category || 'all');
      if (building) qs.set('building', building);
      if (maxPrice) qs.set('max_price', String(maxPrice));
      return requestJson(`/api/restaurants/quick-pick?${qs.toString()}`);
    },
    getRestaurants({ category = 'all', badge = '', q = '', building = '', maxPrice = '' } = {}) {
      const params = new URLSearchParams();
      if (category) params.set('category', category);
      if (badge) params.set('badge', badge);
      if (q) params.set('q', q);
      if (building) params.set('building', building);
      if (maxPrice) params.set('max_price', String(maxPrice));
      return requestJson(`/api/restaurants?${params.toString()}`);
    },
    getRestaurantDetail(id) {
      return requestJson(`/api/restaurants/${encodeURIComponent(id)}`);
    },
    getExpressMenu(id, mode = '') {
      const qs = mode ? `?mode=${encodeURIComponent(mode)}` : '';
      return requestJson(`/api/restaurants/${encodeURIComponent(id)}/express-menu${qs}`);
    },
    getHungerRescue(excludeId = '', category = 'all', { building = '', maxPrice = '' } = {}) {
      const params = new URLSearchParams();
      if (excludeId) params.set('exclude_restaurant_id', excludeId);
      if (category) params.set('category', category);
      if (building) params.set('building', building);
      if (maxPrice) params.set('max_price', String(maxPrice));
      return requestJson(`/api/restaurants/hunger-rescue?${params.toString()}`);
    },
    getReviews(restaurantId) {
      return requestJson(`/api/restaurants/${encodeURIComponent(restaurantId)}/reviews`);
    },
    createReview(restaurantId, payload) {
      return requestJson(`/api/restaurants/${encodeURIComponent(restaurantId)}/reviews`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    updateReview(reviewId, payload) {
      return requestJson(`/api/reviews/${encodeURIComponent(reviewId)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
    },
    deleteReview(reviewId) {
      return requestJson(`/api/reviews/${encodeURIComponent(reviewId)}`, {
        method: 'DELETE'
      });
    },
    createOrder(payload) {
      return requestJson('/api/orders', { method: 'POST', body: JSON.stringify(payload) });
    },
    getOrder(orderId) {
      return requestJson(`/api/orders/${encodeURIComponent(orderId)}`);
    },
    updateOrderStatus(orderId, status) {
      return requestJson(`/api/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
    },
    getMapsConfig() {
      return requestJson('/api/maps/config');
    },
    syncMapsHust(payload = {}) {
      return requestJson('/api/maps/sync-hust', { method: 'POST', body: JSON.stringify(payload) });
    }
  };
})();
