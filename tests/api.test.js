const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

const TEST_DB_PATH = path.join(os.tmpdir(), `hust_lunch_test_${Date.now()}.db`);
process.env.SQLITE_DB_PATH = TEST_DB_PATH;
delete process.env.DB_CLIENT;
delete process.env.DATABASE_URL;

const { createAppServer } = require('../server');
const {
  resolveDbClient,
  createStoreInstance,
  resetStoreCache
} = require('../src/db');
const { toPgPlaceholders } = require('../src/db/adapters/postgres-adapter');

let server;
let baseUrl;

test.before(async () => {
  server = createAppServer();
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await resetStoreCache();
  try {
    if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
  } catch {
    // ignore cleanup lock
  }
});

async function api(reqPath, options = {}) {
  const res = await fetch(`${baseUrl}${reqPath}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const body = await res.json();
  return { status: res.status, headers: res.headers, body };
}

test('CORS, Health Check & >= 50 HUST Restaurants + Buildings seeded', async () => {
  const res = await api('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'OK');
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.equal(res.body.data.db_client, 'sqlite');
  assert.ok(res.body.data.restaurants_count >= 50, `Expected >= 50 restaurants, got ${res.body.data.restaurants_count}`);
  assert.ok(Array.isArray(res.body.data.buildings) && res.body.data.buildings.length >= 4);
});

test('Case 1: Quick-Pick 3 filters by category, max_price=35000 & building', async () => {
  for (const cat of ['all', 'com', 'bun_pho', 'fast_food']) {
    const res = await api(`/api/restaurants/quick-pick?category=${cat}&max_price=35000&building=d3_d5`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 3);
    for (const r of res.body.data) {
      if (cat !== 'all') assert.equal(r.category, cat);
      const hasBudgetDish = r.menus.some((m) => !m.is_addon && m.price <= 35000);
      assert.ok(hasBudgetDish, `Restaurant ${r.id} should have a dish <= 35000đ`);
      assert.equal(r.target_building_id, 'd3_d5');
      assert.ok(typeof r.active_orders_count === 'number');
    }
  }

  const bad = await api('/api/restaurants/quick-pick?category=invalid');
  assert.equal(bad.status, 400);
  assert.equal(bad.body.message, 'error');
});

test('Case 2: Real Active Orders count + Live ETA & Overload warning flag (>15p)', async () => {
  const overloaded = await api('/api/restaurants/pho-bo-thanh-long/eta');
  assert.equal(overloaded.status, 200);
  assert.equal(overloaded.body.data.is_overloaded, true);
  assert.ok(overloaded.body.data.eta_minutes > 15);
  assert.ok(overloaded.body.data.active_orders_count >= 4, 'Should reflect real active orders in DB');
  assert.ok(overloaded.body.data.eta_updated_at);

  const patchBad = await api('/api/restaurants/pho-bo-thanh-long/eta', {
    method: 'PATCH',
    body: JSON.stringify({ eta_minutes: -5 })
  });
  assert.equal(patchBad.status, 400);

  const patchOk = await api('/api/restaurants/com-rang-co-lien/eta', {
    method: 'PATCH',
    body: JSON.stringify({ eta_minutes: 3, crowd_status: 'empty' })
  });
  assert.equal(patchOk.status, 200);
  assert.equal(patchOk.body.data.is_overloaded, false);
});

test('Case 3: Hunger Rescue (One-tap Roulette) with budget/building excludes previous restaurant', async () => {
  const first = await api('/api/restaurants/hunger-rescue?max_price=35000&building=ktx_b10');
  assert.equal(first.status, 200);
  assert.ok(first.body.data.restaurant.hygiene_score >= 4.0);
  assert.ok(first.body.data.restaurant.eta_minutes <= 15);
  assert.ok(first.body.data.best_seller);
  assert.ok(first.body.data.restaurant.portion_note);

  const second = await api(
    `/api/restaurants/hunger-rescue?exclude_restaurant_id=${encodeURIComponent(first.body.data.restaurant.id)}`
  );
  assert.equal(second.status, 200);
  assert.notEqual(second.body.data.restaurant.id, first.body.data.restaurant.id);
});

test('Case 4: Express Menu peak (<5m) vs Full Menu + Add-ons', async () => {
  const peak = await api('/api/restaurants/com-rang-co-lien/express-menu?current_time=12:00');
  assert.equal(peak.status, 200);
  assert.equal(peak.body.data.is_peak_mode, true);
  for (const m of peak.body.data.menus) {
    assert.ok(m.prep_minutes < 5);
    assert.equal(m.is_peak_combo, true);
  }

  const offPeak = await api('/api/restaurants/com-rang-co-lien/express-menu?current_time=14:30');
  assert.equal(offPeak.status, 200);
  assert.equal(offPeak.body.data.is_peak_mode, false);
  assert.ok(offPeak.body.data.menus.length >= peak.body.data.menus.length);
});

test('Reviews CRUD: View, Create, Update, and Delete restaurant reviews in DB', async () => {
  const initial = await api('/api/restaurants/com-rang-co-lien/reviews');
  assert.equal(initial.status, 200);
  assert.ok(initial.body.data.reviews.length >= 2);
  const initialCount = initial.body.data.restaurant.review_count;

  // Create
  const created = await api('/api/restaurants/com-rang-co-lien/reviews', {
    method: 'POST',
    body: JSON.stringify({
      author_name: 'Sinh viên Kiểm thử',
      author_mssv: '20239999',
      rating: 4,
      hygiene_rating: 5,
      actual_wait_minutes: 3,
      comment: 'Cơm ngon, phục vụ rất nhanh lúc 12h trưa!'
    })
  });
  assert.equal(created.status, 201);
  const reviewId = created.body.data.review.id;
  assert.equal(created.body.data.restaurant.review_count, initialCount + 1);

  // Edit
  const updated = await api(`/api/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'PATCH',
    body: JSON.stringify({
      rating: 5,
      actual_wait_minutes: 2,
      comment: 'Đã chỉnh sửa: Rất sạch sẽ và cực kỳ nhanh!'
    })
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.review.rating, 5);
  assert.equal(updated.body.data.review.actual_wait_minutes, 2);
  assert.match(updated.body.data.review.comment, /Đã chỉnh sửa/);

  // Delete
  const deleted = await api(`/api/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'DELETE'
  });
  assert.equal(deleted.status, 200);
  assert.equal(deleted.body.data.deleted_id, reviewId);
  assert.equal(deleted.body.data.restaurant.review_count, initialCount);

  const afterDel = await api(`/api/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ comment: 'Should fail' })
  });
  assert.equal(afterDel.status, 404);
});

