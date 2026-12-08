const test = require('node:test');
const assert = require('node:assert/strict');
const { createAppServer } = require('../src/local-server');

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
});

async function api(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const body = await res.json();
  return { status: res.status, headers: res.headers, body };
}

test('CORS headers & Health Check + 15 HUST Restaurants seeded', async () => {
  const res = await api('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'OK');
  assert.equal(res.body.message, 'OK');
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.ok(res.body.data.restaurants_count >= 15, 'Should have >= 15 HUST restaurants');
});

test('Case 1: Quick-Pick 3 returns top 3 optimal restaurants & validates category', async () => {
  for (const cat of ['all', 'com', 'bun_pho', 'fast_food']) {
    const res = await api(`/api/restaurants/quick-pick?category=${cat}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'OK');
    assert.equal(res.body.data.length, 3);
    for (const r of res.body.data) {
      if (cat !== 'all') assert.equal(r.category, cat);
    }
  }

  const bad = await api('/api/restaurants/quick-pick?category=invalid');
  assert.equal(bad.status, 400);
  assert.equal(bad.body.message, 'error');
});

test('Case 2: Live ETA & Overload warning flag (>15p) + PATCH ETA', async () => {
  const overloaded = await api('/api/restaurants/pho-bo-thanh-long/eta');
  assert.equal(overloaded.status, 200);
  assert.equal(overloaded.body.data.is_overloaded, true);
  assert.ok(overloaded.body.data.eta_minutes > 15);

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

test('Case 3: Hunger Rescue (One-tap Roulette) excludes previous restaurant & skips overloaded', async () => {
  const first = await api('/api/restaurants/hunger-rescue');
  assert.equal(first.status, 200);
  assert.equal(first.body.message, 'OK');
  assert.ok(first.body.data.restaurant.hygiene_score >= 4.0);
  assert.ok(first.body.data.restaurant.eta_minutes <= 15);
  assert.ok(first.body.data.best_seller);

  const second = await api(
    `/api/restaurants/hunger-rescue?exclude_restaurant_id=${encodeURIComponent(first.body.data.restaurant.id)}`
  );
  assert.equal(second.status, 200);
  assert.notEqual(second.body.data.restaurant.id, first.body.data.restaurant.id);
});

test('Case 4: Express Menu filters peak combos (<5m) during 11:30-13:00 vs Full Menu', async () => {
  const peak = await api('/api/restaurants/com-rang-co-lien/express-menu?current_time=12:00');
  assert.equal(peak.status, 200);
  assert.equal(peak.body.data.is_peak_mode, true);
  assert.ok(peak.body.data.menus.length >= 1 && peak.body.data.menus.length <= 5);
  for (const m of peak.body.data.menus) {
    assert.ok(m.prep_minutes < 5);
    assert.equal(m.is_peak_combo, true);
  }

  const offPeak = await api('/api/restaurants/com-rang-co-lien/express-menu?current_time=14:30');
  assert.equal(offPeak.status, 200);
  assert.equal(offPeak.body.data.is_peak_mode, false);
  assert.ok(offPeak.body.data.menus.length >= peak.body.data.menus.length);
});

test('Case 5: Create Pre-order & Track 3-step Status (received -> preparing -> ready)', async () => {
  const badOrder = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      restaurant_id: 'com-rang-co-lien',
      dish_id: 'non-existent',
      quantity: 1,
      arrival_minutes: 5
    })
  });
  assert.equal(badOrder.status, 400);

  const created = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      restaurant_id: 'com-rang-bep-nha',
      dish_id: 'm-bep-1',
      quantity: 1,
      arrival_minutes: 10,
      customer_note: 'ít cay',
      payment_method: 'cash'
    })
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.message, 'OK');
  assert.equal(created.body.data.status, 'received');
  const orderId = created.body.data.order_id;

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

  const fetched = await api(`/api/orders/${encodeURIComponent(orderId)}`);
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.data.status, 'ready');
  assert.equal(fetched.body.data.customer_note, 'ít cay');
});

test('Google Maps config endpoint returns HUST coordinates', async () => {
  const cfg = await api('/api/maps/config');
  assert.equal(cfg.status, 200);
  assert.equal(cfg.body.data.center.lat, 21.0046);
  assert.equal(cfg.body.data.center.lng, 105.8431);
});

test('Auth: Demo login, Register new user, and MoMo paid order linked to user', async () => {
  const demoLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'sv.hust@sis.hust.edu.vn', password: '123456' })
  });
  assert.equal(demoLogin.status, 200);
  assert.equal(demoLogin.body.data.user.student_id, '20220001');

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
  const newUserId = reg.body.data.user.id;

  const momoOrder = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      restaurant_id: 'banh-mi-hoi-an',
      dish_id: 'm-bmha-1',
      quantity: 1,
      arrival_minutes: 5,
      payment_method: 'momo',
      payment_status: 'paid',
      user_id: newUserId
    })
  });
  assert.equal(momoOrder.status, 201);
  assert.equal(momoOrder.body.data.payment_method, 'momo');
  assert.equal(momoOrder.body.data.payment_status, 'paid');

  const history = await api(`/api/orders?user_id=${encodeURIComponent(newUserId)}`);
  assert.equal(history.status, 200);
  assert.equal(history.body.data.length, 1);
  assert.equal(history.body.data[0].order_id, momoOrder.body.data.order_id);
});
