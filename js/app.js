/**
 * HUST Lunch Express — Frontend SPA
 * Khớp 100% khung mẫu Figma & 4 màn hình trong Sheet MVP(Phase2)開発進捗管理シート:
 *  - /                       (1 Chọn quán: Quick-Pick 3, Tìm kiếm, Cứu Đói Roulette)
 *  - /restaurants/:id        (2 Chọn món: Live ETA, Cảnh báo Quá tải, Combo giờ cao điểm, Giỏ hàng, Google Maps)
 *  - /preorder/:restaurantId (3 Đặt trước: Lean Pre-order, Chọn giờ đến, Thanh toán, Ghi chú)
 *  - /orders/:orderId        (4 Theo dõi: Mã nhận món, Đếm ngược trực tiếp, Tracker 3 bước)
 */
(function () {
  'use strict';

  const IS_HTTP = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const ACTIVE_ORDER_STORAGE = 'hust_lunch_active_order_id_v1';
  const AUTH_USER_STORAGE = 'hust_lunch_auth_user_v1';

  const FALLBACK_FOOD_SVG =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFEDD5"/><stop offset="100%" stop-color="#FED7AA"/></linearGradient></defs>
        <rect width="600" height="400" fill="url(#g)"/>
        <circle cx="300" cy="190" r="85" fill="#FFF7ED" stroke="#FB923C" stroke-width="6"/>
        <text x="300" y="210" text-anchor="middle" font-size="64">🍱</text>
        <text x="300" y="325" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="#9A3412">HUST Lunch Express</text>
      </svg>`
    );

  const BADGE_ICON_MAP = {
    hust_favorite: '🔥',
    under_5min: '⚡',
    clean: '🛡️'
  };

  const BUILDINGS = [
    { id: 'library_tqb', label: '📍 Thư viện Tạ Quang Bửu' },
    { id: 'd3_d5', label: '🏛️ Nhà D3 - D5' },
    { id: 'parabol', label: '⛩️ Cổng Parabol' },
    { id: 'ktx_b10', label: '🏠 KTX B1 - B10' }
  ];

  // Global Frontend State (Task No.2)
  const state = {
    step: 1,
    category: 'all', // 'all' | 'com' | 'bun_pho' | 'fast_food'
    building: 'library_tqb',
    maxPrice: '', // '' | '35000'
    showAllRestaurants: false,
    searchQuery: '',
    totalRestaurants: 52,
    quickPickList: [],
    searchResults: [],
    allRestaurants: [],

    currentDetail: null, // { restaurant, menus, alternative_restaurant, reviews }
    reviewsList: [],
    showReviewForm: false,
    editingReviewId: null,
    menuMode: 'auto', // 'auto' | 'peak' | 'full'
    isPeakModeActive: true,
    showEmbeddedGmap: false,

    cart: [], // [{ dish, quantity }]
    cartRestaurantId: null,

    arrivalMinutes: 5,
    paymentMethod: 'cash',
    usePoints: false,
    customerNote: '',

    activeOrder: null,
    countdownSeconds: 0,
    countdownTimer: null,

    lastRouletteRestaurantId: '',
    rouletteCurrentData: null,

    mapInstance: null,
    mapMarkersLayer: null,
    mapFilter: 'all',
    ordersFilter: 'all',
    overloadBypassedId: null,

    currentUser: null,
    pendingMomoPayload: null,
    momoQrTimer: null
  };

  const DOM = {
    root: document.getElementById('appRoot'),
    navHomeLogo: document.getElementById('navHomeLogo'),
    topStepper: document.getElementById('topStepper'),
    mobileStepper: document.getElementById('mobileStepper'),
    navActiveOrderBtn: document.getElementById('navActiveOrderBtn'),
    navActiveOrderText: document.getElementById('navActiveOrderText'),
    btnToggleMapDrawer: document.getElementById('btnToggleMapDrawer'),

    // Roulette modal
    modalRoulette: document.getElementById('modalRoulette'),
    rouletteSpinState: document.getElementById('rouletteSpinState'),
    rouletteResultState: document.getElementById('rouletteResultState'),
    rouletteSpinName: document.getElementById('rouletteSpinName'),
    rouletteSpinBar: document.getElementById('rouletteSpinBar'),

    // Overload modal
    modalOverload: document.getElementById('modalOverload'),

    // Map modal
    modalMap: document.getElementById('modalMap'),

    // Auth & MoMo QR modals
    navAuthBtn: document.getElementById('navAuthBtn'),
    navAuthLabel: document.getElementById('navAuthLabel'),
    modalAuth: document.getElementById('modalAuth'),
    modalMomoQr: document.getElementById('modalMomoQr'),
    btnToggleOrdersModal: document.getElementById('btnToggleOrdersModal'),
    modalOrders: document.getElementById('modalOrders'),
    toast: document.getElementById('appToast')
  };

  // =========================================================================
  // HELPERS & FORMATTING
  // =========================================================================
  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatVND(amount) {
    return `${Number(amount || 0).toLocaleString('vi-VN')}đ`;
  }

  function formatReviews(n) {
    if (n >= 1000) return `${(n / 1000).toFixed(1).replace('.0', '')}k`;
    return String(n);
  }

  function formatClockPlusMinutes(mins) {
    const d = new Date(Date.now() + mins * 60 * 1000);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function formatCountdown(secs) {
    const s = Math.max(0, Math.floor(secs));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  let toastTimeout = null;
  function showToast(msg) {
    if (!DOM.toast) return;
    DOM.toast.textContent = msg;
    DOM.toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      DOM.toast.classList.add('hidden');
    }, 2800);
  }

  function renderTrustBadges(badgesVi = []) {
    return badgesVi
      .map((b) => {
        const icon = BADGE_ICON_MAP[b.code] || '✓';
        return `<span class="trust-pill ${escHtml(b.code)}">${icon} ${escHtml(b.label)}</span>`;
      })
      .join('');
  }

  function updateStepperUI(activeStep) {
    state.step = activeStep;
    document.querySelectorAll('.step-pill, .m-step').forEach((btn) => {
      const s = Number(btn.getAttribute('data-step'));
      btn.classList.remove('active', 'done');
      if (s === activeStep) btn.classList.add('active');
      else if (s < activeStep) btn.classList.add('done');
    });

    if (state.activeOrder) {
      DOM.navActiveOrderBtn.classList.remove('hidden');
      DOM.navActiveOrderText.textContent = `Đơn ${state.activeOrder.order_code}`;
    } else {
      DOM.navActiveOrderBtn.classList.add('hidden');
    }
  }

  // =========================================================================
  // ROUTER (/ , /restaurants/:id , /preorder/:restaurantId , /orders/:orderId)
  // =========================================================================
  function getCurrentRoutePath() {
    if (IS_HTTP) {
      return window.location.pathname || '/';
    }
    const h = window.location.hash.replace(/^#/, '');
    return h || '/';
  }

  function navigate(path, push = true) {
    if (push) {
      if (IS_HTTP) {
        window.history.pushState({}, '', path);
      } else {
        window.location.hash = `#${path}`;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    handleRoute(path);
  }

  async function handleRoute(routePath) {
    const path = routePath || getCurrentRoutePath();

    // /orders/:orderId
    const orderMatch = path.match(/^\/orders\/([^/]+)$/);
    if (orderMatch) {
      await renderOrderTrackerScreen(decodeURIComponent(orderMatch[1]));
      return;
    }

    // /preorder/:restaurantId
    const preorderMatch = path.match(/^\/preorder\/([^/]+)$/);
    if (preorderMatch) {
      await renderPreorderScreen(decodeURIComponent(preorderMatch[1]));
      return;
    }

    // /restaurants/:id
    const restMatch = path.match(/^\/restaurants\/([^/]+)$/);
    if (restMatch) {
      await renderRestaurantDetailScreen(decodeURIComponent(restMatch[1]));
      return;
    }

    // Default: /
    await renderHomeScreen();
  }

  // =========================================================================
  // SCREEN 1: HOME (/)
  // =========================================================================
  async function renderHomeScreen() {
    updateStepperUI(1);

    try {
      const filterOpts = { building: state.building, maxPrice: state.maxPrice };
      const [qpRes, allRes] = await Promise.all([
        window.API.getQuickPick(state.category, filterOpts),
        window.API.getRestaurants({ category: 'all', ...filterOpts })
      ]);
      state.quickPickList = qpRes.data || [];
      state.allRestaurants = allRes.data || [];
      state.totalRestaurants = state.allRestaurants.length || 52;
    } catch (err) {
      showToast(err.message);
    }

    DOM.root.innerHTML = `
      <section class="hero-grid">
        <div>
          <div class="hero-eyebrow">Chào bạn, sinh viên Bách Khoa</div>
          <h1 class="hero-title">Trưa nay<br>ăn gì?</h1>
          <p class="hero-desc">Chọn quán trong 3 phút, đặt trước, đến là ăn — kịp giờ vào lớp.</p>

          <div class="search-wrap">
            <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="text"
              class="search-input"
              id="homeSearchInput"
              value="${escHtml(state.searchQuery)}"
              placeholder="Tìm quán, món... (vd: phở, bánh mì)"
              autocomplete="off"
            >
            <button type="button" class="search-clear ${state.searchQuery ? '' : 'hidden'}" id="btnClearSearch" aria-label="Xóa tìm kiếm">✕</button>
          </div>

          <div class="hero-stats">
            <span><strong>${state.totalRestaurants}</strong> quán quanh trường</span>
            <span><strong>&lt;5p</strong> lên món trung bình</span>
            <span><strong>45p</strong> nghỉ trưa vẫn thong thả</span>
          </div>
        </div>

        <div class="roulette-hero-card">
          <div>
            <div class="roulette-card-top">
              <span class="roulette-pill">🎯 ONE-TAP ROULETTE</span>
              <div class="roulette-dice-box" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="12" height="12" x="2" y="10" rx="2" ry="2"/>
                  <path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/>
                  <path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>
                </svg>
              </div>
            </div>
            <h2 class="roulette-hero-title">Cứu Đói!</h2>
            <p class="roulette-hero-desc">Lười nghĩ? Một chạm — app tự chọn quán đang vắng, sạch sẽ kèm món best-seller cho bạn.</p>
          </div>
          <button type="button" class="btn-roulette-hero" id="btnHeroRoulette">
            Bấm để quay →
          </button>
        </div>
      </section>

      <section id="homeListSection"></section>

      <section class="home-map-banner">
        <div class="home-map-banner-left">
          <div class="home-map-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
          </div>
          <div>
            <h3 style="font-size:15.5px; font-weight:700;">Bản đồ ${state.totalRestaurants} quán ăn quanh ĐHBK Hà Nội</h3>
            <p style="font-size:13px; color:#6B7280;">Xem vị trí thực tế từng quán quanh trường và mở chỉ đường đi bộ trên Google Maps.</p>
          </div>
        </div>
        <button type="button" class="btn-outline" id="btnOpenMapFromHome">🗺️ Mở bản đồ quanh HUST</button>
      </section>
    `;

    bindHomeEvents();
    await updateHomeRestaurantSection();
  }

  function bindHomeEvents() {
    const searchInput = document.getElementById('homeSearchInput');
    const clearBtn = document.getElementById('btnClearSearch');
    let debounceTimer = null;

    searchInput?.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      clearBtn?.classList.toggle('hidden', !state.searchQuery);
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        updateHomeRestaurantSection();
      }, 150);
    });

    clearBtn?.addEventListener('click', () => {
      state.searchQuery = '';
      if (searchInput) searchInput.value = '';
      clearBtn.classList.add('hidden');
      updateHomeRestaurantSection();
    });

    document.getElementById('btnHeroRoulette')?.addEventListener('click', openRouletteModal);
    document.getElementById('btnOpenMapFromHome')?.addEventListener('click', openMapModal);
  }

  async function updateHomeRestaurantSection() {
    const container = document.getElementById('homeListSection');
    if (!container) return;

    const filterOpts = { building: state.building, maxPrice: state.maxPrice };
    const filterBarHtml = `
      <div class="filter-bar-wrap">
        <div class="filter-group">
          <span class="filter-label">Ngân sách:</span>
          <button type="button" class="cat-pill ${!state.maxPrice ? 'active' : ''}" data-budget="">Tất cả giá</button>
          <button type="button" class="cat-pill ${state.maxPrice === '35000' ? 'active' : ''}" data-budget="35000">💸 ≤ 35.000đ</button>
        </div>
        <div class="filter-group">
          <label for="buildingRouteSelect" class="filter-label">Tiết sau học ở:</label>
          <select id="buildingRouteSelect" class="building-select">
            ${BUILDINGS.map((b) => `<option value="${b.id}" ${state.building === b.id ? 'selected' : ''}>${b.label}</option>`).join('')}
          </select>
        </div>
      </div>
    `;

    const bindFilterControls = () => {
      container.querySelectorAll('[data-budget]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.maxPrice = btn.getAttribute('data-budget') || '';
          updateHomeRestaurantSection();
        });
      });
      document.getElementById('buildingRouteSelect')?.addEventListener('change', (e) => {
        state.building = e.target.value;
        updateHomeRestaurantSection();
      });
    };

    const q = state.searchQuery.trim();
    if (q) {
      try {
        const res = await window.API.getRestaurants({ category: state.category, q, ...filterOpts });
        state.searchResults = res.data || [];
      } catch {
        state.searchResults = [];
      }

      container.innerHTML = `
        ${filterBarHtml}
        <div class="section-head-row">
          <div>
            <h2 class="section-title">Kết quả cho “${escHtml(q)}”</h2>
            <p class="section-sub">${state.searchResults.length} quán phù hợp</p>
          </div>
        </div>
        ${
          state.searchResults.length === 0
            ? `<div class="empty-search-box">Không tìm thấy quán nào. Thử bỏ bộ lọc hoặc bấm <button type="button" id="btnEmptyRoulette">Cứu Đói</button> nhé!</div>`
            : `<div class="cards-grid">${state.searchResults.map((r, i) => renderRestaurantCard(r, i + 1)).join('')}</div>`
        }
      `;

      bindFilterControls();
      document.getElementById('btnEmptyRoulette')?.addEventListener('click', openRouletteModal);
      bindRestaurantCardClicks(container);
      return;
    }

    // Chế độ Quick-Pick 3 hoặc Xem toàn bộ quán
    let displayList = [];
    try {
      const [qp, all] = await Promise.all([
        window.API.getQuickPick(state.category, filterOpts),
        window.API.getRestaurants({ category: state.category, ...filterOpts })
      ]);
      state.quickPickList = qp.data || [];
      const catAll = all.data || [];
      state.totalRestaurants = catAll.length;
      displayList = state.showAllRestaurants ? catAll : state.quickPickList;
    } catch {
      displayList = state.quickPickList;
    }

    const categories = [
      { id: 'all', label: 'Gợi ý hôm nay' },
      { id: 'com', label: 'Cơm' },
      { id: 'bun_pho', label: 'Bún / Phở' },
      { id: 'fast_food', label: 'Đồ ăn nhanh' }
    ];

    container.innerHTML = `
      ${filterBarHtml}
      <div class="section-head-row">
        <div>
          <h2 class="section-title">${state.showAllRestaurants ? `Danh sách quán quanh HUST (${displayList.length})` : 'Quick-Pick 3'}</h2>
          <p class="section-sub">Chỉ ưu tiên quán đang vắng • gần tòa nhà bạn chọn • vệ sinh cao</p>
        </div>
        <div class="cat-pills">
          ${categories
            .map(
              (c) => `
            <button type="button" class="cat-pill ${state.category === c.id ? 'active' : ''}" data-cat="${c.id}">
              ${c.label}
            </button>`
            )
            .join('')}
        </div>
      </div>
      ${
        displayList.length === 0
          ? `<div class="empty-search-box">Không có quán khớp bộ lọc hiện tại. <button type="button" id="btnResetFiltersEmpty">Bỏ lọc giá</button></div>`
          : `<div class="cards-grid">${displayList.map((r, i) => renderRestaurantCard(r, i + 1)).join('')}</div>`
      }
      <div class="browse-all-bar">
        <span style="font-size:13px; color:#6B7280;">Đang hiển thị ${displayList.length} quán thực tế quanh ĐHBK Hà Nội</span>
        <button type="button" class="btn-outline" id="btnToggleShowAll">
          ${state.showAllRestaurants ? '⬆ Thu gọn về Quick-Pick 3' : '📋 Xem thêm tất cả quán quanh HUST'}
        </button>
      </div>
    `;

    bindFilterControls();
    container.querySelectorAll('.cat-pill[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.getAttribute('data-cat');
        updateHomeRestaurantSection();
      });
    });
    document.getElementById('btnToggleShowAll')?.addEventListener('click', () => {
      state.showAllRestaurants = !state.showAllRestaurants;
      updateHomeRestaurantSection();
    });
    document.getElementById('btnResetFiltersEmpty')?.addEventListener('click', () => {
      state.maxPrice = '';
      state.category = 'all';
      updateHomeRestaurantSection();
    });

    bindRestaurantCardClicks(container);
  }

  function renderRestaurantCard(r, rankNum) {
    const overloaded = r.is_overloaded || r.eta_minutes > 15;
    const statusText = overloaded
      ? `Quá tải • Chờ ~${r.eta_minutes}p`
      : `Đang vắng • Chờ ~${r.eta_minutes}p`;
    const minsAgo = r.eta_updated_minutes_ago ?? 1;
    const activeOrders = r.active_orders_count || 0;

    return `
      <article class="rest-card ${overloaded ? 'is-overloaded' : ''}" data-res-id="${escHtml(r.id)}">
        <div class="rest-card-img-wrap">
          <img src="${escHtml(r.image_url)}" alt="${escHtml(r.name)}" onerror="this.src='${FALLBACK_FOOD_SVG}'">
          <span class="rank-badge">${rankNum}</span>
          <span class="status-overlay-pill ${overloaded ? 'overloaded' : 'ok'}">${statusText}</span>
        </div>

        <div class="rest-card-body">
          <div class="rest-card-title-row">
            <h3 class="rest-card-title">${escHtml(r.name)}</h3>
            <a href="${escHtml(r.google_maps_url)}" target="_blank" rel="noopener noreferrer" class="rest-map-mini" title="Chỉ đường Google Maps" onclick="event.stopPropagation()">📍</a>
          </div>

          <div class="rest-meta-row">
            <span class="star">★</span>
            <strong>${r.hygiene_score}</strong>
            <span>(${formatReviews(r.review_count)}) • ${r.distance_meters}m (${r.walk_minutes}p)</span>
          </div>

          <div class="eta-proof-strip">
            <span>🕒 Cập nhật ${minsAgo}p trước</span>
            <span>•</span>
            <span><strong>${activeOrders}</strong> đơn đang chờ</span>
          </div>

          <div class="portion-tag">🍱 ${escHtml(r.portion_note || 'Suất đầy đặn chuẩn HUST')}</div>

          <div class="trust-badges-row">
            ${renderTrustBadges(r.trust_badges_vi)}
          </div>

          <div class="rest-card-footer">
            <div>
              <div class="best-seller-text">
                Best-seller: <strong>${escHtml(r.best_seller ? r.best_seller.dish_name : 'Combo trưa')}</strong>
              </div>
              ${overloaded ? '<div class="overload-hint-text">Đang đông — nên cân nhắc</div>' : ''}
            </div>
            <div class="card-price">${r.best_seller ? formatVND(r.best_seller.price) : '35.000đ'}</div>
          </div>
        </div>
      </article>
    `;
  }

  function bindRestaurantCardClicks(scopeEl) {
    scopeEl.querySelectorAll('.rest-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-res-id');
        navigate(`/restaurants/${encodeURIComponent(id)}`);
      });
    });
  }

  // =========================================================================
  // SCREEN 2: RESTAURANT DETAIL (/restaurants/:id)
  // =========================================================================
  async function renderRestaurantDetailScreen(restaurantId) {
    updateStepperUI(2);
    DOM.root.innerHTML = `<div class="loading-shell">Đang tải thông tin quán &amp; thực đơn...</div>`;

    try {
      const modeParam = state.menuMode === 'auto' ? '' : state.menuMode;
      const [detailRes, menuRes] = await Promise.all([
        window.API.getRestaurantDetail(restaurantId),
        window.API.getExpressMenu(restaurantId, modeParam)
      ]);

      state.currentDetail = detailRes.data;
      state.reviewsList = detailRes.data.reviews || [];
      state.isPeakModeActive = menuRes.data.is_peak_mode;
      const restaurant = detailRes.data.restaurant;
      const allMenus = detailRes.data.menus || [];
      const menus = (menuRes.data.menus || []).filter((m) => !m.is_addon);
      const addonMenus = allMenus.filter((m) => m.is_addon);
      const alt = detailRes.data.alternative_restaurant;

      // Reset giỏ hàng nếu chuyển sang quán khác
      if (state.cartRestaurantId && state.cartRestaurantId !== restaurant.id) {
        state.cart = [];
      }
      state.cartRestaurantId = restaurant.id;

      const overloaded = restaurant.is_overloaded || restaurant.eta_minutes > 15;
      const statusPill = overloaded
        ? `<span class="status-overlay-pill overloaded">Quá tải • Chờ ~${restaurant.eta_minutes}p</span>`
        : `<span class="status-overlay-pill ok">Đang vắng • Chờ ~${restaurant.eta_minutes}p</span>`;
      const minsAgo = restaurant.eta_updated_minutes_ago ?? 1;
      const activeOrders = restaurant.active_orders_count || 0;

      DOM.root.innerHTML = `
        <button type="button" class="btn-back" id="btnDetailBack">← Quay lại</button>

        <div class="two-col-layout">
          <div>
            <div class="detail-banner-card">
              <img src="${escHtml(restaurant.image_url)}" alt="${escHtml(restaurant.name)}" onerror="this.src='${FALLBACK_FOOD_SVG}'">
              <div class="detail-banner-overlay">
                ${statusPill}
                <h1 class="detail-res-name">${escHtml(restaurant.name)}</h1>
                <div class="detail-res-meta">
                  <span>★ <strong id="detailHygieneScore">${restaurant.hygiene_score}</strong> (<span id="detailReviewCount">${formatReviews(restaurant.review_count)}</span>)</span>
                  <span>• ${restaurant.distance_meters}m (${restaurant.walk_minutes}p đi bộ)</span>
                  <span>• ${escHtml(restaurant.address)}</span>
                </div>
              </div>
            </div>

            ${
              overloaded
                ? `
              <div class="callout-red">
                <div class="callout-red-top">
                  <div style="font-size:20px; color:#DC2626;">⚠️</div>
                  <div>
                    <h4>Quán đang quá tải, cân nhắc trước khi đặt!</h4>
                    <p>Thời gian chờ hiện tại <strong>~${restaurant.eta_minutes} phút</strong> (dựa trên <strong>${activeOrders} đơn đang chờ</strong> • vừa cập nhật ${minsAgo} phút trước).</p>
                  </div>
                </div>
                ${
                  alt
                    ? `
                  <div class="callout-alt-box">
                    <div>
                      <small>Gợi ý quán đang vắng</small>
                      <strong>${escHtml(alt.name)} • Chờ ~${alt.eta_minutes}p</strong>
                    </div>
                    <button type="button" class="btn-alt-go" id="btnInlineSwitchAlt" title="Chuyển sang quán đang vắng">→</button>
                  </div>
                `
                    : ''
                }
              </div>
            `
                : `
              <div class="callout-green">
                <span class="callout-icon">🕒</span>
                <div>
                  <h4>Đang vắng • Chờ khoảng ${restaurant.eta_minutes} phút</h4>
                  <p>Nguồn: ${escHtml(restaurant.data_source || 'Đơn hàng thực tế HUST')} • <strong>${activeOrders} đơn đang chờ</strong> • Cập nhật ${minsAgo}p trước.</p>
                </div>
              </div>
            `
            }

            <div class="portion-tag" style="margin-top:10px; font-size:13px;">
              🍱 Định lượng phần ăn: <strong>${escHtml(restaurant.portion_note || 'Suất đầy đặn chuẩn sinh viên HUST')}</strong>
            </div>

            <div class="detail-map-strip">
              <div class="trust-badges-row">
                ${renderTrustBadges(restaurant.trust_badges_vi)}
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn-outline btn-sm" id="btnToggleEmbedMap">
                  🗺️ ${state.showEmbeddedGmap ? 'Ẩn bản đồ' : 'Xem vị trí trên Google Maps'}
                </button>
                <a href="${escHtml(restaurant.google_maps_url)}" target="_blank" rel="noopener noreferrer" class="btn-outline btn-sm" style="text-decoration:none;">
                  🧭 Chỉ đường (${restaurant.distance_meters}m)
                </a>
              </div>
            </div>

            <div class="gmaps-embed-box ${state.showEmbeddedGmap ? '' : 'hidden'}" id="gmapsEmbedBox">
              <iframe
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                src="https://maps.google.com/maps?q=${restaurant.lat},${restaurant.lng}&z=17&output=embed"
                title="Google Map ${escHtml(restaurant.name)}"
              ></iframe>
            </div>

            <div class="menu-header-row">
              <div>
                <h2 class="section-title" style="font-size:21px;">
                  ${state.isPeakModeActive ? 'Combo giờ cao điểm' : 'Menu đầy đủ'}
                </h2>
                <p class="section-sub">
                  ${state.isPeakModeActive ? 'Chỉ món ra nhanh &lt;5 phút' : 'Toàn bộ thực đơn của quán'}
                </p>
              </div>
              <div class="menu-mode-toggle">
                <button type="button" class="mode-btn ${state.isPeakModeActive ? 'active' : ''}" id="btnModePeak">🔥 Cao điểm</button>
                <button type="button" class="mode-btn ${!state.isPeakModeActive ? 'active' : ''}" id="btnModeFull">🍽️ Đầy đủ</button>
              </div>
            </div>

            <div class="dishes-grid">
              ${menus
                .map(
                  (dish) => `
                <div class="dish-card" data-dish-id="${escHtml(dish.id)}">
                  <div class="dish-thumb-wrap">
                    <img src="${escHtml(dish.image_url)}" alt="${escHtml(dish.dish_name)}" onerror="this.src='${FALLBACK_FOOD_SVG}'">
                    ${dish.is_best_seller ? '<span class="dish-best-tag">★ BEST-SELLER</span>' : ''}
                  </div>
                  <div class="dish-card-info">
                    <div class="dish-title">${escHtml(dish.dish_name)}</div>
                    <div class="dish-desc">${escHtml(dish.combo_includes || dish.description)}</div>
                    <div class="dish-prep ${dish.prep_minutes >= 10 ? 'slow' : ''}">Ra món ~${dish.prep_minutes} phút</div>
                    <div class="dish-price">${formatVND(dish.price)}</div>
                    <div class="dish-card-actions">
                      <button type="button" class="btn-add-cart" data-add-id="${escHtml(dish.id)}">+ Thêm vào giỏ</button>
                      <button type="button" class="btn-preorder-now" data-order-id="${escHtml(dish.id)}">Đặt trước</button>
                    </div>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>

            <p class="peak-mode-note">Chế độ cao điểm tự bật trong khung 11:30 - 13:00. Bạn có thể chuyển thủ công để demo.</p>

            ${
              addonMenus.length
                ? `
              <div class="addon-strip">
                <div style="font-weight:700; font-size:13.5px; color:#9A3412;">🥤 Gọi thêm nhanh (Trà đá / Canh / Cơm thêm):</div>
                <div class="addon-chips-row">
                  ${addonMenus
                    .map(
                      (ad) => `
                    <button type="button" class="btn-addon-chip" data-addon-id="${escHtml(ad.id)}">
                      + ${escHtml(ad.dish_name)} (${formatVND(ad.price)})
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
                : ''
            }

            <section class="reviews-section" id="reviewsSection">
              ${renderReviewsSectionHtml(restaurant, state.reviewsList)}
            </section>
          </div>

          <!-- Right Sticky Cart Sidebar -->
          <aside class="sidebar-card" id="cartSidebar">
            ${renderCartSidebarHtml(restaurant)}
          </aside>
        </div>
      `;

      bindDetailEvents(restaurant, [...menus, ...addonMenus], alt);

      // Hiện Pop-up Cảnh báo Đỏ (B-POP01) nếu quán quá tải và chưa bấm "Vẫn chấp nhận chờ"
      if (overloaded && state.overloadBypassedId !== restaurant.id) {
        openOverloadModal(restaurant, alt);
      }
    } catch (err) {
      DOM.root.innerHTML = `
        <button type="button" class="btn-back" onclick="history.back()">← Quay lại</button>
        <div class="empty-search-box">${escHtml(err.message)}</div>
      `;
    }
  }

  function renderCartSidebarHtml(restaurant) {
    const total = state.cart.reduce((s, x) => s + x.dish.price * x.quantity, 0);
    return `
      <div class="sidebar-card-head">
        <span>🛍️</span>
        <span>Giỏ của bạn</span>
      </div>
      ${
        state.cart.length === 0
          ? `<p class="cart-empty-msg">Chưa có món nào. Chọn món bên trái nhé.</p>`
          : `
        <div class="cart-items-list">
          ${state.cart
            .map(
              (item) => `
            <div class="cart-item-row">
              <div>
                <div class="cart-item-name">${escHtml(item.dish.dish_name)}</div>
                <div class="cart-item-price">${formatVND(item.dish.price)}</div>
              </div>
              <div class="qty-stepper">
                <button type="button" class="qty-btn" data-cart-dec="${escHtml(item.dish.id)}">−</button>
                <span class="qty-val">${item.quantity}</span>
                <button type="button" class="qty-btn" data-cart-inc="${escHtml(item.dish.id)}">+</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="cart-total-row">
          <span>Tổng cộng</span>
          <span>${formatVND(total)}</span>
        </div>
        <button type="button" class="btn-gradient-primary" id="btnProceedCartPreorder">
          Đặt trước ngay →
        </button>
      `
      }
    `;
  }

  function bindDetailEvents(restaurant, menus, alt) {
    document.getElementById('btnDetailBack')?.addEventListener('click', () => navigate('/'));

    document.getElementById('btnInlineSwitchAlt')?.addEventListener('click', () => {
      if (alt) {
        showToast('Đã chuyển sang quán đang vắng');
        navigate(`/restaurants/${encodeURIComponent(alt.id)}`);
      }
    });

    document.getElementById('btnToggleEmbedMap')?.addEventListener('click', () => {
      state.showEmbeddedGmap = !state.showEmbeddedGmap;
      const box = document.getElementById('gmapsEmbedBox');
      const btn = document.getElementById('btnToggleEmbedMap');
      box?.classList.toggle('hidden', !state.showEmbeddedGmap);
      if (btn) btn.textContent = state.showEmbeddedGmap ? '🗺️ Ẩn bản đồ' : '🗺️ Xem vị trí trên Google Maps';
    });

    document.getElementById('btnModePeak')?.addEventListener('click', () => {
      state.menuMode = 'peak';
      renderRestaurantDetailScreen(restaurant.id);
    });

    document.getElementById('btnModeFull')?.addEventListener('click', () => {
      state.menuMode = 'full';
      renderRestaurantDetailScreen(restaurant.id);
    });

    const addDishToCart = (dish) => {
      if (!dish) return;
      if (state.cartRestaurantId !== restaurant.id) {
        state.cart = [];
        state.cartRestaurantId = restaurant.id;
      }
      const existing = state.cart.find((x) => x.dish.id === dish.id);
      if (existing) {
        if (existing.quantity < 10) existing.quantity++;
      } else {
        state.cart.push({ dish, quantity: 1 });
      }
      refreshCartSidebar(restaurant);
    };

    DOM.root.querySelectorAll('[data-add-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dish = menus.find((m) => m.id === btn.getAttribute('data-add-id'));
        addDishToCart(dish);
        showToast(`Đã thêm “${dish?.dish_name}” vào giỏ`);
      });
    });

    DOM.root.querySelectorAll('[data-order-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dish = menus.find((m) => m.id === btn.getAttribute('data-order-id'));
        if (dish && !state.cart.some((x) => x.dish.id === dish.id)) {
          addDishToCart(dish);
        }
        navigate(`/preorder/${encodeURIComponent(restaurant.id)}`);
      });
    });

    DOM.root.querySelectorAll('[data-addon-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dish = menus.find((m) => m.id === btn.getAttribute('data-addon-id'));
        addDishToCart(dish);
        showToast(`Đã thêm món kèm “${dish?.dish_name}” vào giỏ`);
      });
    });

    bindReviewsEvents(restaurant);
    bindCartSidebarEvents(restaurant);
  }

  function renderReviewsSectionHtml(restaurant, reviews) {
    const defaultName = state.currentUser ? state.currentUser.full_name : '';
    const defaultMssv = state.currentUser ? state.currentUser.student_id : '';
    return `
      <div class="reviews-head-row">
        <div>
          <h2 class="section-title" style="font-size:20px;">Đánh giá thực tế từ sinh viên HUST (${reviews.length})</h2>
          <p class="section-sub">Điểm vệ sinh &amp; trải nghiệm: ★ ${restaurant.hygiene_score} • Có thể tạo, sửa, xóa đánh giá trực tiếp vào CSDL</p>
        </div>
        <button type="button" class="btn-outline btn-sm" id="btnToggleCreateReview">
          ${state.showReviewForm ? '✕ Đóng form' : '✍ Viết đánh giá mới'}
        </button>
      </div>

      <form id="reviewCreateForm" class="review-form-card ${state.showReviewForm ? '' : 'hidden'}">
        <div class="review-form-grid">
          <label class="field-label">
            <span>Tên sinh viên</span>
            <input type="text" class="field-input" id="revAuthorName" value="${escHtml(defaultName)}" placeholder="vd: Nguyễn Minh Đức" required>
          </label>
          <label class="field-label">
            <span>MSSV (tuỳ chọn)</span>
            <input type="text" class="field-input" id="revAuthorMssv" value="${escHtml(defaultMssv)}" placeholder="2022xxxx">
          </label>
          <label class="field-label">
            <span>Thời gian chờ thực tế (phút)</span>
            <input type="number" class="field-input" id="revWaitMins" min="1" max="60" value="${restaurant.eta_minutes}">
          </label>
        </div>
        <div class="review-form-grid" style="grid-template-columns: repeat(2, 1fr);">
          <label class="field-label">
            <span>Đánh giá chung (1-5 sao)</span>
            <select id="revRating" class="field-input">
              <option value="5" selected>★★★★★ 5 sao - Rất ngon</option>
              <option value="4">★★★★☆ 4 sao - Ổn áp</option>
              <option value="3">★★★☆☆ 3 sao - Bình thường</option>
              <option value="2">★★☆☆☆ 2 sao - Chưa hài lòng</option>
              <option value="1">★☆☆☆☆ 1 sao - Kém</option>
            </select>
          </label>
          <label class="field-label">
            <span>Độ sạch sẽ / Vệ sinh (1-5 sao)</span>
            <select id="revHygiene" class="field-input">
              <option value="5" selected>🛡️ 5/5 - Rất sạch sẽ</option>
              <option value="4">🛡️ 4/5 - Khá sạch</option>
              <option value="3">🛡️ 3/5 - Tạm ổn</option>
              <option value="2">⚠️ 2/5 - Hơi bừa bộn</option>
              <option value="1">⚠️ 1/5 - Kém vệ sinh</option>
            </select>
          </label>
        </div>
        <label class="field-label" style="margin-bottom:10px;">
          <span>Nhận xét món ăn, suất lượng &amp; tốc độ phục vụ</span>
          <textarea class="field-input" id="revComment" rows="2" placeholder="vd: Đĩa cơm đầy đặn, lên món đúng 3 phút sau khi đặt trước..." required></textarea>
        </label>
        <label class="field-label" style="margin-bottom:12px;">
          <span>Link ảnh thực tế (tuỳ chọn)</span>
          <input type="url" class="field-input" id="revImageUrl" value="${escHtml(restaurant.image_url)}" placeholder="https://...">
        </label>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="submit" class="btn-gradient-primary" style="width:auto; padding:10px 20px;">💾 Lưu đánh giá</button>
        </div>
      </form>

      <div class="review-list" id="reviewItemsContainer">
        ${
          reviews.length === 0
            ? `<div class="empty-search-box" style="padding:18px;">Chưa có nhận xét nào cho quán này. Hãy là sinh viên đầu tiên đánh giá nhé!</div>`
            : reviews
                .map((rv) => {
                  const isEditing = state.editingReviewId === rv.id;
                  if (isEditing) {
                    return `
                      <form class="review-form-card" data-edit-form="${escHtml(rv.id)}">
                        <div style="font-weight:700; margin-bottom:8px; font-size:13.5px;">Chỉnh sửa đánh giá của ${escHtml(rv.author_name)}</div>
                        <div class="review-form-grid">
                          <label class="field-label">
                            <span>Số sao</span>
                            <select class="field-input" name="rating">
                              ${[5, 4, 3, 2, 1].map((n) => `<option value="${n}" ${Math.round(rv.rating) === n ? 'selected' : ''}>${n} sao</option>`).join('')}
                            </select>
                          </label>
                          <label class="field-label">
                            <span>Vệ sinh</span>
                            <select class="field-input" name="hygiene_rating">
                              ${[5, 4, 3, 2, 1].map((n) => `<option value="${n}" ${Math.round(rv.hygiene_rating) === n ? 'selected' : ''}>${n}/5</option>`).join('')}
                            </select>
                          </label>
                          <label class="field-label">
                            <span>Chờ thực tế (p)</span>
                            <input type="number" class="field-input" name="actual_wait_minutes" min="1" max="60" value="${rv.actual_wait_minutes}">
                          </label>
                        </div>
                        <textarea class="field-input" name="comment" rows="2" required style="margin-bottom:8px;">${escHtml(rv.comment)}</textarea>
                        <input type="url" class="field-input" name="image_url" value="${escHtml(rv.image_url || '')}" placeholder="URL ảnh món ăn" style="margin-bottom:10px;">
                        <div class="review-actions-row">
                          <button type="button" class="btn-xs" data-cancel-edit="${escHtml(rv.id)}">Hủy</button>
                          <button type="submit" class="btn-xs" style="background:#EA580C; color:#fff; border-color:#EA580C;">Lưu thay đổi</button>
                        </div>
                      </form>
                    `;
                  }
                  const timeLabel = rv.minutes_ago <= 1 ? 'Vừa xong' : rv.minutes_ago < 60 ? `${rv.minutes_ago} phút trước` : `${Math.round(rv.minutes_ago / 60)} giờ trước`;
                  return `
                    <article class="review-item-card" data-review-id="${escHtml(rv.id)}">
                      <div class="review-item-top">
                        <div class="review-author-wrap">
                          <div class="review-avatar">${escHtml(rv.author_name.charAt(0).toUpperCase())}</div>
                          <div>
                            <strong style="font-size:13.5px;">${escHtml(rv.author_name)}</strong>
                            ${rv.author_mssv ? `<span style="font-size:11.5px; color:#6B7280; margin-left:6px;">MSSV ${escHtml(rv.author_mssv)}</span>` : ''}
                            <div style="font-size:11.5px; color:#6B7280;">🕒 ${timeLabel}</div>
                          </div>
                        </div>
                        <div class="review-badges">
                          <span class="rev-badge star">★ ${rv.rating}/5</span>
                          <span class="rev-badge">🛡️ VS ${rv.hygiene_rating}/5</span>
                          <span class="rev-badge" style="background:#EFF6FF; color:#1D4ED8;">⏱ Chờ ${rv.actual_wait_minutes}p</span>
                        </div>
                      </div>
                      <p class="review-comment-text">${escHtml(rv.comment)}</p>
                      ${rv.image_url ? `<img src="${escHtml(rv.image_url)}" alt="Ảnh món" class="review-photo-thumb" onerror="this.style.display='none'">` : ''}
                      <div class="review-actions-row">
                        <button type="button" class="btn-xs" data-edit-rev="${escHtml(rv.id)}">✏️ Sửa</button>
                        <button type="button" class="btn-xs danger" data-del-rev="${escHtml(rv.id)}">🗑️ Xóa</button>
                      </div>
                    </article>
                  `;
                })
                .join('')
        }
      </div>
    `;
  }

  function refreshReviewsSection(restaurant) {
    const sec = document.getElementById('reviewsSection');
    if (!sec) return;
    sec.innerHTML = renderReviewsSectionHtml(restaurant, state.reviewsList);
    const scoreEl = document.getElementById('detailHygieneScore');
    const countEl = document.getElementById('detailReviewCount');
    if (scoreEl) scoreEl.textContent = String(restaurant.hygiene_score);
    if (countEl) countEl.textContent = formatReviews(restaurant.review_count);
    bindReviewsEvents(restaurant);
  }

  function bindReviewsEvents(restaurant) {
    document.getElementById('btnToggleCreateReview')?.addEventListener('click', () => {
      state.showReviewForm = !state.showReviewForm;
      refreshReviewsSection(restaurant);
    });

    document.getElementById('reviewCreateForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await window.API.createReview(restaurant.id, {
          author_name: document.getElementById('revAuthorName').value.trim(),
          author_mssv: document.getElementById('revAuthorMssv').value.trim(),
          actual_wait_minutes: Number(document.getElementById('revWaitMins').value) || 4,
          rating: Number(document.getElementById('revRating').value) || 5,
          hygiene_rating: Number(document.getElementById('revHygiene').value) || 5,
          comment: document.getElementById('revComment').value.trim(),
          image_url: document.getElementById('revImageUrl').value.trim(),
          user_id: state.currentUser ? state.currentUser.id : null
        });
        state.reviewsList.unshift(res.data.review);
        state.showReviewForm = false;
        const nextRest = res.data.restaurant || restaurant;
        refreshReviewsSection(nextRest);
        showToast('✓ Đã lưu đánh giá của bạn vào CSDL!');
      } catch (err) {
        showToast(err.message);
      }
    });

    DOM.root.querySelectorAll('[data-edit-rev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.editingReviewId = btn.getAttribute('data-edit-rev');
        refreshReviewsSection(restaurant);
      });
    });

    DOM.root.querySelectorAll('[data-cancel-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.editingReviewId = null;
        refreshReviewsSection(restaurant);
      });
    });

    DOM.root.querySelectorAll('[data-edit-form]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const revId = form.getAttribute('data-edit-form');
        const fd = new FormData(form);
        try {
          const res = await window.API.updateReview(revId, {
            rating: Number(fd.get('rating')),
            hygiene_rating: Number(fd.get('hygiene_rating')),
            actual_wait_minutes: Number(fd.get('actual_wait_minutes')),
            comment: String(fd.get('comment') || '').trim(),
            image_url: String(fd.get('image_url') || '').trim()
          });
          const idx = state.reviewsList.findIndex((x) => x.id === revId);
          if (idx !== -1) state.reviewsList[idx] = res.data.review;
          state.editingReviewId = null;
          refreshReviewsSection(res.data.restaurant || restaurant);
          showToast('✓ Đã cập nhật đánh giá!');
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    DOM.root.querySelectorAll('[data-del-rev]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const revId = btn.getAttribute('data-del-rev');
        try {
          const res = await window.API.deleteReview(revId);
          state.reviewsList = state.reviewsList.filter((x) => x.id !== revId);
          refreshReviewsSection(res.data.restaurant || restaurant);
          showToast('🗑️ Đã xóa đánh giá khỏi CSDL');
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  }

  function refreshCartSidebar(restaurant) {
    const aside = document.getElementById('cartSidebar');
    if (!aside) return;
    aside.innerHTML = renderCartSidebarHtml(restaurant);
    bindCartSidebarEvents(restaurant);
  }

  function bindCartSidebarEvents(restaurant) {
    const aside = document.getElementById('cartSidebar');
    if (!aside) return;

    aside.querySelectorAll('[data-cart-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-cart-dec');
        const idx = state.cart.findIndex((x) => x.dish.id === id);
        if (idx !== -1) {
          if (state.cart[idx].quantity > 1) state.cart[idx].quantity--;
          else state.cart.splice(idx, 1);
          refreshCartSidebar(restaurant);
        }
      });
    });

    aside.querySelectorAll('[data-cart-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-cart-inc');
        const item = state.cart.find((x) => x.dish.id === id);
        if (item && item.quantity < 10) {
          item.quantity++;
          refreshCartSidebar(restaurant);
        }
      });
    });

    document.getElementById('btnProceedCartPreorder')?.addEventListener('click', () => {
      navigate(`/preorder/${encodeURIComponent(restaurant.id)}`);
    });
  }

  // =========================================================================
  // SCREEN 3: PRE-ORDER CONFIRMATION (/preorder/:restaurantId)
  // =========================================================================
  async function renderPreorderScreen(restaurantId) {
    updateStepperUI(3);
    DOM.root.innerHTML = `<div class="loading-shell">Đang chuẩn bị đơn đặt trước...</div>`;

    try {
      const res = await window.API.getRestaurantDetail(restaurantId);
      const restaurant = res.data.restaurant;
      const menus = res.data.menus;

      if (state.cartRestaurantId !== restaurant.id || state.cart.length === 0) {
        state.cartRestaurantId = restaurant.id;
        const best = menus.find((m) => m.is_best_seller) || menus[0];
        state.cart = best ? [{ dish: best, quantity: 1 }] : [];
      }

      const draw = () => {
        const totalItems = state.cart.reduce((s, x) => s + x.quantity, 0);
        const rawPrice = state.cart.reduce((s, x) => s + x.dish.price * x.quantity, 0);
        const canUsePoints = Boolean(state.currentUser && Number(state.currentUser.points || 0) >= 50);
        const discount = canUsePoints && state.usePoints ? Math.min(5000, rawPrice) : 0;
        const totalPrice = Math.max(0, rawPrice - discount);
        const arriveAt = formatClockPlusMinutes(state.arrivalMinutes);
        const quickNotes = ['Không hành', 'Không mỡ', 'Ít cay', 'Nhiều sốt', 'Thêm trà đá'];

        DOM.root.innerHTML = `
          <button type="button" class="btn-back" id="btnPreorderBack">← Quay lại</button>
          <span class="eyebrow-tag">Đặt món trước, đến là ăn</span>
          <h1 class="page-title-lg">Xác nhận đặt trước</h1>

          <div class="two-col-layout">
            <div class="preorder-stack">
              <!-- Card 1: Món đã chọn -->
              <div class="form-card">
                <div class="form-card-res-row">
                  <img src="${escHtml(restaurant.image_url)}" alt="${escHtml(restaurant.name)}" onerror="this.src='${FALLBACK_FOOD_SVG}'">
                  <div>
                    <div style="font-weight:700; font-size:15px;">${escHtml(restaurant.name)}</div>
                    <div style="font-size:12.5px; color:#6B7280;">${restaurant.distance_meters}m • ${escHtml(restaurant.address)}</div>
                  </div>
                </div>

                ${state.cart
                  .map(
                    (item) => `
                  <div class="preorder-dish-row">
                    <div class="preorder-dish-left">
                      <img src="${escHtml(item.dish.image_url)}" alt="${escHtml(item.dish.dish_name)}" onerror="this.src='${FALLBACK_FOOD_SVG}'">
                      <div>
                        <div style="font-weight:700; font-size:14.5px;">${escHtml(item.dish.dish_name)}</div>
                        <div style="font-size:13px; color:#6B7280;">${formatVND(item.dish.price)}</div>
                      </div>
                    </div>
                    <div class="qty-stepper">
                      <button type="button" class="qty-btn" data-pre-dec="${escHtml(item.dish.id)}">−</button>
                      <span class="qty-val">${item.quantity}</span>
                      <button type="button" class="qty-btn" data-pre-inc="${escHtml(item.dish.id)}">+</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}

                <button type="button" class="btn-link-orange" id="btnAddMoreDish">+ Thêm món khác</button>
              </div>

              <!-- Card 2: Bao lâu nữa bạn tới quán? -->
              <div class="form-card">
                <div class="form-section-title">Bao lâu nữa bạn tới quán?</div>
                <div class="form-section-sub">Quán sẽ căn giờ nấu để món vừa xong khi bạn tới.</div>

                <div class="arrival-options">
                  ${[
                    { mins: 5, icon: '🏃', label: '5 phút nữa em tới' },
                    { mins: 10, icon: '🚶', label: '10 phút nữa tới' },
                    { mins: 15, icon: '🕒', label: '15 phút nữa tới' }
                  ]
                    .map(
                      (opt) => `
                    <button type="button" class="arrival-btn ${state.arrivalMinutes === opt.mins ? 'active' : ''}" data-arrival="${opt.mins}">
                      <span>${opt.icon}</span>
                      <span>${opt.label}</span>
                    </button>
                  `
                    )
                    .join('')}
                </div>

                <div class="slider-meta-row">
                  <span>Tùy chỉnh: <strong id="sliderMinsText">${state.arrivalMinutes} phút</strong></span>
                  <span style="color:#6B7280;">Tới quán lúc <strong id="sliderClockText" style="color:#111827;">${arriveAt}</strong></span>
                </div>
                <input type="range" class="arrival-range" id="arrivalRangeInput" min="3" max="30" value="${state.arrivalMinutes}">
                <div class="slider-ticks"><span>3p</span><span>30p</span></div>
              </div>

              <!-- Card 3: Thanh toán & Ghi chú -->
              <div class="form-card">
                <div class="form-section-title" style="margin-bottom:10px;">Thanh toán (mặc định Trả tại quán cho gọn)</div>
                <div class="payment-options">
                  <button type="button" class="payment-btn ${state.paymentMethod === 'cash' ? 'active' : ''}" data-pay="cash">
                    <strong>✓ Trả tại quán (Khuyên dùng)</strong>
                    <span>Tiền mặt / QR khi nhận món</span>
                  </button>
                  <button type="button" class="payment-btn ${state.paymentMethod === 'momo' ? 'active' : ''}" data-pay="momo">
                    <strong>Ví MoMo QR</strong>
                    <span>Lưu biên lai điện tử</span>
                  </button>
                </div>

                <div class="loyalty-toggle-box">
                  ${
                    canUsePoints
                      ? `
                    <div>
                      <strong>⭐ Điểm sinh viên: ${state.currentUser.points} điểm</strong>
                      <div style="font-size:12px; color:#92400E;">Đổi 50 điểm để giảm ngay 5.000đ</div>
                    </div>
                    <label style="display:flex; align-items:center; gap:6px; font-weight:700; cursor:pointer;">
                      <input type="checkbox" id="chkUseLoyaltyPoints" ${state.usePoints ? 'checked' : ''}>
                      <span>Giảm 5.000đ</span>
                    </label>
                  `
                      : `
                    <div>
                      <strong>⭐ Tích điểm SV (+10 điểm/đơn)</strong>
                      <div style="font-size:12px; color:#92400E;">${state.currentUser ? `Bạn đang có ${state.currentUser.points || 0}/50 điểm để giảm 5.000đ.` : 'Đăng nhập nhanh 1 chạm để tích & đổi voucher giảm 5.000đ.'}</div>
                    </div>
                    ${!state.currentUser ? '<button type="button" class="btn-xs" id="btnPreorderQuickAuth">Đăng nhập nhanh</button>' : ''}
                  `
                  }
                </div>

                <div class="form-section-title" style="font-size:14px; margin-bottom:8px;">Ghi chú cho quán</div>
                <input type="text" class="note-input" id="preorderNoteInput" value="${escHtml(state.customerNote)}" placeholder="Vd: ít cay, không hành...">
                <div class="note-chips">
                  ${quickNotes
                    .map(
                      (n) => `
                    <button type="button" class="note-chip ${state.customerNote.includes(n) ? 'active' : ''}" data-note="${n}">${n}</button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </div>

            <!-- Right Sticky Order Summary -->
            <aside class="sidebar-card">
              <div class="sidebar-card-head">Tóm tắt đơn</div>
              <div class="summary-rows">
                <div class="summary-row">
                  <span>Tạm tính (${totalItems} món)</span>
                  <strong>${formatVND(rawPrice)}</strong>
                </div>
                ${
                  discount > 0
                    ? `<div class="summary-row" style="color:#059669;"><span>Ưu đãi 50 điểm SV</span><strong>−${formatVND(discount)}</strong></div>`
                    : ''
                }
                <div class="summary-row free">
                  <span>Phí đặt trước</span>
                  <strong>Miễn phí cho SV</strong>
                </div>
                <div class="summary-row">
                  <span>Tới quán</span>
                  <strong id="summaryArrivalLabel">${state.arrivalMinutes} phút (${arriveAt})</strong>
                </div>
              </div>
              <div class="summary-divider">
                <span>Tổng cộng</span>
                <span>${formatVND(totalPrice)}</span>
              </div>
              <button type="button" class="btn-gradient-primary" id="btnSubmitOrder">
                🚀 Chốt đơn • Đặt ngay
              </button>
            </aside>
          </div>
        `;

        bindPreorderEvents(restaurant, draw);
      };

      draw();
    } catch (err) {
      DOM.root.innerHTML = `<div class="empty-search-box">${escHtml(err.message)}</div>`;
    }
  }

  function bindPreorderEvents(restaurant, redraw) {
    document.getElementById('btnPreorderBack')?.addEventListener('click', () => {
      navigate(`/restaurants/${encodeURIComponent(restaurant.id)}`);
    });
    document.getElementById('btnAddMoreDish')?.addEventListener('click', () => {
      navigate(`/restaurants/${encodeURIComponent(restaurant.id)}`);
    });

    DOM.root.querySelectorAll('[data-pre-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-pre-dec');
        const idx = state.cart.findIndex((x) => x.dish.id === id);
        if (idx !== -1) {
          if (state.cart[idx].quantity > 1) {
            state.cart[idx].quantity--;
            redraw();
          } else if (state.cart.length > 1) {
            state.cart.splice(idx, 1);
            redraw();
          }
        }
      });
    });

    DOM.root.querySelectorAll('[data-pre-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-pre-inc');
        const item = state.cart.find((x) => x.dish.id === id);
        if (item && item.quantity < 10) {
          item.quantity++;
          redraw();
        }
      });
    });

    const syncArrivalUI = (mins) => {
      state.arrivalMinutes = mins;
      const clock = formatClockPlusMinutes(mins);
      const minsEl = document.getElementById('sliderMinsText');
      const clockEl = document.getElementById('sliderClockText');
      const sumEl = document.getElementById('summaryArrivalLabel');
      const rangeEl = document.getElementById('arrivalRangeInput');
      if (minsEl) minsEl.textContent = `${mins} phút`;
      if (clockEl) clockEl.textContent = clock;
      if (sumEl) sumEl.textContent = `${mins} phút (${clock})`;
      if (rangeEl) rangeEl.value = String(mins);

      DOM.root.querySelectorAll('[data-arrival]').forEach((b) => {
        b.classList.toggle('active', Number(b.getAttribute('data-arrival')) === mins);
      });
    };

    DOM.root.querySelectorAll('[data-arrival]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncArrivalUI(Number(btn.getAttribute('data-arrival')));
      });
    });

    document.getElementById('arrivalRangeInput')?.addEventListener('input', (e) => {
      syncArrivalUI(Number(e.target.value));
    });

    DOM.root.querySelectorAll('[data-pay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.paymentMethod = btn.getAttribute('data-pay');
        DOM.root.querySelectorAll('[data-pay]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-pay') === state.paymentMethod);
        });
      });
    });

    const noteInput = document.getElementById('preorderNoteInput');
    noteInput?.addEventListener('input', (e) => {
      state.customerNote = e.target.value;
    });

    DOM.root.querySelectorAll('[data-note]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const val = chip.getAttribute('data-note');
        const parts = state.customerNote
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const exists = parts.includes(val);
        const next = exists ? parts.filter((p) => p !== val) : [...parts, val];
        state.customerNote = next.join(', ');
        if (noteInput) noteInput.value = state.customerNote;
        chip.classList.toggle('active', !exists);
      });
    });

    document.getElementById('chkUseLoyaltyPoints')?.addEventListener('change', (e) => {
      state.usePoints = e.target.checked;
      redraw();
    });

    document.getElementById('btnPreorderQuickAuth')?.addEventListener('click', openAuthModal);

    document.getElementById('btnSubmitOrder')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const rawPrice = state.cart.reduce((s, x) => s + x.dish.price * x.quantity, 0);
      const canUsePoints = Boolean(state.currentUser && Number(state.currentUser.points || 0) >= 50);
      const discount = canUsePoints && state.usePoints ? Math.min(5000, rawPrice) : 0;
      const totalPrice = Math.max(0, rawPrice - discount);
      const payload = {
        restaurant_id: restaurant.id,
        dish_id: state.cart[0].dish.id,
        quantity: state.cart[0].quantity,
        items: state.cart.map((c) => ({ dish_id: c.dish.id, quantity: c.quantity })),
        arrival_minutes: state.arrivalMinutes,
        payment_method: state.paymentMethod,
        payment_status: 'unpaid',
        use_points: Boolean(discount > 0),
        building: state.building,
        user_id: state.currentUser ? state.currentUser.id : null,
        customer_note: state.customerNote
      };

      if (state.paymentMethod === 'momo') {
        openMomoQrModal(payload, restaurant, totalPrice);
        return;
      }

      await submitPreorderPayload(payload, btn);
    });
  }

  async function submitPreorderPayload(payload, btn = null) {
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Đang gửi đơn tới bếp...';
    }
    try {
      const res = await window.API.createOrder(payload);
      state.activeOrder = res.data;
      state.countdownSeconds = res.data.arrival_minutes * 60;
      state.usePoints = false;
      if (state.currentUser && typeof res.data.user_points === 'number') {
        state.currentUser.points = res.data.user_points;
        localStorage.setItem(AUTH_USER_STORAGE, JSON.stringify(state.currentUser));
      }
      localStorage.setItem(ACTIVE_ORDER_STORAGE, res.data.order_id);
      state.cart = [];
      navigate(`/orders/${encodeURIComponent(res.data.order_id)}`);
    } catch (err) {
      showToast(err.message);
      if (btn) {
        btn.disabled = false;
        btn.textContent = '🚀 Chốt đơn • Đặt ngay';
      }
    }
  }

  // =========================================================================
  // SCREEN 4: ORDER STATUS TRACKER (/orders/:orderId)
  // =========================================================================
  async function renderOrderTrackerScreen(orderId) {
    updateStepperUI(4);

    try {
      const res = await window.API.getOrder(orderId);
      state.activeOrder = res.data;
      localStorage.setItem(ACTIVE_ORDER_STORAGE, res.data.order_id);

      // Tính thời gian đếm ngược còn lại từ lúc tạo đơn (hoặc 0 nếu đã ready)
      if (res.data.status === 'ready' || res.data.status === 'completed' || res.data.status === 'cancelled') {
        state.countdownSeconds = 0;
      } else {
        const elapsed = Math.floor((Date.now() - new Date(res.data.created_at).getTime()) / 1000);
        const total = res.data.arrival_minutes * 60;
        state.countdownSeconds = Math.max(0, total - Math.max(0, elapsed));
      }

      drawTrackerUI();
      startTrackerInterval();
    } catch (err) {
      DOM.root.innerHTML = `
        <button type="button" class="btn-back" id="btnErrBackHome">← Quay lại</button>
        <div class="empty-search-box">${escHtml(err.message)}</div>
      `;
      document.getElementById('btnErrBackHome')?.addEventListener('click', () => navigate('/'));
    }
  }

  function drawTrackerUI() {
    const order = state.activeOrder;
    if (!order) return;
    updateStepperUI(4);

    const statusIdx = order.status === 'received' ? 1 : order.status === 'preparing' ? 2 : 3;
    const isReady = order.status === 'ready' || order.status === 'completed';
    const arrivalClock = formatClockPlusMinutes(Math.ceil(state.countdownSeconds / 60));

    const steps = [
      { idx: 1, title: '1. Đã nhận đơn', desc: 'Quán đã xác nhận & giữ chỗ' },
      { idx: 2, title: '2. Đang làm món', desc: 'Bếp căn giờ nấu khớp lúc bạn tới' },
      { idx: 3, title: '3. Đã sẵn sàng', desc: 'Món nóng hổi đang chờ bạn' }
    ];

    const gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=21.0046,105.8431&destination=${order.restaurant_lat || 21.0046},${order.restaurant_lng || 105.8431}&travelmode=walking`;

    DOM.root.innerHTML = `
      <button type="button" class="btn-back" id="btnTrackerBack">← Quay lại</button>

      <div class="two-col-layout">
        <div class="tracker-card">
          <div class="tracker-hero ${isReady ? 'is-ready' : ''}" id="trackerHeroBanner">
            <div class="tracker-hero-top">
              <div>
                <div class="tracker-kicker">
                  ${isReady ? '🎉 Món đã sẵn sàng!' : '✓ Cảm ơn bạn đã đặt trước!'}
                </div>
                <h1 class="tracker-headline">
                  ${isReady ? 'Đến quán nhận món thôi' : 'Đơn đã gửi tới quán'}
                </h1>
              </div>
              <div class="pickup-code-badge">
                <small>MÃ NHẬN MÓN</small>
                <strong>${escHtml(order.order_code)}</strong>
              </div>
            </div>

            <div class="countdown-block">
              <span>${isReady ? 'Đưa mã cho quán khi tới' : 'Món sẵn sàng sau'}</span>
              <div class="countdown-digits" id="trackerCountdownDigits">
                ${formatCountdown(state.countdownSeconds)}
              </div>
            </div>
          </div>

          <div class="tracker-steps-body">
            <div class="tracker-steps-grid">
              ${steps
                .map((st) => {
                  let cls = '';
                  let icon = String(st.idx);
                  if (st.idx < statusIdx) {
                    cls = 'done';
                    icon = '✓';
                  } else if (st.idx === statusIdx) {
                    cls = isReady ? 'done ready-active' : 'active';
                    if (isReady) icon = '✓';
                  }
                  return `
                  <div class="tracker-step ${cls}">
                    <div class="t-step-circle">${icon}</div>
                    <div>
                      <div class="t-step-title">${st.title}</div>
                      <div class="t-step-desc">${st.desc}</div>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>
          </div>
        </div>

        <aside class="tracker-sidebar-stack">
          <div class="sidebar-card" style="position:static;">
            <div class="form-card-res-row">
              <img src="${escHtml(order.restaurant_image)}" alt="${escHtml(order.restaurant_name)}" onerror="this.src='${FALLBACK_FOOD_SVG}'">
              <div>
                <div style="font-weight:700; font-size:15px;">${escHtml(order.restaurant_name)}</div>
                <div style="font-size:12.5px; color:#6B7280;">${escHtml(order.restaurant_address)}</div>
                <a href="${escHtml(gmapUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:12px; color:#EA580C; font-weight:600; text-decoration:none;">📍 Chỉ đường Google Maps →</a>
              </div>
            </div>

            <div style="border-bottom:1px solid #F1F5F9; padding-bottom:12px; margin-bottom:12px;">
              ${(order.items || [])
                .map(
                  (it) => `
                <div class="summary-row" style="margin-bottom:4px;">
                  <span>${it.quantity}× ${escHtml(it.dish_name)}</span>
                  <strong>${formatVND(it.price * it.quantity)}</strong>
                </div>
              `
                )
                .join('')}
            </div>

            <div class="summary-rows">
              <div class="summary-row">
                <span>Hẹn tới quán</span>
                <strong>${arrivalClock} (${order.arrival_minutes} phút)</strong>
              </div>
              <div class="summary-row">
                <span>Thanh toán</span>
                <strong>
                  ${order.payment_method === 'momo' ? 'Ví MoMo QR' : 'Trả tại quán'}
                  ${order.payment_status === 'paid' ? '<span class="pay-paid-pill">✓ Đã thanh toán</span>' : ''}
                </strong>
              </div>
              ${
                order.voucher_discount > 0
                  ? `<div class="summary-row" style="color:#059669;"><span>Điểm SV HUST</span><strong>−${formatVND(order.voucher_discount)}</strong></div>`
                  : ''
              }
              ${
                order.receipt_code
                  ? `
                <div class="momo-receipt-box">
                  <div><strong>🧾 Biên lai điện tử MoMo: ${escHtml(order.receipt_code)}</strong></div>
                  <div style="font-size:11.5px; margin-top:2px;">Xác nhận lúc: ${order.paid_at ? new Date(order.paid_at).toLocaleTimeString('vi-VN') : 'Vừa xong'}</div>
                </div>
              `
                  : ''
              }
              ${
                order.customer_note
                  ? `
                <div class="summary-row">
                  <span>Ghi chú</span>
                  <strong>${escHtml(order.customer_note)}</strong>
                </div>
              `
                  : ''
              }
            </div>

            <div class="summary-divider" style="margin-bottom:0;">
              <span>Tổng cộng</span>
              <span>${formatVND(order.total_price)}</span>
            </div>
          </div>

          <button type="button" class="btn-dark" id="btnTrackerHome">🏠 Về trang chủ</button>
          <button type="button" class="btn-outline" id="btnTrackerFastForward">⚡ Tua nhanh (demo)</button>
          <button type="button" class="btn-outline" id="btnOpenOrdersFromTracker">🧾 Xem tất cả đơn trong CSDL</button>
        </aside>
      </div>
    `;

    document.getElementById('btnTrackerBack')?.addEventListener('click', () => navigate('/'));
    document.getElementById('btnTrackerHome')?.addEventListener('click', () => navigate('/'));
    document.getElementById('btnTrackerFastForward')?.addEventListener('click', fastForwardOrderDemo);
    document.getElementById('btnOpenOrdersFromTracker')?.addEventListener('click', openOrdersModal);
  }

  function startTrackerInterval() {
    clearInterval(state.countdownTimer);
    if (!state.activeOrder || ['ready', 'completed', 'cancelled'].includes(state.activeOrder.status)) return;

    state.countdownTimer = setInterval(async () => {
      if (!state.activeOrder) {
        clearInterval(state.countdownTimer);
        return;
      }

      if (state.countdownSeconds > 0) {
        state.countdownSeconds--;
        const el = document.getElementById('trackerCountdownDigits');
        if (el) el.textContent = formatCountdown(state.countdownSeconds);

        // Tự động chuyển sang "Đang làm món" sau vài giây để mô phỏng bếp nhận đơn
        const elapsed = state.activeOrder.arrival_minutes * 60 - state.countdownSeconds;
        if (state.activeOrder.status === 'received' && elapsed >= 3) {
          try {
            const up = await window.API.updateOrderStatus(state.activeOrder.order_id, 'preparing');
            state.activeOrder = up.data;
            if (getCurrentRoutePath().startsWith('/orders/')) drawTrackerUI();
          } catch {
            // ignore
          }
        }
      }

      if (state.countdownSeconds <= 0 && state.activeOrder.status !== 'ready') {
        clearInterval(state.countdownTimer);
        try {
          const up = await window.API.updateOrderStatus(state.activeOrder.order_id, 'ready');
          state.activeOrder = up.data;
          if (getCurrentRoutePath().startsWith('/orders/')) drawTrackerUI();
        } catch {
          // ignore
        }
      }
    }, 1000);
  }

  async function fastForwardOrderDemo() {
    if (!state.activeOrder) return;
    const cur = state.activeOrder.status;

    if (cur === 'received') {
      const up = await window.API.updateOrderStatus(state.activeOrder.order_id, 'preparing');
      state.activeOrder = up.data;
      state.countdownSeconds = Math.min(state.countdownSeconds, 5);
      drawTrackerUI();
      startTrackerInterval();
    } else if (cur === 'preparing') {
      const up = await window.API.updateOrderStatus(state.activeOrder.order_id, 'ready');
      state.activeOrder = up.data;
      state.countdownSeconds = 0;
      clearInterval(state.countdownTimer);
      drawTrackerUI();
      showToast('Món đã sẵn sàng! Mời bạn nhận món.');
    } else {
      showToast('Đơn đã hoàn tất — chúc bạn ăn ngon!');
    }
  }

  // =========================================================================
  // MODAL A-POP01: ONE-TAP ROULETTE ("CỨU ĐÓI!")
  // =========================================================================
  async function openRouletteModal() {
    DOM.modalRoulette.classList.remove('hidden');
    DOM.rouletteSpinState.classList.remove('hidden');
    DOM.rouletteResultState.classList.add('hidden');
    DOM.rouletteSpinBar.style.width = '10%';

    const poolNames = state.allRestaurants.length
      ? state.allRestaurants.map((r) => r.name)
      : ['Burger Bách Khoa', 'Bánh mì Hội An', 'Cơm rang cô Liên', 'Bún chả Tạ Quang Bửu'];

    let tick = 0;
    const spinTimer = setInterval(() => {
      tick++;
      DOM.rouletteSpinName.textContent = poolNames[tick % poolNames.length];
      DOM.rouletteSpinBar.style.width = `${Math.min(95, tick * 10)}%`;
    }, 100);

    try {
      const res = await window.API.getHungerRescue(state.lastRouletteRestaurantId, state.category, {
        building: state.building,
        maxPrice: state.maxPrice
      });
      const data = res.data;
      state.rouletteCurrentData = data;
      state.lastRouletteRestaurantId = data.restaurant.id;

      setTimeout(() => {
        clearInterval(spinTimer);
        DOM.rouletteSpinBar.style.width = '100%';
        DOM.rouletteSpinState.classList.add('hidden');
        DOM.rouletteResultState.classList.remove('hidden');

        const r = data.restaurant;
        const d = data.best_seller;
        document.getElementById('rouletteTitle').textContent = r.name;
        const img = document.getElementById('rouletteResImg');
        img.src = r.image_url;
        img.onerror = () => {
          img.src = FALLBACK_FOOD_SVG;
        };
        document.getElementById('rouletteEtaPill').textContent = `● Đang vắng • Chờ ~${r.eta_minutes}p`;
        document.getElementById('rouletteEtaPill').className = 'status-overlay-pill ok';
        document.getElementById('rouletteDishName').textContent = d ? d.dish_name : 'Combo trưa';
        document.getElementById('rouletteDishPrep').textContent = `Ra món ~${d ? d.prep_minutes : 3} phút • Cách ${r.distance_meters}m (${r.walk_minutes}p đi bộ)`;
        document.getElementById('rouletteDishPrice').textContent = d ? formatVND(d.price) : '35.000đ';
        const portionEl = document.getElementById('roulettePortionNote');
        if (portionEl) portionEl.textContent = `🍱 ${r.portion_note || 'Suất đầy đặn chuẩn sinh viên HUST'}`;
        const proofEl = document.getElementById('rouletteProofLine');
        if (proofEl) proofEl.textContent = `🕒 Cập nhật ${r.eta_updated_minutes_ago ?? 1}p trước • ${r.active_orders_count || 0} đơn đang chờ tại quán`;
        document.getElementById('rouletteTrustBadges').innerHTML = renderTrustBadges(r.trust_badges_vi);
      }, 800);
    } catch (err) {
      clearInterval(spinTimer);
      DOM.modalRoulette.classList.add('hidden');
      showToast(err.message);
    }
  }

  // =========================================================================
  // MODAL B-POP01: CẢNH BÁO ĐỎ QUÁ TẢI
  // =========================================================================
  function openOverloadModal(restaurant, alt) {
    document.getElementById('overloadDesc').innerHTML = `${escHtml(restaurant.name)} đang chờ <strong class="text-red">~${restaurant.eta_minutes} phút</strong>. Nguy cơ muộn học!`;

    const altCard = document.getElementById('overloadAltCard');
    const btnAvoid = document.getElementById('btnAvoidOverload');

    if (alt) {
      altCard.classList.remove('hidden');
      btnAvoid.classList.remove('hidden');
      const altImg = document.getElementById('overloadAltImg');
      altImg.src = alt.image_url;
      altImg.onerror = () => {
        altImg.src = FALLBACK_FOOD_SVG;
      };
      document.getElementById('overloadAltName').textContent = alt.name;
      document.getElementById('overloadAltMeta').textContent = `Chờ ~${alt.eta_minutes}p • ${alt.distance_meters}m`;

      btnAvoid.onclick = () => {
        DOM.modalOverload.classList.add('hidden');
        showToast('Đã chuyển sang quán đang vắng');
        navigate(`/restaurants/${encodeURIComponent(alt.id)}`);
      };
    } else {
      altCard.classList.add('hidden');
      btnAvoid.classList.add('hidden');
    }

    document.getElementById('btnKeepWaiting').onclick = () => {
      state.overloadBypassedId = restaurant.id;
      DOM.modalOverload.classList.add('hidden');
    };

    document.getElementById('btnCloseOverload').onclick = () => {
      state.overloadBypassedId = restaurant.id;
      DOM.modalOverload.classList.add('hidden');
    };

    DOM.modalOverload.classList.remove('hidden');
  }

  // =========================================================================
  // MODAL BẢN ĐỒ HUST (CHỈ HIỂN THỊ CHO NGƯỜI DÙNG)
  // =========================================================================
  async function openMapModal() {
    DOM.modalMap.classList.remove('hidden');
    await refreshMapModalData();
  }

  async function refreshMapModalData() {
    try {
      const [cfgRes, listRes] = await Promise.all([
        window.API.getMapsConfig(),
        window.API.getRestaurants({ category: 'all', building: state.building })
      ]);
      const cfg = cfgRes.data;
      const restaurants = listRes.data || [];
      state.allRestaurants = restaurants;
      state.totalRestaurants = restaurants.length;

      renderFilteredMapContent(cfg.center, restaurants);
    } catch (err) {
      showToast(err.message);
    }
  }

  function renderFilteredMapContent(center, allRestaurants) {
    const filtered = allRestaurants.filter((r) => {
      const over = r.is_overloaded || r.eta_minutes > 15;
      if (state.mapFilter === 'available') return !over;
      if (state.mapFilter === 'overloaded') return over;
      return true;
    });

    const statusEl = document.getElementById('mapSyncStatus');
    if (statusEl) {
      statusEl.innerHTML = `📍 Đang hiển thị <strong>${filtered.length} quán</strong> quanh Thư viện Tạ Quang Bửu — chọn quán để xem món hoặc mở Google Maps`;
    }

    const listEl = document.getElementById('mapSidebarList');
    if (listEl) {
      listEl.innerHTML = filtered
        .map((r) => {
          const over = r.is_overloaded || r.eta_minutes > 15;
          return `
          <div class="map-list-item" data-map-res="${escHtml(r.id)}">
            <div class="map-list-top">
              <strong>${escHtml(r.name)}</strong>
              <span class="map-eta-tag ${over ? 'hot' : 'ok'}">${over ? `Quá tải ~${r.eta_minutes}p` : `Vắng ~${r.eta_minutes}p`}</span>
            </div>
            <div style="font-size:12px; color:#6B7280;">${escHtml(r.address)} • ${r.distance_meters}m (${r.walk_minutes}p đi bộ)</div>
            <div class="map-list-actions">
              <a href="${escHtml(r.google_maps_url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">🧭 Chỉ đường Google Maps</a>
              <span style="color:#111827; font-weight:600;">• Xem món →</span>
            </div>
          </div>
        `;
        })
        .join('');

      listEl.querySelectorAll('[data-map-res]').forEach((el) => {
        el.addEventListener('click', () => {
          const id = el.getAttribute('data-map-res');
          DOM.modalMap.classList.add('hidden');
          navigate(`/restaurants/${encodeURIComponent(id)}`);
        });
      });
    }

    renderLeafletMap(center, filtered);
  }

  function renderLeafletMap(center, restaurants) {
    const canvas = document.getElementById('hustMapCanvas');
    if (!canvas) return;
    if (typeof window.L === 'undefined') {
      canvas.innerHTML = `
        <iframe
          width="100%"
          height="100%"
          style="border:0"
          loading="lazy"
          src="https://maps.google.com/maps?q=${center.lat},${center.lng}&z=16&output=embed"
        ></iframe>`;
      return;
    }

    if (!state.mapInstance) {
      state.mapInstance = window.L.map('hustMapCanvas').setView([center.lat, center.lng], 16);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
      }).addTo(state.mapInstance);
      state.mapMarkersLayer = window.L.layerGroup().addTo(state.mapInstance);
    }

    setTimeout(() => state.mapInstance.invalidateSize(), 120);
    state.mapMarkersLayer.clearLayers();

    // Marker trung tâm ĐHBK Hà Nội
    window.L.circleMarker([center.lat, center.lng], {
      radius: 9,
      fillColor: '#2563EB',
      color: '#FFFFFF',
      weight: 3,
      fillOpacity: 1
    })
      .bindPopup(`<strong>🎓 ${escHtml(center.name)}</strong>`)
      .addTo(state.mapMarkersLayer);

    restaurants.forEach((r) => {
      const over = r.is_overloaded || r.eta_minutes > 15;
      const marker = window.L.circleMarker([r.lat, r.lng], {
        radius: 8,
        fillColor: over ? '#DC2626' : '#10B981',
        color: '#FFFFFF',
        weight: 2,
        fillOpacity: 0.95
      });
      marker.bindPopup(`
        <div style="font-family:Inter,sans-serif; min-width:170px;">
          <strong>${escHtml(r.name)}</strong><br>
          <span style="font-size:12px; color:#4B5563;">${escHtml(r.address)}</span><br>
          <span style="font-size:12px; font-weight:700; color:${over ? '#DC2626' : '#059669'};">
            ${over ? `🔴 Quá tải ~${r.eta_minutes}p` : `🟢 Đang vắng ~${r.eta_minutes}p`}
          </span><br>
          <div style="margin-top:6px; display:flex; gap:8px;">
            <a href="${escHtml(r.google_maps_url)}" target="_blank" rel="noopener" style="font-size:12px; color:#EA580C; font-weight:700;">Google Maps</a>
          </div>
        </div>
      `);
      marker.addTo(state.mapMarkersLayer);
    });
  }

  // =========================================================================
  // GLOBAL EVENT BINDINGS & INIT
  // =========================================================================
  function bindGlobalEvents() {
    DOM.navHomeLogo?.addEventListener('click', (e) => {
      e.preventDefault();
      navigate('/');
    });

    document.querySelectorAll('.step-pill, .m-step').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = Number(btn.getAttribute('data-step'));
        if (s === 1) navigate('/');
        else if (s === 2 && state.currentDetail) {
          navigate(`/restaurants/${encodeURIComponent(state.currentDetail.restaurant.id)}`);
        } else if (s === 3 && state.cartRestaurantId) {
          navigate(`/preorder/${encodeURIComponent(state.cartRestaurantId)}`);
        } else if (s === 4 && state.activeOrder) {
          navigate(`/orders/${encodeURIComponent(state.activeOrder.order_id)}`);
        } else {
          showToast('Hãy hoàn thành bước trước để tiếp tục nhé!');
        }
      });
    });

    DOM.navActiveOrderBtn?.addEventListener('click', () => {
      if (state.activeOrder) {
        navigate(`/orders/${encodeURIComponent(state.activeOrder.order_id)}`);
      }
    });

    DOM.btnToggleMapDrawer?.addEventListener('click', openMapModal);

    // Roulette modal events
    document.getElementById('btnCloseRoulette')?.addEventListener('click', () => {
      DOM.modalRoulette.classList.add('hidden');
    });
    document.getElementById('btnRouletteReroll')?.addEventListener('click', openRouletteModal);
    document.getElementById('btnRouletteSeeMenu')?.addEventListener('click', () => {
      DOM.modalRoulette.classList.add('hidden');
      if (state.rouletteCurrentData) {
        navigate(`/restaurants/${encodeURIComponent(state.rouletteCurrentData.restaurant.id)}`);
      }
    });
    document.getElementById('btnRouletteConfirm')?.addEventListener('click', () => {
      DOM.modalRoulette.classList.add('hidden');
      if (!state.rouletteCurrentData) return;
      const r = state.rouletteCurrentData.restaurant;
      const d = state.rouletteCurrentData.best_seller;
      state.cartRestaurantId = r.id;
      state.cart = d ? [{ dish: d, quantity: 1 }] : [];
      navigate(`/preorder/${encodeURIComponent(r.id)}`);
    });

    // Map modal events
    document.getElementById('btnCloseMapModal')?.addEventListener('click', () => {
      DOM.modalMap.classList.add('hidden');
    });

    document.querySelectorAll('[data-map-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mapFilter = btn.getAttribute('data-map-filter');
        document.querySelectorAll('[data-map-filter]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-map-filter') === state.mapFilter);
        });
        renderFilteredMapContent(
          window.HUST_FALLBACK_CENTER || { lat: 21.0046, lng: 105.8431, name: 'Thư viện Tạ Quang Bửu - ĐHBK Hà Nội' },
          state.allRestaurants
        );
      });
    });

    // MoMo QR modal events
    document.getElementById('btnCloseMomoQr')?.addEventListener('click', closeMomoQrModal);
    document.getElementById('btnConfirmMomoPaid')?.addEventListener('click', async (e) => {
      if (!state.pendingMomoPayload) return;
      const payload = { ...state.pendingMomoPayload, payment_method: 'momo', payment_status: 'paid' };
      closeMomoQrModal();
      await submitPreorderPayload(payload, e.currentTarget);
      showToast('✓ Thanh toán MoMo thành công! Đã gửi đơn tới quán.');
    });
    document.getElementById('btnSwitchCashFromQr')?.addEventListener('click', async () => {
      if (!state.pendingMomoPayload) return;
      const payload = { ...state.pendingMomoPayload, payment_method: 'cash', payment_status: 'unpaid' };
      closeMomoQrModal();
      await submitPreorderPayload(payload);
    });

    // Auth modal events
    DOM.navAuthBtn?.addEventListener('click', openAuthModal);
    document.getElementById('btnCloseAuthModal')?.addEventListener('click', () => {
      DOM.modalAuth.classList.add('hidden');
    });

    document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        switchAuthTab(tab.getAttribute('data-auth-tab'));
      });
    });

    document.querySelectorAll('[data-toggle-pass]').forEach((eyeBtn) => {
      eyeBtn.addEventListener('click', () => {
        const input = document.getElementById(eyeBtn.getAttribute('data-toggle-pass'));
        if (input) input.type = input.type === 'password' ? 'text' : 'password';
      });
    });

    document.getElementById('btnFillDemoAccount')?.addEventListener('click', () => {
      document.getElementById('loginIdentifier').value = 'sv.hust@sis.hust.edu.vn';
      document.getElementById('loginPassword').value = '123456';
    });

    document.getElementById('btnSsoHustLogin')?.addEventListener('click', handleSsoHustLogin);
    document.getElementById('quickAuthForm')?.addEventListener('submit', handleQuickAuthSubmit);

    DOM.btnToggleOrdersModal?.addEventListener('click', openOrdersModal);
    document.getElementById('btnCloseOrdersModal')?.addEventListener('click', () => {
      DOM.modalOrders?.classList.add('hidden');
    });
    document.querySelectorAll('[data-orders-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ordersFilter = btn.getAttribute('data-orders-filter') || 'all';
        document.querySelectorAll('[data-orders-filter]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-orders-filter') === state.ordersFilter);
        });
        renderOrdersModalList();
      });
    });

    document.getElementById('loginForm')?.addEventListener('submit', handleLoginSubmit);
    document.getElementById('registerForm')?.addEventListener('submit', handleRegisterSubmit);
    document.getElementById('btnLogout')?.addEventListener('click', handleLogout);

    // Browser back/forward
    window.addEventListener('popstate', () => handleRoute(getCurrentRoutePath()));
    window.addEventListener('hashchange', () => handleRoute(getCurrentRoutePath()));
  }

  // =========================================================================
  // MOMO QR CODE MODAL & SVG GENERATOR
  // =========================================================================
  function buildMomoQrSvg(seedText) {
    const size = 25;
    const cell = 7;
    const pad = 14;
    const dim = size * cell + pad * 2;
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

    const isCenterLogo = (r, c) => r >= 9 && r <= 15 && c >= 9 && c <= 15;

    let rects = '';
    const drawFinder = (r0, c0) => {
      const x = pad + c0 * cell;
      const y = pad + r0 * cell;
      return `
        <rect x="${x}" y="${y}" width="${7 * cell}" height="${7 * cell}" rx="6" fill="#111827"/>
        <rect x="${x + cell}" y="${y + cell}" width="${5 * cell}" height="${5 * cell}" rx="4" fill="#FFFFFF"/>
        <rect x="${x + 2 * cell}" y="${y + 2 * cell}" width="${3 * cell}" height="${3 * cell}" rx="2" fill="#A50064"/>
      `;
    };
    rects += drawFinder(0, 0) + drawFinder(0, size - 7) + drawFinder(size - 7, 0);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinder(r, c) || isCenterLogo(r, c)) continue;
        hash ^= (r * 31 + c * 17);
        hash = Math.imul(hash, 16777619);
        if ((hash >>> 0) % 100 < 52) {
          rects += `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell - 0.5}" height="${cell - 0.5}" rx="1.2" fill="#111827"/>`;
        }
      }
    }

    const cx = dim / 2;
    return `
      <svg viewBox="0 0 ${dim} ${dim}" width="210" height="210" xmlns="http://www.w3.org/2000/svg">
        <rect width="${dim}" height="${dim}" rx="12" fill="#FFFFFF"/>
        ${rects}
        <rect x="${cx - 21}" y="${cx - 21}" width="42" height="42" rx="10" fill="#FFFFFF"/>
        <rect x="${cx - 18}" y="${cx - 18}" width="36" height="36" rx="8" fill="#A50064"/>
        <text x="${cx}" y="${cx + 4}" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="900" fill="#FFFFFF">momo</text>
      </svg>
    `;
  }

  function openMomoQrModal(payload, restaurant, totalPrice) {
    state.pendingMomoPayload = payload;
    const memoCode = `HUST${Math.floor(1000 + Math.random() * 8999)}`;
    document.getElementById('momoResName').textContent = restaurant.name;
    document.getElementById('momoAmountText').textContent = formatVND(totalPrice);
    document.getElementById('momoTransferMemo').textContent = memoCode;
    document.getElementById('momoQrSvgWrap').innerHTML = buildMomoQrSvg(`${restaurant.id}-${totalPrice}-${memoCode}`);

    let qrSecs = 300;
    const cdEl = document.getElementById('momoQrCountdown');
    if (cdEl) cdEl.textContent = formatCountdown(qrSecs);
    clearInterval(state.momoQrTimer);
    state.momoQrTimer = setInterval(() => {
      qrSecs--;
      if (cdEl) cdEl.textContent = formatCountdown(Math.max(0, qrSecs));
      if (qrSecs <= 0) clearInterval(state.momoQrTimer);
    }, 1000);

    DOM.modalMomoQr.classList.remove('hidden');
  }

  function closeMomoQrModal() {
    clearInterval(state.momoQrTimer);
    DOM.modalMomoQr.classList.add('hidden');
    state.pendingMomoPayload = null;
  }

  // =========================================================================
  // AUTH MODAL (ĐĂNG NHẬP / ĐĂNG KÝ / TÀI KHOẢN SINH VIÊN)
  // =========================================================================
  function updateAuthNavbarUI() {
    if (!DOM.navAuthBtn || !DOM.navAuthLabel) return;
    if (state.currentUser) {
      DOM.navAuthBtn.classList.add('logged-in');
      const shortName = state.currentUser.full_name.split(' ').slice(-2).join(' ');
      DOM.navAuthLabel.textContent = shortName;
    } else {
      DOM.navAuthBtn.classList.remove('logged-in');
      DOM.navAuthLabel.textContent = 'Đăng nhập';
    }
  }

  function switchAuthTab(tabName) {
    const errBox = document.getElementById('authErrorBox');
    errBox?.classList.add('hidden');
    document.querySelectorAll('[data-auth-tab]').forEach((t) => {
      t.classList.toggle('active', t.getAttribute('data-auth-tab') === tabName);
    });
    document.getElementById('loginForm')?.classList.toggle('hidden', tabName !== 'login');
    document.getElementById('registerForm')?.classList.toggle('hidden', tabName !== 'register');
  }

  async function openAuthModal() {
    const formsView = document.getElementById('authFormsView');
    const profileView = document.getElementById('authProfileView');

    if (state.currentUser) {
      if (IS_HTTP && window.API.getMe) {
        try {
          const me = await window.API.getMe(state.currentUser.id);
          if (me?.data?.user) {
            state.currentUser = me.data.user;
            localStorage.setItem(AUTH_USER_STORAGE, JSON.stringify(state.currentUser));
          }
        } catch {
          // ignore offline
        }
      }
      formsView?.classList.add('hidden');
      profileView?.classList.remove('hidden');
      document.getElementById('profileAvatarInitial').textContent = state.currentUser.full_name.charAt(0).toUpperCase();
      document.getElementById('profileFullName').textContent = state.currentUser.full_name;
      document.getElementById('profileMeta').textContent = `MSSV: ${state.currentUser.student_id} • ${state.currentUser.email}`;
      const pts = Number(state.currentUser.points || 0);
      const ptsEl = document.getElementById('profilePointsBadge');
      if (ptsEl) {
        ptsEl.textContent = pts >= 50
          ? `⭐ ${pts} điểm SV (đủ giảm 5.000đ mỗi đơn)`
          : `⭐ ${pts}/50 điểm SV (tích thêm ${50 - pts} điểm để giảm 5.000đ)`;
      }
      await renderUserOrdersHistory();
    } else {
      profileView?.classList.add('hidden');
      formsView?.classList.remove('hidden');
      switchAuthTab('login');
    }
    DOM.modalAuth.classList.remove('hidden');
  }

  async function renderUserOrdersHistory() {
    const listEl = document.getElementById('profileOrdersList');
    if (!listEl || !state.currentUser) return;
    listEl.innerHTML = '<div style="font-size:12.5px; color:#6B7280;">Đang tải lịch sử đơn...</div>';
    try {
      const res = await window.API.getOrdersByUser(state.currentUser.id);
      const orders = res.data || [];
      if (orders.length === 0) {
        listEl.innerHTML = '<div style="font-size:12.5px; color:#6B7280;">Bạn chưa có đơn đặt trước nào.</div>';
        return;
      }
      listEl.innerHTML = orders
        .map(
          (o) => `
        <div class="profile-order-item" data-hist-order="${escHtml(o.order_id)}">
          <div>
            <strong style="font-size:13.5px;">${escHtml(o.order_code)} • ${escHtml(o.restaurant_name)}</strong>
            <div style="font-size:12px; color:#6B7280;">${formatVND(o.total_price)} • ${o.status === 'ready' ? 'Đã sẵn sàng' : o.status === 'preparing' ? 'Đang làm món' : 'Đã nhận đơn'}</div>
          </div>
          <span style="font-size:12px; font-weight:700; color:#EA580C;">Xem →</span>
        </div>
      `
        )
        .join('');
      listEl.querySelectorAll('[data-hist-order]').forEach((el) => {
        el.addEventListener('click', () => {
          DOM.modalAuth.classList.add('hidden');
          navigate(`/orders/${encodeURIComponent(el.getAttribute('data-hist-order'))}`);
        });
      });
    } catch {
      listEl.innerHTML = '<div style="font-size:12.5px; color:#6B7280;">Không tải được lịch sử đơn.</div>';
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    const errBox = document.getElementById('authErrorBox');
    errBox?.classList.add('hidden');
    const identifier = document.getElementById('loginIdentifier').value.trim();
    const password = document.getElementById('loginPassword').value;

    try {
      const res = await window.API.login({ identifier, password });
      state.currentUser = res.data.user;
      localStorage.setItem(AUTH_USER_STORAGE, JSON.stringify(state.currentUser));
      updateAuthNavbarUI();
      DOM.modalAuth.classList.add('hidden');
      showToast(`Chào mừng ${state.currentUser.full_name} quay lại!`);
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    }
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    const errBox = document.getElementById('authErrorBox');
    errBox?.classList.add('hidden');

    const fullName = document.getElementById('regFullName').value.trim();
    const studentId = document.getElementById('regStudentId').value.trim();
    const phone = document.getElementById('regPhone').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirm = document.getElementById('regConfirmPassword').value;

    if (password !== confirm) {
      if (errBox) {
        errBox.textContent = 'Mật khẩu nhập lại chưa khớp';
        errBox.classList.remove('hidden');
      }
      return;
    }

    try {
      const res = await window.API.register({
        full_name: fullName,
        student_id: studentId,
        phone,
        email,
        password
      });
      state.currentUser = res.data.user;
      localStorage.setItem(AUTH_USER_STORAGE, JSON.stringify(state.currentUser));
      updateAuthNavbarUI();
      DOM.modalAuth.classList.add('hidden');
      showToast(`Đăng ký thành công! Xin chào ${state.currentUser.full_name}`);
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    }
  }

  function handleLogout() {
    state.currentUser = null;
    state.usePoints = false;
    localStorage.removeItem(AUTH_USER_STORAGE);
    updateAuthNavbarUI();
    DOM.modalAuth.classList.add('hidden');
    showToast('Đã đăng xuất tài khoản');
  }

  async function handleSsoHustLogin() {
    const errBox = document.getElementById('authErrorBox');
    errBox?.classList.add('hidden');
    try {
      const res = await window.API.ssoHustLogin();
      state.currentUser = res.data.user;
      localStorage.setItem(AUTH_USER_STORAGE, JSON.stringify(state.currentUser));
      updateAuthNavbarUI();
      DOM.modalAuth.classList.add('hidden');
      showToast(`✓ Đăng nhập Microsoft HUST (${state.currentUser.full_name}) thành công!`);
      if (getCurrentRoutePath().startsWith('/preorder/')) handleRoute(getCurrentRoutePath());
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    }
  }

  async function handleQuickAuthSubmit(e) {
    e.preventDefault();
    const errBox = document.getElementById('authErrorBox');
    errBox?.classList.add('hidden');
    const identifier = document.getElementById('quickAuthIdentifier')?.value.trim() || '';
    try {
      const res = await window.API.quickLogin({ identifier });
      state.currentUser = res.data.user;
      localStorage.setItem(AUTH_USER_STORAGE, JSON.stringify(state.currentUser));
      updateAuthNavbarUI();
      DOM.modalAuth.classList.add('hidden');
      showToast(`✓ Xin chào ${state.currentUser.full_name} (+${state.currentUser.points || 50} điểm SV)`);
      if (getCurrentRoutePath().startsWith('/preorder/')) handleRoute(getCurrentRoutePath());
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    }
  }

  async function openOrdersModal() {
    DOM.modalOrders?.classList.remove('hidden');
    await renderOrdersModalList();
  }

  async function renderOrdersModalList() {
    const listEl = document.getElementById('ordersModalList');
    if (!listEl) return;
    listEl.innerHTML = '<div style="font-size:13px; color:#6B7280; padding:12px;">Đang tải đơn hàng thật từ CSDL...</div>';
    try {
      const res = await window.API.getOrders({ limit: 50 });
      let orders = res.data || [];
      if (state.ordersFilter === 'active') {
        orders = orders.filter((o) => o.status === 'received' || o.status === 'preparing');
      } else if (state.ordersFilter === 'ready') {
        orders = orders.filter((o) => o.status === 'ready' || o.status === 'completed');
      }

      if (orders.length === 0) {
        listEl.innerHTML = '<div class="empty-search-box">Chưa có đơn hàng nào trong nhóm này.</div>';
        return;
      }

      const statusTextMap = {
        received: '🕒 Đã nhận đơn',
        preparing: '🍳 Bếp đang làm',
        ready: '🎉 Đã sẵn sàng',
        completed: '✓ Đã hoàn tất',
        cancelled: '✕ Đã hủy'
      };

      listEl.innerHTML = orders
        .map(
          (o) => `
        <div class="real-order-card">
          <div>
            <div style="font-weight:700; font-size:14px;">
              ${escHtml(o.order_code)} • ${escHtml(o.restaurant_name)}
              <span class="rev-badge" style="margin-left:6px;">${statusTextMap[o.status] || o.status}</span>
            </div>
            <div style="font-size:12.5px; color:#4B5563; margin-top:2px;">
              ${(o.items || []).map((i) => `${i.quantity}× ${escHtml(i.dish_name)}`).join(', ')} • <strong>${formatVND(o.total_price)}</strong>
            </div>
            <div style="font-size:11.5px; color:#6B7280; margin-top:2px;">
              ${o.payment_method === 'momo' ? 'MoMo' : 'Tiền mặt'} ${o.receipt_code ? `(${escHtml(o.receipt_code)})` : ''} • Hẹn ${o.arrival_minutes}p • ${new Date(o.created_at).toLocaleTimeString('vi-VN')}
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${
              o.status === 'received'
                ? `<button type="button" class="btn-xs" data-adv-order="${escHtml(o.order_id)}" data-next-st="preparing">🍳 Bếp làm</button>`
                : ''
            }
            ${
              o.status === 'preparing'
                ? `<button type="button" class="btn-xs" data-adv-order="${escHtml(o.order_id)}" data-next-st="ready">🎉 Xong món</button>`
                : ''
            }
            ${
              o.status === 'ready'
                ? `<button type="button" class="btn-xs" data-adv-order="${escHtml(o.order_id)}" data-next-st="completed">✓ Đã nhận</button>`
                : ''
            }
            <button type="button" class="btn-xs" data-view-real-order="${escHtml(o.order_id)}">Theo dõi →</button>
          </div>
        </div>
      `
        )
        .join('');

      listEl.querySelectorAll('[data-adv-order]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const oid = btn.getAttribute('data-adv-order');
          const next = btn.getAttribute('data-next-st');
          try {
            await window.API.updateOrderStatus(oid, next);
            showToast(`✓ Đã cập nhật đơn ${oid} → ${next}`);
            await renderOrdersModalList();
            if (getCurrentRoutePath() === '/') updateHomeRestaurantSection();
          } catch (err) {
            showToast(err.message);
          }
        });
      });

      listEl.querySelectorAll('[data-view-real-order]').forEach((btn) => {
        btn.addEventListener('click', () => {
          DOM.modalOrders?.classList.add('hidden');
          navigate(`/orders/${encodeURIComponent(btn.getAttribute('data-view-real-order'))}`);
        });
      });
    } catch (err) {
      listEl.innerHTML = `<div class="empty-search-box">${escHtml(err.message)}</div>`;
    }
  }

  async function init() {
    try {
      const savedUser = localStorage.getItem(AUTH_USER_STORAGE);
      if (savedUser) state.currentUser = JSON.parse(savedUser);
    } catch {
      localStorage.removeItem(AUTH_USER_STORAGE);
    }
    updateAuthNavbarUI();
    bindGlobalEvents();

    // Khôi phục đơn đang theo dõi nếu có trong localStorage
    const savedOrderId = localStorage.getItem(ACTIVE_ORDER_STORAGE);
    if (savedOrderId) {
      try {
        const res = await window.API.getOrder(savedOrderId);
        state.activeOrder = res.data;
      } catch {
        localStorage.removeItem(ACTIVE_ORDER_STORAGE);
      }
    }

    await handleRoute(getCurrentRoutePath());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