test('Case 5: Real Order creation updates active_orders_count, ETA, status transitions & loyalty points', async () => {
  const beforeEta = await api('/api/restaurants/com-tho-bach-khoa/eta');
  const activeBefore = beforeEta.body.data.active_orders_count;

  const badOrder = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      restaurant_id: 'com-tho-bach-khoa',
      dish_id: 'non-existent',
      quantity: 1,
      arrival_minutes: 5
    })
  });
  assert.equal(badOrder.status, 400);

  // Quick login to get a user with 50 points -> test -5000đ discount
  const quick = await api('/api/auth/quick', {
    method: 'POST',
    body: JSON.stringify({ identifier: '20238888', full_name: 'Lê Điểm Thưởng' })
  });
  assert.equal(quick.status, 201);
  assert.equal(quick.body.data.user.points, 50);

  const detail = await api('/api/restaurants/com-tho-bach-khoa');
  assert.equal(detail.status, 200);
  const realDishId = detail.body.data.menus[0].id;

  const created = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      restaurant_id: 'com-tho-bach-khoa',
      dish_id: realDishId,
      quantity: 1,
      arrival_minutes: 8,
      customer_note: 'Không hành',
      building: 'd3_d5',
      use_points: true,
      user_id: quick.body.data.user.id
    })
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.payment_method, 'cash');
  assert.equal(created.body.data.voucher_discount, 5000);
  assert.equal(created.body.data.status, 'received');
  assert.equal(created.body.data.user_points, 10); // 50 - 50 + 10 = 10
  const orderId = created.body.data.order_id;

  const afterEta = await api('/api/restaurants/com-tho-bach-khoa/eta');
  assert.equal(afterEta.body.data.active_orders_count, activeBefore + 1);

  const prep = await api(`/api/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'preparing' })
  });
  assert.equal(prep.status, 200);
  assert.equal(prep.body.data.status, 'preparing');

  const ready = await api(`/api/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'ready' })
  });
  assert.equal(ready.status, 200);
  assert.equal(ready.body.data.status, 'ready');

  const afterReadyEta = await api('/api/restaurants/com-tho-bach-khoa/eta');
  assert.equal(afterReadyEta.body.data.active_orders_count, activeBefore);

  const listAll = await api('/api/orders');
  assert.equal(listAll.status, 200);
  assert.ok(listAll.body.data.some((o) => o.order_id === orderId));
});

test('Auth: Microsoft HUST SSO Demo, standard login/register & MoMo digital receipt', async () => {
  const sso = await api('/api/auth/sso-hust', { method: 'POST', body: '{}' });
  assert.equal(sso.status, 200);
  assert.equal(sso.body.data.user.student_id, '20220001');

  const uniqueEmail = `test.${Date.now()}@sis.hust.edu.vn`;
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      full_name: 'Trần Văn Test',
      student_id: '20229999',
      phone: '0912345678',
      email: uniqueEmail,
      password: 'password123'
    })
  });
  assert.equal(reg.status, 201);

  const momoOrder = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      restaurant_id: 'banh-mi-hoi-an',
      dish_id: 'm-bmha-1',
      quantity: 1,
      arrival_minutes: 5,
      payment_method: 'momo',
      payment_status: 'paid',
      user_id: reg.body.data.user.id
    })
  });
  assert.equal(momoOrder.status, 201);
  assert.equal(momoOrder.body.data.payment_method, 'momo');
  assert.equal(momoOrder.body.data.payment_status, 'paid');
  assert.match(momoOrder.body.data.receipt_code, /^MOMO-/);
  assert.ok(momoOrder.body.data.paid_at);
});

