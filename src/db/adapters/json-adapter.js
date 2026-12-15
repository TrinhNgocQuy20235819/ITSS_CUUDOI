const fs = require('node:fs');
const {
  SEED_RESTAURANTS,
  SEED_REVIEWS,
  SEED_ORDERS
} = require('../../seed');
const {
  hashPassword,
  formatMenuItem,
  formatRestaurant,
  formatOrder,
  formatReview,
  formatUser
} = require('../helpers');

function createJsonAdapter(filePath) {
  let state = null;

  function load() {
    if (state) return state;
    if (fs.existsSync(filePath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (parsed && Array.isArray(parsed.restaurants) && parsed.restaurants.length >= 50) {
          state = parsed;
          return state;
        }
      } catch {
        // Re-seed if corrupted or stale schema
      }
    }

    const menus = [];
    const restaurants = SEED_RESTAURANTS.map((r) => {
      for (const m of r.menus || []) {
        menus.push({
          ...m,
          restaurant_id: r.id,
          is_peak_combo: m.is_peak_combo ? 1 : 0,
          is_best_seller: m.is_best_seller ? 1 : 0,
          is_addon: m.is_addon ? 1 : 0
        });
      }
      return {
        ...r,
        trust_badges: JSON.stringify(r.trust_badges || []),
        google_place_id: r.google_place_id || ''
      };
    });

    state = {
      restaurants,
      menus,
      users: [
        {
          id: 'user-demo-hust',
          full_name: 'Nguyễn Minh Đức',
          student_id: '20220001',
          email: 'sv.hust@sis.hust.edu.vn',
          phone: '0987654321',
          password_hash: hashPassword('123456'),
          points: 120,
          auth_provider: 'sso_hust',
          created_at: new Date().toISOString()
        },
        {
          id: 'u-sv-linh',
          full_name: 'Trần Khánh Linh',
          student_id: '20234102',
          email: 'linh.tk234102@sis.hust.edu.vn',
          phone: '0912345602',
          password_hash: hashPassword('123456'),
          points: 85,
          auth_provider: 'password',
          created_at: new Date().toISOString()
        }
      ],
      orders: SEED_ORDERS.map((o) => ({
        ...o,
        items_json: JSON.stringify(o.items || [])
      })),
      reviews: SEED_REVIEWS.map((rv) => ({
        ...rv,
        updated_at: rv.updated_at || rv.created_at
      }))
    };
    save();
    return state;
  }

  function save() {
    try {
      fs.writeFileSync(filePath, JSON.stringify(state), 'utf8');
    } catch {
      // Safe fallback in memory when /tmp unavailable
    }
  }

  function activeOrderCount(restaurantId) {
    const s = load();
    return s.orders.filter(
      (o) => o.restaurant_id === restaurantId && (o.status === 'received' || o.status === 'preparing')
    ).length;
  }

  function recalculateEta(restaurantId) {
    const s = load();
    const rest = s.restaurants.find((r) => r.id === restaurantId);
    if (!rest) return;
    const cnt = activeOrderCount(restaurantId);
    const basePrep = Math.max(2, Math.min(8, Number(rest.eta_minutes) - Math.max(0, cnt - 1) * 2));
    let finalEta = cnt === 0 ? Math.min(Number(rest.eta_minutes), 10) : Math.max(Number(rest.eta_minutes), basePrep + cnt * 2);
    if (rest.id === 'pho-bo-thanh-long' || rest.id === 'com-tam-le-thanh-nghi') {
      finalEta = Math.max(16, finalEta);
    }
    rest.eta_minutes = finalEta;
    rest.crowd_status = finalEta > 15 ? 'crowded' : finalEta > 6 ? 'medium' : 'empty';
    rest.eta_updated_at = new Date().toISOString();
  }

  function recalculateRating(restaurantId) {
    const s = load();
    const rest = s.restaurants.find((r) => r.id === restaurantId);
    if (!rest) return;
    const seedMatch = SEED_RESTAURANTS.find((r) => r.id === restaurantId);
    const seedRevCount = SEED_REVIEWS.filter((rv) => rv.restaurant_id === restaurantId).length;
    const baseScore = seedMatch ? seedMatch.hygiene_score : Number(rest.hygiene_score) || 4.5;
    const baseCount = seedMatch ? Math.max(0, seedMatch.review_count - seedRevCount) : Math.max(0, Number(rest.review_count) - seedRevCount);
    const revs = s.reviews.filter((rv) => rv.restaurant_id === restaurantId);
    if (revs.length > 0) {
      const avg = revs.reduce((acc, rv) => acc + Number(rv.hygiene_rating ?? rv.rating), 0) / revs.length;
      const w = Math.min(10, revs.length * 2);
      rest.hygiene_score = Number(((baseScore * 3 + avg * w) / (3 + w)).toFixed(1));
    } else {
      rest.hygiene_score = baseScore;
    }
    rest.review_count = baseCount + revs.length;
  }

  return {
    client: 'json',
    async init() {
      load();
    },
    async close() {},
    async getRestaurantCount() {
      return load().restaurants.length;
    },
    async getAllRestaurants(category) {
      const s = load();
      const filtered = category && category !== 'all' ? s.restaurants.filter((r) => r.category === category) : s.restaurants;
      return [...filtered]
        .sort((a, b) => a.eta_minutes - b.eta_minutes || a.distance_meters - b.distance_meters)
        .map((r) => {
          const menus = s.menus.filter((m) => m.restaurant_id === r.id);
          return formatRestaurant(r, menus, activeOrderCount(r.id));
        });
    },
    async getRestaurantById(id) {
      const s = load();
      const row = s.restaurants.find((r) => r.id === id);
      if (!row) return null;
      return formatRestaurant(row, s.menus.filter((m) => m.restaurant_id === id), activeOrderCount(id));
    },
    async getMenusByRestaurant(id) {
      return load().menus.filter((m) => m.restaurant_id === id).map(formatMenuItem);
    },
    async findMenuItem(dishId, restaurantId) {
      const row = load().menus.find((m) => m.id === dishId && m.restaurant_id === restaurantId);
      return row ? formatMenuItem(row) : null;
    },
    async findAlternativeRestaurant(category, excludeId) {
      const s = load();
      const cand =
        s.restaurants.find((r) => r.category === category && r.eta_minutes <= 15 && r.id !== excludeId) ||
        s.restaurants.find((r) => r.eta_minutes <= 15 && r.id !== excludeId);
      if (!cand) return null;
      return formatRestaurant(cand, s.menus.filter((m) => m.restaurant_id === cand.id), activeOrderCount(cand.id));
    },
    async updateRestaurantEta(id, etaMinutes, crowdStatus) {
      const s = load();
      const r = s.restaurants.find((item) => item.id === id);
      if (!r) return null;
      r.eta_minutes = etaMinutes;
      r.crowd_status = crowdStatus;
      r.eta_updated_at = new Date().toISOString();
      save();
      return this.getRestaurantById(id);
    },
    async findUserByEmail(email) {
      return load().users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
    },
    async findUserByIdentifier(identifier) {
      const low = String(identifier || '').toLowerCase();
      return (
        load().users.find(
          (u) => u.email.toLowerCase() === low || u.student_id.toLowerCase() === low || u.phone === identifier
        ) || null
      );
    },
    async findUserById(userId) {
      const u = load().users.find((item) => item.id === userId);
      return formatUser(u);
    },
    async createUser(user) {
      const s = load();
      const fullUser = { points: 50, auth_provider: 'password', ...user };
      s.users.push(fullUser);
      save();
      return formatUser(fullUser);
    },
    async adjustUserPoints(userId, delta) {
      const s = load();
      const u = s.users.find((item) => item.id === userId);
      if (!u) return null;
      u.points = Math.max(0, Number(u.points || 0) + Number(delta || 0));
      save();
      return formatUser(u);
    },
    async createOrder(order) {
      const s = load();
      const row = {
        ...order,
        items_json: JSON.stringify(order.items || [])
      };
      s.orders.push(row);
      recalculateEta(order.restaurant_id);
      if (order.user_id) {
        const delta = (order.voucher_discount > 0 ? -50 : 0) + 10;
        const u = s.users.find((item) => item.id === order.user_id);
        if (u) u.points = Math.max(0, Number(u.points || 0) + delta);
      }
      save();
      return this.getOrderById(order.id);
    },
    async getOrderById(orderId) {
      const s = load();
      const row = s.orders.find((o) => o.id === orderId);
      if (!row) return null;
      const rest = s.restaurants.find((r) => r.id === row.restaurant_id);
      return formatOrder(row, rest);
    },
    async getOrders(filter = {}) {
      const s = load();
      const rows = s.orders.filter((o) => {
        if (filter.userId && o.user_id !== filter.userId) return false;
        if (filter.restaurantId && o.restaurant_id !== filter.restaurantId) return false;
        if (filter.status && o.status !== filter.status) return false;
        return true;
      });
      const limit = Math.min(100, Math.max(1, Number(filter.limit) || 40));
      return [...rows]
        .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
        .slice(0, limit)
        .map((row) => formatOrder(row, s.restaurants.find((r) => r.id === row.restaurant_id)));
    },
    async getOrdersByUser(userId) {
      return this.getOrders({ userId });
    },
    async updateOrderStatus(orderId, nextStatus) {
      const s = load();
      const row = s.orders.find((o) => o.id === orderId);
      if (!row) return null;
      row.status = nextStatus;
      recalculateEta(row.restaurant_id);
      save();
      return this.getOrderById(orderId);
    },
    async getReviewsByRestaurant(restaurantId) {
      const s = load();
      const rest = s.restaurants.find((r) => r.id === restaurantId);
      return s.reviews
        .filter((rv) => rv.restaurant_id === restaurantId)
        .sort((a, b) => Date.parse(b.updated_at || b.created_at) - Date.parse(a.updated_at || a.created_at))
        .map((rv) => formatReview(rv, rest?.name || ''));
    },
    async getReviewById(reviewId) {
      const s = load();
      const rv = s.reviews.find((item) => item.id === reviewId);
      if (!rv) return null;
      const rest = s.restaurants.find((r) => r.id === rv.restaurant_id);
      return formatReview(rv, rest?.name || '');
    },
    async createReview(review) {
      const s = load();
      const nowIso = new Date().toISOString();
      const row = {
        id: review.id,
        restaurant_id: review.restaurant_id,
        user_id: review.user_id || null,
        author_name: review.author_name,
        author_mssv: review.author_mssv || '',
        rating: Number(review.rating),
        hygiene_rating: Number(review.hygiene_rating ?? review.rating),
        actual_wait_minutes: Number(review.actual_wait_minutes || 5),
        comment: review.comment,
        image_url: review.image_url || '',
        created_at: review.created_at || nowIso,
        updated_at: review.updated_at || nowIso
      };
      s.reviews.push(row);
      recalculateRating(row.restaurant_id);
      save();
      return this.getReviewById(row.id);
    },
    async updateReview(reviewId, patch) {
      const s = load();
      const rv = s.reviews.find((item) => item.id === reviewId);
      if (!rv) return null;
      if (patch.author_name !== undefined) rv.author_name = patch.author_name;
      if (patch.rating !== undefined) rv.rating = Number(patch.rating);
      if (patch.hygiene_rating !== undefined) rv.hygiene_rating = Number(patch.hygiene_rating);
      if (patch.actual_wait_minutes !== undefined) rv.actual_wait_minutes = Number(patch.actual_wait_minutes);
      if (patch.comment !== undefined) rv.comment = patch.comment;
      if (patch.image_url !== undefined) rv.image_url = patch.image_url;
      rv.updated_at = new Date().toISOString();
      recalculateRating(rv.restaurant_id);
      save();
      return this.getReviewById(reviewId);
    },
    async deleteReview(reviewId) {
      const s = load();
      const idx = s.reviews.findIndex((item) => item.id === reviewId);
      if (idx === -1) return null;
      const [removed] = s.reviews.splice(idx, 1);
      recalculateRating(removed.restaurant_id);
      save();
      return formatReview(removed);
    },
    async insertPlace(rest, menu) {
      const s = load();
      if (s.restaurants.some((r) => r.id === rest.id)) return false;
      s.restaurants.push({
        ...rest,
        trust_badges: JSON.stringify(rest.trust_badges || []),
        eta_updated_at: new Date().toISOString(),
        portion_note: rest.portion_note || 'Suất ăn chuẩn khu vực Bách Khoa',
        data_source: rest.data_source || 'Google Maps / OpenStreetMap HUST'
      });
      s.menus.push({
        ...menu,
        is_peak_combo: menu.is_peak_combo ? 1 : 0,
        is_best_seller: menu.is_best_seller ? 1 : 0,
        is_addon: menu.is_addon ? 1 : 0
      });
      save();
      return true;
    }
  };
}

module.exports = { createJsonAdapter };
