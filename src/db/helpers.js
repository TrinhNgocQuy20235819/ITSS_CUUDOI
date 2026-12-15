const crypto = require('node:crypto');
const { HUST_CENTER, HUST_BUILDINGS } = require('../seed');

const BADGE_LABELS = {
  clean: 'Quán sạch sẽ',
  under_5min: 'Lên món <5p',
  hust_favorite: 'SV HUST hay ăn'
};

function hashPassword(password) {
  return crypto.createHash('sha256').update(`hust_lunch_${password}`).digest('hex');
}

function parseJsonSafe(raw, fallback) {
  if (Array.isArray(raw) || (raw && typeof raw === 'object')) return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function computeMinutesAgo(isoStr) {
  if (!isoStr) return 1;
  const ts = Date.parse(isoStr);
  if (Number.isNaN(ts)) return 1;
  return Math.max(0, Math.round((Date.now() - ts) / 60000));
}

function formatMenuItem(m) {
  return {
    id: m.id,
    restaurant_id: m.restaurant_id,
    dish_name: m.dish_name,
    description: m.description,
    price: Number(m.price),
    prep_minutes: Number(m.prep_minutes),
    is_peak_combo: Boolean(Number(m.is_peak_combo ?? m.is_peak_combo)),
    combo_includes: m.combo_includes || '',
    is_best_seller: Boolean(Number(m.is_best_seller ?? m.is_best_seller)),
    is_addon: Boolean(Number(m.is_addon ?? 0)),
    image_url: m.image_url || ''
  };
}

function formatRestaurant(r, menus = [], activeOrdersCount = 0) {
  const badges = Array.isArray(r.trust_badges)
    ? r.trust_badges
    : parseJsonSafe(r.trust_badges || '[]', []);
  const formattedMenus = menus.map(formatMenuItem);
  const nonAddonMenus = formattedMenus.filter((m) => !m.is_addon);
  const bestSeller =
    nonAddonMenus.find((m) => m.is_best_seller) || nonAddonMenus[0] || formattedMenus[0] || null;
  const minPrice = nonAddonMenus.length
    ? Math.min(...nonAddonMenus.map((m) => m.price))
    : 30000;
  const updatedAt = r.eta_updated_at || new Date().toISOString();

  return {
    id: r.id,
    name: r.name,
    address: r.address,
    category: r.category,
    distance_meters: Number(r.distance_meters),
    walk_minutes: Number(r.walk_minutes),
    crowd_status: r.crowd_status,
    eta_minutes: Number(r.eta_minutes),
    hygiene_score: Number(r.hygiene_score),
    review_count: Number(r.review_count),
    trust_badges: badges,
    trust_badges_vi: badges.map((b) => ({ code: b, label: BADGE_LABELS[b] || b })),
    portion_note: r.portion_note || 'Suất đầy đặn chuẩn sinh viên HUST',
    data_source: r.data_source || 'Xác nhận chủ quán & đơn hàng thực tế HUST',
    eta_updated_at: updatedAt,
    eta_updated_minutes_ago: computeMinutesAgo(updatedAt),
    active_orders_count: Number(activeOrdersCount) || 0,
    min_price: minPrice,
    image_url: r.image_url,
    lat: Number(r.lat),
    lng: Number(r.lng),
    google_place_id: r.google_place_id || '',
    is_overloaded: Number(r.eta_minutes) > 15,
    google_maps_url: `https://www.google.com/maps/dir/?api=1&origin=${HUST_CENTER.lat},${HUST_CENTER.lng}&destination=${r.lat},${r.lng}&travelmode=walking`,
    best_seller: bestSeller,
    menus: formattedMenus
  };
}

function formatOrder(o, rest = null) {
  const items = parseJsonSafe(o.items_json || o.items || '[]', []);
  return {
    order_id: o.id,
    id: o.id,
    order_code: o.order_code,
    user_id: o.user_id || null,
    restaurant_id: o.restaurant_id,
    restaurant_name: o.restaurant_name || rest?.name || '',
    restaurant_address: o.restaurant_address || rest?.address || '',
    restaurant_image: o.restaurant_image || rest?.image_url || '',
    restaurant_lat: Number(o.restaurant_lat ?? rest?.lat ?? HUST_CENTER.lat),
    restaurant_lng: Number(o.restaurant_lng ?? rest?.lng ?? HUST_CENTER.lng),
    dish_id: o.dish_id,
    quantity: Number(o.quantity),
    items,
    total_price: Number(o.total_price),
    arrival_minutes: Number(o.arrival_minutes),
    payment_method: o.payment_method || 'cash',
    payment_status: o.payment_status || 'unpaid',
    receipt_code: o.receipt_code || '',
    paid_at: o.paid_at || '',
    voucher_discount: Number(o.voucher_discount || 0),
    building: o.building || 'library_tqb',
    customer_note: o.customer_note || '',
    status: o.status,
    created_at: o.created_at
  };
}

function formatReview(rev, restaurantName = '') {
  return {
    id: rev.id,
    restaurant_id: rev.restaurant_id,
    restaurant_name: restaurantName || rev.restaurant_name || '',
    user_id: rev.user_id || null,
    author_name: rev.author_name,
    author_mssv: rev.author_mssv || '',
    rating: Number(rev.rating),
    hygiene_rating: Number(rev.hygiene_rating ?? rev.rating),
    actual_wait_minutes: Number(rev.actual_wait_minutes || 5),
    comment: rev.comment,
    image_url: rev.image_url || '',
    created_at: rev.created_at,
    updated_at: rev.updated_at || rev.created_at,
    minutes_ago: computeMinutesAgo(rev.updated_at || rev.created_at)
  };
}

function formatUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    full_name: u.full_name,
    student_id: u.student_id,
    email: u.email,
    phone: u.phone || '',
    points: Number(u.points ?? 50),
    auth_provider: u.auth_provider || 'password',
    created_at: u.created_at
  };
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

module.exports = {
  BADGE_LABELS,
  HUST_CENTER,
  HUST_BUILDINGS,
  hashPassword,
  parseJsonSafe,
  computeMinutesAgo,
  formatMenuItem,
  formatRestaurant,
  formatOrder,
  formatReview,
  formatUser,
  haversineMeters
};