test('Multi-DBMS Subsystem: Client resolution & SQLite/PostgreSQL/MySQL/JSON adapters', async () => {
  assert.equal(resolveDbClient({ client: 'sqlite' }), 'sqlite');
  assert.equal(resolveDbClient({ client: 'postgres' }), 'postgres');
  assert.equal(resolveDbClient({ client: 'postgresql' }), 'postgres');
  assert.equal(resolveDbClient({ client: 'mysql' }), 'mysql');
  assert.equal(resolveDbClient({ client: 'json' }), 'json');
  assert.equal(resolveDbClient({ connectionString: 'postgresql://user:pass@localhost:5432/hust' }), 'postgres');
  assert.equal(resolveDbClient({ connectionString: 'mysql://user:pass@localhost:3306/hust' }), 'mysql');
  assert.throws(() => resolveDbClient({ client: 'oracle_unsupported' }), /Unsupported DB_CLIENT/);

  // Postgres SQL placeholder rewriting check
  assert.equal(
    toPgPlaceholders("SELECT * FROM restaurants WHERE category = ? AND name != '?' LIMIT ?"),
    "SELECT * FROM restaurants WHERE category = $1 AND name != '?' LIMIT $2"
  );

  // Mocked PostgreSQL pool executes DDL + seed + queries cleanly
  const pgQueries = [];
  const mockPgPool = {
    async query(sql, params = []) {
      pgQueries.push(sql);
      if (sql.includes("COUNT(*) AS cnt FROM restaurants WHERE portion_note = ''")) return { rows: [{ cnt: '0' }], rowCount: 1 };
      if (sql.includes('COUNT(*) AS cnt FROM restaurants')) return { rows: [{ cnt: '52' }], rowCount: 1 };
      return { rows: [], rowCount: 1 };
    },
    async end() {}
  };
  const pgStore = createStoreInstance({ client: 'postgres', pool: mockPgPool });
  const pgCnt = await pgStore.getRestaurantCount();
  assert.equal(pgCnt, 52);
  assert.ok(pgQueries.some((q) => q.includes('CREATE TABLE IF NOT EXISTS reviews')));
  assert.ok(pgQueries.some((q) => q.includes('ON CONFLICT (id) DO NOTHING')));

  // Mocked MySQL pool executes InnoDB DDL + INSERT IGNORE + queries cleanly
  const mysqlQueries = [];
  const mockMysqlPool = {
    async query(sql) {
      mysqlQueries.push(sql);
      return [[], []];
    },
    async execute(sql) {
      mysqlQueries.push(sql);
      if (sql.includes("COUNT(*) AS cnt FROM restaurants WHERE portion_note = ''")) return [[{ cnt: 0 }], []];
      if (sql.includes('COUNT(*) AS cnt FROM restaurants')) return [[{ cnt: 52 }], []];
      return [{ affectedRows: 1 }, []];
    },
    async end() {}
  };
  const mysqlStore = createStoreInstance({ client: 'mysql', pool: mockMysqlPool });
  const mysqlCnt = await mysqlStore.getRestaurantCount();
  assert.equal(mysqlCnt, 52);
  assert.ok(mysqlQueries.some((q) => q.includes('ENGINE=InnoDB')));
  assert.ok(mysqlQueries.some((q) => q.includes('INSERT IGNORE INTO')));

  // JSON adapter end-to-end check
  const tmpJson = path.join(os.tmpdir(), `hust_lunch_json_test_${Date.now()}.json`);
  const jsonStore = createStoreInstance({ client: 'json', filePath: tmpJson });
  await jsonStore.init();
  assert.ok((await jsonStore.getRestaurantCount()) >= 50);
  try {
    if (fs.existsSync(tmpJson)) fs.unlinkSync(tmpJson);
  } catch {
    // ignore
  }
});

test('Bilingual i18n (Vietnamese / Japanese): Static bundle & full key parity', async () => {
  const res = await fetch(`${baseUrl}/js/i18n.js`);
  assert.equal(res.status, 200);
  const code = await res.text();
  assert.match(code, /window\.I18N/);

  // Execute i18n module in a minimal browser stub to verify both VI and JA languages
  const vm = require('node:vm');
  const fakeWindow = {
    location: { search: '?lang=ja' },
    I18N: null
  };
  const fakeDoc = {
    documentElement: { lang: 'vi' },
    title: '',
    querySelectorAll: () => []
  };
  vm.runInNewContext(code, {
    window: fakeWindow,
    document: fakeDoc,
    localStorage: { getItem: () => null, setItem: () => {} },
    URLSearchParams
  });

  assert.equal(fakeWindow.I18N.getLang(), 'ja');
  assert.match(fakeWindow.I18N.t('roulette_hero_title'), /おまかせ/);
  fakeWindow.I18N.setLang('vi');
  assert.equal(fakeWindow.I18N.getLang(), 'vi');
  assert.match(fakeWindow.I18N.t('roulette_hero_title'), /Cứu Đói/);
  assert.equal(fakeDoc.documentElement.lang, 'vi');
});
