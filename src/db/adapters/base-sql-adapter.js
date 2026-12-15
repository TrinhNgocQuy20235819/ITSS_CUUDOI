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

function createBaseSqlAdapter(driver) {
  let initialized = false;
  let initPromise = null;

  async function seedAll() {
    const missingPortionRow = await driver.get("SELECT COUNT(*) AS cnt FROM restaurants WHERE portion_note = ''");
    const needsMetadataBackfill = Number(missingPortionRow?.cnt || 0) > 0;

    for (const r of SEED_RESTAURANTS) {
      const inserted = await driver.insertIgnore('restaurants', {
        id: r.id,
        name: r.name,
        address: r.address,
        category: r.category,
        distance_meters: r.distance_meters,
        walk_minutes: r.walk_minutes,
        crowd_status: r.crowd_status,
        eta_minutes: r.eta_minutes,
        hygiene_score: r.hygiene_score,
        review_count: r.review_count,
        trust_badges: JSON.stringify(r.trust_badges || []),
        portion_note: r.portion_note || '',
        data_source: r.data_source || '',
        eta_updated_at: r.eta_updated_at || new Date().toISOString(),
        image_url: r.image_url,
        lat: r.lat,
        lng: r.lng,
        google_place_id: r.google_place_id || ''
      });
      if (!inserted && needsMetadataBackfill) {
        await driver.run(
          "UPDATE restaurants SET portion_note = ?, data_source = ?, eta_updated_at = ? WHERE id = ? AND portion_note = ''",
          [r.portion_note || '', r.data_source || '', r.eta_updated_at || new Date().toISOString(), r.id]
        );
      }

      for (const m of r.menus || []) {
        await driver.insertIgnore('menus', {
          id: m.id,
          restaurant_id: r.id,
          dish_name: m.dish_name,
          description: m.description,
          price: m.price,
          prep_minutes: m.prep_minutes,
          is_peak_combo: m.is_peak_combo ? 1 : 0,
          combo_includes: m.combo_includes || '',
          is_best_seller: m.is_best_seller ? 1 : 0,
          is_addon: m.is_addon ? 1 : 0,
          image_url: m.image_url || r.image_url
        });
      }
    }

    const demoUsers = [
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
    ];
    for (const u of demoUsers) {
      await driver.insertIgnore('users', u);
    }

    for (const rev of SEED_REVIEWS) {
      await driver.insertIgnore('reviews', {
        id: rev.id,
        restaurant_id: rev.restaurant_id,
        user_id: rev.user_id || null,
        author_name: rev.author_name,
        author_mssv: rev.author_mssv || '',
        rating: rev.rating,
        hygiene_rating: rev.hygiene_rating ?? rev.rating,
        actual_wait_minutes: rev.actual_wait_minutes ?? 5,
        comment: rev.comment,
        image_url: rev.image_url || '',
        created_at: rev.created_at,
        updated_at: rev.updated_at || rev.created_at
      });
    }

    for (const ord of SEED_ORDERS) {
      await driver.insertIgnore('orders', {
        id: ord.id,
        order_code: ord.order_code,
        user_id: ord.user_id || null,
        restaurant_id: ord.restaurant_id,
        dish_id: ord.dish_id,
        quantity: ord.quantity,
        items_json: JSON.stringify(ord.items || []),
        total_price: ord.total_price,
        arrival_minutes: ord.arrival_minutes,
        payment_method: ord.payment_method || 'cash',
        payment_status: ord.payment_status || 'unpaid',
        receipt_code: ord.receipt_code || '',
        paid_at: ord.paid_at || '',
        voucher_discount: ord.voucher_discount || 0,
        building: ord.building || 'library_tqb',
        customer_note: ord.customer_note || '',
        status: ord.status || 'received',
        created_at: ord.created_at
      });
    }
  }

  async function init() {
    if (initialized) return;
    if (!initPromise) {
      initPromise = (async () => {
        await driver.init();
        await seedAll();
        initialized = true;
      })();
    }
    await initPromise;
  }

  async function getActiveOrderCountMap() {
    const rows = await driver.all(
      "SELECT restaurant_id, COUNT(*) AS cnt FROM orders WHERE status IN ('received', 'preparing') GROUP BY restaurant_id"
    );
    const map = {};
    for (const row of rows) {
      map[row.restaurant_id] = Number(row.cnt || 0);
    }
    return map;
  }

  async function getActiveOrderCount(restaurantId) {
    const row = await driver.get(
      "SELECT COUNT(*) AS cnt FROM orders WHERE restaurant_id = ? AND status IN ('received', 'preparing')",
      [restaurantId]
    );
    return Number(row?.cnt || 0);
  }

  async function getMenusByRestaurant(restaurantId) {
    const rows = await driver.all(
      'SELECT * FROM menus WHERE restaurant_id = ? ORDER BY is_addon ASC, is_best_seller DESC, prep_minutes ASC',
      [restaurantId]
    );
    return rows.map(formatMenuItem);
  }

  async function recalculateRestaurantEtaFromOrders(restaurantId) {
    const rest = await driver.get('SELECT * FROM restaurants WHERE id = ?', [restaurantId]);
    if (!rest) return null;
    const activeCnt = await getActiveOrderCount(restaurantId);
    const basePrep = Math.max(2, Math.min(8, Number(rest.eta_minutes) - Math.max(0, activeCnt - 1) * 2));
    const computedEta = Math.max(2, activeCnt === 0 ? Math.min(Number(rest.eta_minutes), 10) : Math.max(Number(rest.eta_minutes), basePrep + activeCnt * 2));
    const finalEta = rest.id === 'pho-bo-thanh-long' || rest.id === 'com-tam-le-thanh-nghi'
      ? Math.max(16, computedEta)
      : computedEta;
    const crowd = finalEta > 15 ? 'crowded' : finalEta > 6 ? 'medium' : 'empty';
    const nowIso = new Date().toISOString();
    await driver.run(
      'UPDATE restaurants SET eta_minutes = ?, crowd_status = ?, eta_updated_at = ? WHERE id = ?',
      [finalEta, crowd, nowIso, restaurantId]
    );
    return { activeCnt, eta_minutes: finalEta, crowd_status: crowd, eta_updated_at: nowIso };
  }

  async function recalculateRestaurantRating(restaurantId) {
    const rest = await driver.get('SELECT * FROM restaurants WHERE id = ?', [restaurantId]);
    if (!rest) return;
    const seedMatch = SEED_RESTAURANTS.find((r) => r.id === restaurantId);
    const seedRevCount = SEED_REVIEWS.filter((rv) => rv.restaurant_id === restaurantId).length;
    const baseScore = seedMatch ? seedMatch.hygiene_score : Number(rest.hygiene_score) || 4.5;
    const baseCount = seedMatch ? Math.max(0, seedMatch.review_count - seedRevCount) : Math.max(0, Number(rest.review_count) - seedRevCount);

    const dbRevs = await driver.all('SELECT hygiene_rating, rating FROM reviews WHERE restaurant_id = ?', [restaurantId]);
    let nextScore = baseScore;
    if (dbRevs.length > 0) {
      const avgDb = dbRevs.reduce((s, r) => s + Number(r.hygiene_rating ?? r.rating), 0) / dbRevs.length;
      // Weight real DB student reviews noticeably while keeping historical review count
      nextScore = Number(((baseScore * 3 + avgDb * Math.min(10, dbRevs.length * 2)) / (3 + Math.min(10, dbRevs.length * 2))).toFixed(1));
    }
    const nextCount = baseCount + dbRevs.length;
    await driver.run('UPDATE restaurants SET hygiene_score = ?, review_count = ? WHERE id = ?', [
      nextScore,
      nextCount,
      restaurantId
    ]);
  }

  return {
    client: driver.client,
    init,
    close: () => driver.close(),

    async getRestaurantCount() {
      await init();
      const row = await driver.get('SELECT COUNT(*) AS cnt FROM restaurants');
      return Number(row?.cnt || 0);
    },

    async getAllRestaurants(category) {
      await init();
      const rows = category && category !== 'all'
        ? await driver.all('SELECT * FROM restaurants WHERE category = ? ORDER BY eta_minutes ASC, distance_meters ASC', [category])
        : await driver.all('SELECT * FROM restaurants ORDER BY eta_minutes ASC, distance_meters ASC');
      const menuRows = await driver.all('SELECT * FROM menus ORDER BY is_addon ASC, is_best_seller DESC, prep_minutes ASC');
      const activeMap = await getActiveOrderCountMap();

      const menuByRest = {};
      for (const m of menuRows) {
        if (!menuByRest[m.restaurant_id]) menuByRest[m.restaurant_id] = [];
        menuByRest[m.restaurant_id].push(m);
      }

      return rows.map((r) => formatRestaurant(r, menuByRest[r.id] || [], activeMap[r.id] || 0));
    },

    async getRestaurantById(id) {
      await init();
      const row = await driver.get('SELECT * FROM restaurants WHERE id = ?', [id]);
      if (!row) return null;
      const menus = await getMenusByRestaurant(id);
      const activeCnt = await getActiveOrderCount(id);
      return formatRestaurant(row, menus, activeCnt);
    },

    async getMenusByRestaurant(id) {
      await init();
      return getMenusByRestaurant(id);
    },

    async findMenuItem(dishId, restaurantId) {
      await init();
      const row = await driver.get('SELECT * FROM menus WHERE id = ? AND restaurant_id = ?', [dishId, restaurantId]);
      return row ? formatMenuItem(row) : null;
    },

    async findAlternativeRestaurant(category, excludeId) {
      await init();
      let row = await driver.get(
        'SELECT * FROM restaurants WHERE category = ? AND eta_minutes <= 15 AND id != ? ORDER BY eta_minutes ASC, distance_meters ASC LIMIT 1',
        [category, excludeId]
      );
      if (!row) {
        row = await driver.get(
          'SELECT * FROM restaurants WHERE eta_minutes <= 15 AND id != ? ORDER BY eta_minutes ASC, distance_meters ASC LIMIT 1',
          [excludeId]
        );
      }
      if (!row) return null;
      const menus = await getMenusByRestaurant(row.id);
      const activeCnt = await getActiveOrderCount(row.id);
      return formatRestaurant(row, menus, activeCnt);
    },

    async updateRestaurantEta(id, etaMinutes, crowdStatus) {
      await init();
      const nowIso = new Date().toISOString();
      await driver.run(
        'UPDATE restaurants SET eta_minutes = ?, crowd_status = ?, eta_updated_at = ? WHERE id = ?',
        [etaMinutes, crowdStatus, nowIso, id]
      );
      return this.getRestaurantById(id);
    },

    async findUserByEmail(email) {
      await init();
      return driver.get('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [email]);
    },

    async findUserByIdentifier(identifier) {
      await init();
      return driver.get(
        'SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR LOWER(student_id) = LOWER(?) OR phone = ?',
        [identifier, identifier, identifier]
      );
    },

    async findUserById(userId) {
      await init();
      const u = await driver.get('SELECT * FROM users WHERE id = ?', [userId]);
      return formatUser(u);
    },

    async createUser(user) {
      await init();
      const fullUser = {
        points: 50,
        auth_provider: 'password',
        ...user
      };
      await driver.run(
        'INSERT INTO users (id, full_name, student_id, email, phone, password_hash, points, auth_provider, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          fullUser.id,
          fullUser.full_name,
          fullUser.student_id,
          fullUser.email,
          fullUser.phone || '',
          fullUser.password_hash,
          fullUser.points,
          fullUser.auth_provider,
          fullUser.created_at
        ]
      );
      return formatUser(fullUser);
    },

    async adjustUserPoints(userId, delta) {
      await init();
      if (!userId) return null;
      const u = await driver.get('SELECT * FROM users WHERE id = ?', [userId]);
      if (!u) return null;
      const nextPoints = Math.max(0, Number(u.points || 0) + Number(delta || 0));
      await driver.run('UPDATE users SET points = ? WHERE id = ?', [nextPoints, userId]);
      return formatUser({ ...u, points: nextPoints });
    },

    async createOrder(order) {
      await init();
      await driver.run(
        'INSERT INTO orders (id, order_code, user_id, restaurant_id, dish_id, quantity, items_json, total_price, arrival_minutes, payment_method, payment_status, receipt_code, paid_at, voucher_discount, building, customer_note, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          order.id,
          order.order_code,
          order.user_id || null,
          order.restaurant_id,
          order.dish_id,
          order.quantity,
          JSON.stringify(order.items || []),
          order.total_price,
          order.arrival_minutes,
          order.payment_method || 'cash',
          order.payment_status || 'unpaid',
          order.receipt_code || '',
          order.paid_at || '',
          order.voucher_discount || 0,
          order.building || 'library_tqb',
          order.customer_note || '',
          order.status || 'received',
          order.created_at
        ]
      );
      // Real DB side-effects: update restaurant ETA + award student points (+10 for order, -50 if voucher used)
      await recalculateRestaurantEtaFromOrders(order.restaurant_id);
      if (order.user_id) {
        const delta = (order.voucher_discount > 0 ? -50 : 0) + 10;
        await this.adjustUserPoints(order.user_id, delta);
      }
      return this.getOrderById(order.id);
    },

    async getOrderById(orderId) {
      await init();
      const row = await driver.get(
        `SELECT o.*, r.name AS restaurant_name, r.address AS restaurant_address, r.image_url AS restaurant_image, r.lat AS restaurant_lat, r.lng AS restaurant_lng
         FROM orders o JOIN restaurants r ON r.id = o.restaurant_id
         WHERE o.id = ?`,
        [orderId]
      );
      return row ? formatOrder(row) : null;
    },

    async getOrders(filter = {}) {
      await init();
      const clauses = [];
      const params = [];
      if (filter.userId) {
        clauses.push('o.user_id = ?');
        params.push(filter.userId);
      }
      if (filter.restaurantId) {
        clauses.push('o.restaurant_id = ?');
        params.push(filter.restaurantId);
      }
      if (filter.status) {
        clauses.push('o.status = ?');
        params.push(filter.status);
      }
      const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
      const limit = Math.min(100, Math.max(1, Number(filter.limit) || 40));
      const rows = await driver.all(
        `SELECT o.*, r.name AS restaurant_name, r.address AS restaurant_address, r.image_url AS restaurant_image, r.lat AS restaurant_lat, r.lng AS restaurant_lng
         FROM orders o JOIN restaurants r ON r.id = o.restaurant_id
         ${whereSql}
         ORDER BY o.created_at DESC
         LIMIT ?`,
        [...params, limit]
      );
      return rows.map((row) => formatOrder(row));
    },

    async getOrdersByUser(userId) {
      return this.getOrders({ userId });
    },

    async updateOrderStatus(orderId, nextStatus) {
      await init();
      const existing = await driver.get('SELECT * FROM orders WHERE id = ?', [orderId]);
      if (!existing) return null;
      await driver.run('UPDATE orders SET status = ? WHERE id = ?', [nextStatus, orderId]);
      await recalculateRestaurantEtaFromOrders(existing.restaurant_id);
      return this.getOrderById(orderId);
    },

    async getReviewsByRestaurant(restaurantId) {
      await init();
      const rows = await driver.all(
        `SELECT rv.*, r.name AS restaurant_name
         FROM reviews rv LEFT JOIN restaurants r ON r.id = rv.restaurant_id
         WHERE rv.restaurant_id = ?
         ORDER BY rv.updated_at DESC, rv.created_at DESC`,
        [restaurantId]
      );
      return rows.map((row) => formatReview(row));
    },

    async getReviewById(reviewId) {
      await init();
      const row = await driver.get(
        `SELECT rv.*, r.name AS restaurant_name
         FROM reviews rv LEFT JOIN restaurants r ON r.id = rv.restaurant_id
         WHERE rv.id = ?`,
        [reviewId]
      );
      return row ? formatReview(row) : null;
    },

    async createReview(review) {
      await init();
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
      await driver.run(
        'INSERT INTO reviews (id, restaurant_id, user_id, author_name, author_mssv, rating, hygiene_rating, actual_wait_minutes, comment, image_url, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          row.id,
          row.restaurant_id,
          row.user_id,
          row.author_name,
          row.author_mssv,
          row.rating,
          row.hygiene_rating,
          row.actual_wait_minutes,
          row.comment,
          row.image_url,
          row.created_at,
          row.updated_at
        ]
      );
      await recalculateRestaurantRating(row.restaurant_id);
      return this.getReviewById(row.id);
    },

    async updateReview(reviewId, patch) {
      await init();
      const existing = await driver.get('SELECT * FROM reviews WHERE id = ?', [reviewId]);
      if (!existing) return null;
      const nowIso = new Date().toISOString();
      const next = {
        author_name: patch.author_name !== undefined ? patch.author_name : existing.author_name,
        rating: patch.rating !== undefined ? Number(patch.rating) : Number(existing.rating),
        hygiene_rating: patch.hygiene_rating !== undefined ? Number(patch.hygiene_rating) : Number(existing.hygiene_rating),
        actual_wait_minutes: patch.actual_wait_minutes !== undefined ? Number(patch.actual_wait_minutes) : Number(existing.actual_wait_minutes),
        comment: patch.comment !== undefined ? patch.comment : existing.comment,
        image_url: patch.image_url !== undefined ? patch.image_url : existing.image_url,
        updated_at: nowIso
      };
      await driver.run(
        'UPDATE reviews SET author_name = ?, rating = ?, hygiene_rating = ?, actual_wait_minutes = ?, comment = ?, image_url = ?, updated_at = ? WHERE id = ?',
        [
          next.author_name,
          next.rating,
          next.hygiene_rating,
          next.actual_wait_minutes,
          next.comment,
          next.image_url,
          next.updated_at,
          reviewId
        ]
      );
      await recalculateRestaurantRating(existing.restaurant_id);
      return this.getReviewById(reviewId);
    },

    async deleteReview(reviewId) {
      await init();
      const existing = await driver.get('SELECT * FROM reviews WHERE id = ?', [reviewId]);
      if (!existing) return null;
      await driver.run('DELETE FROM reviews WHERE id = ?', [reviewId]);
      await recalculateRestaurantRating(existing.restaurant_id);
      return formatReview(existing);
    },

    async insertPlace(rest, menu) {
      await init();
      const inserted = await driver.insertIgnore('restaurants', {
        id: rest.id,
        name: rest.name,
        address: rest.address,
        category: rest.category,
        distance_meters: rest.distance_meters,
        walk_minutes: rest.walk_minutes,
        crowd_status: rest.crowd_status,
        eta_minutes: rest.eta_minutes,
        hygiene_score: rest.hygiene_score,
        review_count: rest.review_count,
        trust_badges: JSON.stringify(rest.trust_badges || []),
        portion_note: rest.portion_note || 'Suất ăn chuẩn khu vực Bách Khoa',
        data_source: rest.data_source || 'Google Maps / OpenStreetMap HUST',
        eta_updated_at: new Date().toISOString(),
        image_url: rest.image_url,
        lat: rest.lat,
        lng: rest.lng,
        google_place_id: rest.google_place_id || ''
      });
      await driver.insertIgnore('menus', {
        id: menu.id,
        restaurant_id: rest.id,
        dish_name: menu.dish_name,
        description: menu.description,
        price: menu.price,
        prep_minutes: menu.prep_minutes,
        is_peak_combo: menu.is_peak_combo ? 1 : 0,
        combo_includes: menu.combo_includes || '',
        is_best_seller: menu.is_best_seller ? 1 : 0,
        is_addon: menu.is_addon ? 1 : 0,
        image_url: menu.image_url || rest.image_url
      });
      return inserted;
    }
  };
}

module.exports = { createBaseSqlAdapter };
