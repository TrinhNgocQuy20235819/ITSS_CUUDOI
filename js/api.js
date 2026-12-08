/**
 * API Client cho HUST Lunch Express
 * - Khi chạy qua Backend Server (`http://localhost:3000`), gọi REST API thật + SQLite.
 * - Khi mở trực tiếp file HTML (`file://`), tự động chuyển sang bộ giả lập chuẩn cùng contract JSON.
 */
(function () {
  const IS_HTTP = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const STORAGE_ORDERS_KEY = 'hust_lunch_fallback_orders_v1';
  const STORAGE_USERS_KEY = 'hust_lunch_fallback_users_v1';

  const BADGE_LABELS = {
    clean: 'Quán sạch sẽ',
    under_5min: 'Lên món <5p',
    hust_favorite: 'SV HUST hay ăn'
  };

  function enrichRestaurant(r) {
    const best = r.menus.find((m) => m.is_best_seller) || r.menus[0];
    return {
      ...r,
      is_overloaded: r.eta_minutes > 15,
      trust_badges_vi: (r.trust_badges || []).map((b) => ({ code: b, label: BADGE_LABELS[b] || b })),
      google_maps_url: `https://www.google.com/maps/dir/?api=1&origin=21.0046,105.8431&destination=${r.lat},${r.lng}&travelmode=walking`,
      best_seller: best
    };
  }

  async function requestJson(url, options = {}) {
    if (!IS_HTTP) {
      return fallbackRouter(url, options);
    }
    try {
      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options
      });
      const data = await res.json();
      if (!res.ok || data.status === 'error') {
        // Trên Vercel serverless stateless, nếu container mới chưa có đơn trong /tmp thì lấy từ localStorage backup
        if (res.status === 404 && url.startsWith('/api/orders/')) {
          return fallbackRouter(url, options);
        }
        throw new Error(data.detail || data.message || 'Lỗi kết nối API');
      }
      // Đồng bộ bản sao đơn vào localStorage để chống mất dữ liệu khi container Vercel cold-start
      if (url === '/api/orders' && options.method === 'POST' && data?.data?.order_id) {
        const store = JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || '{}');
        store[data.data.order_id] = data.data;
        localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(store));
      } else if (url.startsWith('/api/orders/') && url.endsWith('/status') && data?.data?.order_id) {
        const store = JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || '{}');
        store[data.data.order_id] = data.data;
        localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(store));
      }
      return data;
    } catch (err) {
      if (err instanceof TypeError) {
        return fallbackRouter(url, options);
      }
      throw err;
    }
  }

  // Fallback hoàn chỉnh khi mở file:// không chạy Node server
  function fallbackRouter(urlStr, options) {
    const u = new URL(urlStr, 'http://localhost');
    const path = u.pathname;
    const method = (options.method || 'GET').toUpperCase();
    const list = (window.HUST_FALLBACK_RESTAURANTS || []).map(enrichRestaurant);

    if (path === '/api/auth/register' && method === 'POST') {
      const body = JSON.parse(options.body || '{}');
      const users = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || '[]');
      const email = String(body.email || '').trim().toLowerCase();
      if (!body.full_name || !email || !body.password || body.password.length < 6) {
        throw new Error('Vui lòng nhập đầy đủ thông tin (mật khẩu >= 6 ký tự)');
      }
      if (users.some((u) => u.email === email)) throw new Error('Email này đã được đăng ký');
      const user = {
        id: `u-${Date.now().toString(36)}`,
        full_name: body.full_name,
        student_id: body.student_id || 'HUST',
        email,
        phone: body.phone || '',
        password: body.password
      };
      users.push(user);
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
      const { password, ...safeUser } = user;
      return { status: 'OK', message: 'OK', data: { user: safeUser, token: `local-${user.id}` } };
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const body = JSON.parse(options.body || '{}');
      const iden = String(body.identifier || body.email || '').trim().toLowerCase();
      const users = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || '[]');
      if ((iden === 'sv.hust@sis.hust.edu.vn' || iden === '20220001') && body.password === '123456') {
        return {
          status: 'OK',
          message: 'OK',
          data: {
            user: { id: 'user-demo-hust', full_name: 'Nguyễn Minh Đức', student_id: '20220001', email: 'sv.hust@sis.hust.edu.vn', phone: '0987654321' },
            token: 'local-demo-hust'
          }
        };
      }
      const found = users.find((u) => (u.email === iden || u.student_id.toLowerCase() === iden || u.phone === iden) && u.password === body.password);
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
        return (b.hygiene_score * 100 - b.distance_meters * 0.15) - (a.hygiene_score * 100 - a.distance_meters * 0.15);
      });
      return { status: 'OK', message: 'OK', data: sorted.slice(0, 3) };
    }

    if (path === '/api/restaurants/hunger-rescue') {
      const ex = u.searchParams.get('exclude_restaurant_id') || '';
      const pool = list.filter((r) => r.hygiene_score >= 4.0 && r.eta_minutes <= 15);
      const cands = ex && pool.length > 1 ? pool.filter((r) => r.id !== ex) : pool;
      const pick = cands[Math.floor(Math.random() * cands.length)];
      return { status: 'OK', message: 'OK', data: { restaurant: pick, best_seller: pick.best_seller } };
    }

    if (path === '/api/restaurants') {
      const cat = u.searchParams.get('category') || 'all';
      const q = (u.searchParams.get('q') || '').trim().toLowerCase();
      let resList = cat === 'all' ? list : list.filter((r) => r.category === cat);
      if (q) {
        resList = resList.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.address.toLowerCase().includes(q) ||
            r.menus.some((m) => m.dish_name.toLowerCase().includes(q))
        );
      }
      return { status: 'OK', message: 'OK', data: resList };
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
      const alt = list.find((item) => item.category === r.category && item.eta_minutes <= 15 && item.id !== r.id) ||
        list.find((item) => item.eta_minutes <= 15 && item.id !== r.id);
      return { status: 'OK', message: 'OK', data: { restaurant: r, menus: r.menus, alternative_restaurant: alt || null } };
    }

    if (path === '/api/orders' && method === 'GET') {
      const uid = u.searchParams.get('user_id') || '';
      const store = JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || '{}');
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
      const total = items.reduce((s, x) => s + x.price * x.quantity, 0);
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
        total_price: total,
        arrival_minutes: Number(body.arrival_minutes) || 5,
        payment_method: body.payment_method || 'cash',
        payment_status: body.payment_status || 'unpaid',
        customer_note: body.customer_note || '',
        status: 'received',
        created_at: new Date().toISOString()
      };
      const store = JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || '{}');
      store[orderId] = order;
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(store));
      return { status: 'OK', message: 'OK', data: order };
    }

    const statusMatch = path.match(/^\/api\/orders\/([^/]+)\/status$/);
    if (statusMatch && method === 'PATCH') {
      const orderId = decodeURIComponent(statusMatch[1]);
      const body = JSON.parse(options.body || '{}');
      const store = JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || '{}');
      if (!store[orderId]) throw new Error('Không tìm thấy đơn hàng');
      store[orderId].status = body.status;
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(store));
      return { status: 'OK', message: 'OK', data: store[orderId] };
    }

    const orderGetMatch = path.match(/^\/api\/orders\/([^/]+)$/);
    if (orderGetMatch) {
      const orderId = decodeURIComponent(orderGetMatch[1]);
      const store = JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || '{}');
      if (!store[orderId]) throw new Error('Không tìm thấy đơn hàng');
      return { status: 'OK', message: 'OK', data: store[orderId] };
    }

    if (path === '/api/maps/config') {
      return {
        status: 'OK',
        message: 'OK',
        data: { has_google_maps_key: false, center: window.HUST_FALLBACK_CENTER, total_restaurants: list.length }
      };
    }

    throw new Error('Chế độ file:// không hỗ trợ gọi trực tiếp API ngoài — hãy chạy `npm start`');
  }

  window.API = {
    login(payload) {
      return requestJson('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) });
    },
    register(payload) {
      return requestJson('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    },
    getOrdersByUser(userId = '') {
      const qs = userId ? `?user_id=${encodeURIComponent(userId)}` : '';
      return requestJson(`/api/orders${qs}`);
    },
    getQuickPick(category = 'all') {
      return requestJson(`/api/restaurants/quick-pick?category=${encodeURIComponent(category)}`);
    },
    getRestaurants({ category = 'all', badge = '', q = '' } = {}) {
      const params = new URLSearchParams();
      if (category) params.set('category', category);
      if (badge) params.set('badge', badge);
      if (q) params.set('q', q);
      return requestJson(`/api/restaurants?${params.toString()}`);
    },
    getRestaurantDetail(id) {
      return requestJson(`/api/restaurants/${encodeURIComponent(id)}`);
    },
    getExpressMenu(id, mode = '') {
      const qs = mode ? `?mode=${encodeURIComponent(mode)}` : '';
      return requestJson(`/api/restaurants/${encodeURIComponent(id)}/express-menu${qs}`);
    },
    getHungerRescue(excludeId = '', category = 'all') {
      const params = new URLSearchParams();
      if (excludeId) params.set('exclude_restaurant_id', excludeId);
      if (category) params.set('category', category);
      return requestJson(`/api/restaurants/hunger-rescue?${params.toString()}`);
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
