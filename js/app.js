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
    { id: 'library_tqb', key: 'building_library_tqb' },
    { id: 'd3_d5', key: 'building_d3_d5' },
    { id: 'parabol', key: 'building_parabol' },
    { id: 'ktx_b10', key: 'building_ktx_b10' }
  ];

  const t = (key, params) => (window.I18N ? window.I18N.t(key, params) : key);
  const trBadge = (code, fallback) => (window.I18N ? window.I18N.badgeLabel(code, fallback) : fallback);
  const trPortion = (note, cat) => (window.I18N ? window.I18N.translatePortionNote(note, cat) : note);
  const trSource = (src) => (window.I18N ? window.I18N.translateDataSource(src) : src);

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
        return `<span class="trust-pill ${escHtml(b.code)}">${icon} ${escHtml(trBadge(b.code, b.label))}</span>`;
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
      DOM.navActiveOrderText.textContent = `${t('nav_order_prefix')} ${state.activeOrder.order_code}`;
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
          <div class="hero-eyebrow">${escHtml(t('hero_eyebrow'))}</div>
          <h1 class="hero-title">${t('hero_title_html')}</h1>
          <p class="hero-desc">${escHtml(t('hero_desc'))}</p>

          <div class="search-wrap">
            <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="text"
              class="search-input"
              id="homeSearchInput"
              value="${escHtml(state.searchQuery)}"
              placeholder="${escHtml(t('search_placeholder'))}"
              autocomplete="off"
            >
            <button type="button" class="search-clear ${state.searchQuery ? '' : 'hidden'}" id="btnClearSearch" aria-label="Clear">✕</button>
          </div>

          <div class="hero-stats">
            <span><strong>${state.totalRestaurants}</strong> ${escHtml(t('stat_places'))}</span>
            <span><strong>&lt;5p</strong> ${escHtml(t('stat_prep'))}</span>
            <span><strong>45p</strong> ${escHtml(t('stat_break'))}</span>
          </div>
        </div>

        <div class="roulette-hero-card">
          <div>
            <div class="roulette-card-top">
              <span class="roulette-pill">${escHtml(t('roulette_badge'))}</span>
              <div class="roulette-dice-box" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="12" height="12" x="2" y="10" rx="2" ry="2"/>
                  <path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/>
                  <path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>
                </svg>
              </div>
            </div>
            <h2 class="roulette-hero-title">${escHtml(t('roulette_hero_title'))}</h2>
            <p class="roulette-hero-desc">${escHtml(t('roulette_hero_desc'))}</p>
          </div>
          <button type="button" class="btn-roulette-hero" id="btnHeroRoulette">
            ${escHtml(t('roulette_hero_btn'))}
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
            <h3 style="font-size:15.5px; font-weight:700;">${escHtml(t('map_banner_title', { count: state.totalRestaurants }))}</h3>
            <p style="font-size:13px; color:#6B7280;">${escHtml(t('map_banner_desc'))}</p>
          </div>
        </div>
        <button type="button" class="btn-outline" id="btnOpenMapFromHome">${escHtml(t('map_banner_btn'))}</button>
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
          <span class="filter-label">${escHtml(t('filter_budget'))}</span>
          <button type="button" class="cat-pill ${!state.maxPrice ? 'active' : ''}" data-budget="">${escHtml(t('filter_budget_all'))}</button>
          <button type="button" class="cat-pill ${state.maxPrice === '35000' ? 'active' : ''}" data-budget="35000">${escHtml(t('filter_budget_35k'))}</button>
        </div>
        <div class="filter-group">
          <label for="buildingRouteSelect" class="filter-label">${escHtml(t('filter_building'))}</label>
          <select id="buildingRouteSelect" class="building-select">
            ${BUILDINGS.map((b) => `<option value="${b.id}" ${state.building === b.id ? 'selected' : ''}>${escHtml(t(b.key))}</option>`).join('')}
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
            <h2 class="section-title">${escHtml(t('search_results_title', { q }))}</h2>
            <p class="section-sub">${escHtml(t('search_results_count', { count: state.searchResults.length }))}</p>
          </div>
        </div>
        ${
          state.searchResults.length === 0
            ? `<div class="empty-search-box">${t('empty_search_html')}</div>`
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
      { id: 'all', label: t('cat_all') },
      { id: 'com', label: t('cat_com') },
      { id: 'bun_pho', label: t('cat_bun_pho') },
      { id: 'fast_food', label: t('cat_fast_food') }
    ];

    container.innerHTML = `
      ${filterBarHtml}
      <div class="section-head-row">
        <div>
          <h2 class="section-title">${state.showAllRestaurants ? escHtml(t('qp_all_title', { count: displayList.length })) : escHtml(t('qp_title'))}</h2>
          <p class="section-sub">${escHtml(t('qp_sub'))}</p>
        </div>
        <div class="cat-pills">
          ${categories
            .map(
              (c) => `
            <button type="button" class="cat-pill ${state.category === c.id ? 'active' : ''}" data-cat="${c.id}">
              ${escHtml(c.label)}
            </button>`
            )
            .join('')}
        </div>
      </div>
      ${
        displayList.length === 0
          ? `<div class="empty-search-box">${t('empty_filter_html')}</div>`
          : `<div class="cards-grid">${displayList.map((r, i) => renderRestaurantCard(r, i + 1)).join('')}</div>`
      }
      <div class="browse-all-bar">
        <span style="font-size:13px; color:#6B7280;">${escHtml(t('browse_count_note', { count: displayList.length }))}</span>
        <button type="button" class="btn-outline" id="btnToggleShowAll">
          ${state.showAllRestaurants ? escHtml(t('btn_show_less')) : escHtml(t('btn_show_all'))}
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
      ? t('status_overloaded', { eta: r.eta_minutes })
      : t('status_available', { eta: r.eta_minutes });
    const minsAgo = r.eta_updated_minutes_ago ?? 1;
    const activeOrders = r.active_orders_count || 0;

    return `
      <article class="rest-card ${overloaded ? 'is-overloaded' : ''}" data-res-id="${escHtml(r.id)}">
        <div class="rest-card-img-wrap">
          <img src="${escHtml(r.image_url)}" alt="${escHtml(r.name)}" onerror="this.src='${FALLBACK_FOOD_SVG}'">
          <span class="rank-badge">${rankNum}</span>
          <span class="status-overlay-pill ${overloaded ? 'overloaded' : 'ok'}">${escHtml(statusText)}</span>
        </div>

        <div class="rest-card-body">
          <div class="rest-card-title-row">
            <h3 class="rest-card-title">${escHtml(r.name)}</h3>
            <a href="${escHtml(r.google_maps_url)}" target="_blank" rel="noopener noreferrer" class="rest-map-mini" title="${escHtml(t('gmaps_dir_title'))}" onclick="event.stopPropagation()">📍</a>
          </div>

          <div class="rest-meta-row">
            <span class="star">★</span>
            <strong>${r.hygiene_score}</strong>
            <span>(${formatReviews(r.review_count)}) • ${r.distance_meters}m (${escHtml(t('walk_short', { m: r.walk_minutes }))})</span>
          </div>

          <div class="eta-proof-strip">
            <span>🕒 ${escHtml(t('updated_mins_ago', { m: minsAgo }))}</span>
            <span>•</span>
            <span>${escHtml(t('pending_orders', { n: activeOrders }))}</span>
          </div>

          <div class="portion-tag">🍱 ${escHtml(trPortion(r.portion_note || t('combo_default'), r.category))}</div>

          <div class="trust-badges-row">
            ${renderTrustBadges(r.trust_badges_vi)}
          </div>

          <div class="rest-card-footer">
            <div>
              <div class="best-seller-text">
                ${escHtml(t('bestseller_label'))}: <strong>${escHtml(r.best_seller ? r.best_seller.dish_name : t('combo_default'))}</strong>
              </div>
              ${overloaded ? `<div class="overload-hint-text">${escHtml(t('overload_hint'))}</div>` : ''}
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
        ? `<span class="status-overlay-pill overloaded">${escHtml(t('status_overloaded', { eta: restaurant.eta_minutes }))}</span>`
        : `<span class="status-overlay-pill ok">${escHtml(t('status_available', { eta: restaurant.eta_minutes }))}</span>`;
      const minsAgo = restaurant.eta_updated_minutes_ago ?? 1;
      const activeOrders = restaurant.active_orders_count || 0;

      DOM.root.innerHTML = `
        <button type="button" class="btn-back" id="btnDetailBack">${escHtml(t('btn_back'))}</button>

        <div class="two-col-layout">
          <div>
            <div class="detail-banner-card">
              <img src="${escHtml(restaurant.image_url)}" alt="${escHtml(restaurant.name)}" onerror="this.src='${FALLBACK_FOOD_SVG}'">
              <div class="detail-banner-overlay">
                ${statusPill}
                <h1 class="detail-res-name">${escHtml(restaurant.name)}</h1>
                <div class="detail-res-meta">
                  <span>★ <strong id="detailHygieneScore">${restaurant.hygiene_score}</strong> (<span id="detailReviewCount">${formatReviews(restaurant.review_count)}</span>)</span>
                  <span>• ${restaurant.distance_meters}m (${escHtml(t('walk_long', { m: restaurant.walk_minutes }))})</span>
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
                    <h4>${escHtml(t('callout_overloaded_title'))}</h4>
                    <p>${t('callout_overloaded_desc', { eta: restaurant.eta_minutes, active: activeOrders, mins: minsAgo })}</p>
                  </div>
                </div>
                ${
                  alt
                    ? `
                  <div class="callout-alt-box">
                    <div>
                      <small>${escHtml(t('callout_alt_kicker'))}</small>
                      <strong>${escHtml(alt.name)} • ${escHtml(t('callout_alt_eta', { eta: alt.eta_minutes }))}</strong>
                    </div>
                    <button type="button" class="btn-alt-go" id="btnInlineSwitchAlt" title="${escHtml(t('callout_alt_title'))}">→</button>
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
                  <h4>${escHtml(t('callout_green_title', { eta: restaurant.eta_minutes }))}</h4>
                  <p>${t('callout_green_desc', { source: escHtml(trSource(restaurant.data_source || '')), active: activeOrders, mins: minsAgo })}</p>
                </div>
              </div>
            `
            }

            <div class="portion-tag" style="margin-top:10px; font-size:13px;">
              🍱 ${escHtml(t('portion_prefix'))} <strong>${escHtml(trPortion(restaurant.portion_note || t('combo_default'), restaurant.category))}</strong>
            </div>

            <div class="detail-map-strip">
              <div class="trust-badges-row">
                ${renderTrustBadges(restaurant.trust_badges_vi)}
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn-outline btn-sm" id="btnToggleEmbedMap">
                  ${state.showEmbeddedGmap ? escHtml(t('btn_hide_map')) : escHtml(t('btn_show_map'))}
                </button>
                <a href="${escHtml(restaurant.google_maps_url)}" target="_blank" rel="noopener noreferrer" class="btn-outline btn-sm" style="text-decoration:none;">
                  ${escHtml(t('btn_directions', { dist: restaurant.distance_meters }))}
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
                  ${state.isPeakModeActive ? escHtml(t('menu_peak_title')) : escHtml(t('menu_full_title'))}
                </h2>
                <p class="section-sub">
                  ${state.isPeakModeActive ? escHtml(t('menu_peak_sub')) : escHtml(t('menu_full_sub'))}
                </p>
              </div>
              <div class="menu-mode-toggle">
                <button type="button" class="mode-btn ${state.isPeakModeActive ? 'active' : ''}" id="btnModePeak">${escHtml(t('mode_peak_btn'))}</button>
                <button type="button" class="mode-btn ${!state.isPeakModeActive ? 'active' : ''}" id="btnModeFull">${escHtml(t('mode_full_btn'))}</button>
              </div>
            </div>

            <div class="dishes-grid">
              ${menus
                .map(
                  (dish) => `
                <div class="dish-card" data-dish-id="${escHtml(dish.id)}">
                  <div class="dish-thumb-wrap">
                    <img src="${escHtml(dish.image_url)}" alt="${escHtml(dish.dish_name)}" onerror="this.src='${FALLBACK_FOOD_SVG}'">
                    ${dish.is_best_seller ? `<span class="dish-best-tag">${escHtml(t('bestseller_tag'))}</span>` : ''}
                  </div>
                  <div class="dish-card-info">
                    <div class="dish-title">${escHtml(dish.dish_name)}</div>
                    <div class="dish-desc">${escHtml(dish.combo_includes || dish.description)}</div>
                    <div class="dish-prep ${dish.prep_minutes >= 10 ? 'slow' : ''}">${escHtml(t('prep_mins_label', { m: dish.prep_minutes }))}</div>
                    <div class="dish-price">${formatVND(dish.price)}</div>
                    <div class="dish-card-actions">
                      <button type="button" class="btn-add-cart" data-add-id="${escHtml(dish.id)}">${escHtml(t('btn_add_cart'))}</button>
                      <button type="button" class="btn-preorder-now" data-order-id="${escHtml(dish.id)}">${escHtml(t('btn_preorder_now'))}</button>
                    </div>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>

            <p class="peak-mode-note">${escHtml(t('peak_note'))}</p>

            ${
              addonMenus.length
                ? `
              <div class="addon-strip">
                <div style="font-weight:700; font-size:13.5px; color:#9A3412;">${escHtml(t('addon_title'))}</div>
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
        <span>${escHtml(t('cart_title'))}</span>
      </div>
      ${
        state.cart.length === 0
          ? `<p class="cart-empty-msg">${escHtml(t('cart_empty'))}</p>`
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
          <span>${escHtml(t('cart_total'))}</span>
          <span>${formatVND(total)}</span>
        </div>
        <button type="button" class="btn-gradient-primary" id="btnProceedCartPreorder">
          ${escHtml(t('cart_proceed'))}
        </button>
      `
      }
    `;
  }

  function bindDetailEvents(restaurant, menus, alt) {
    document.getElementById('btnDetailBack')?.addEventListener('click', () => navigate('/'));

    document.getElementById('btnInlineSwitchAlt')?.addEventListener('click', () => {
      if (alt) {
        showToast(t('toast_switched_alt'));
        navigate(`/restaurants/${encodeURIComponent(alt.id)}`);
      }
    });

    document.getElementById('btnToggleEmbedMap')?.addEventListener('click', () => {
      state.showEmbeddedGmap = !state.showEmbeddedGmap;
      const box = document.getElementById('gmapsEmbedBox');
      const btn = document.getElementById('btnToggleEmbedMap');
      box?.classList.toggle('hidden', !state.showEmbeddedGmap);
      if (btn) btn.textContent = state.showEmbeddedGmap ? t('btn_hide_map') : t('btn_show_map');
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
        showToast(t('toast_added_cart', { name: dish?.dish_name || '' }));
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
        showToast(t('toast_added_addon', { name: dish?.dish_name || '' }));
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
          <h2 class="section-title" style="font-size:20px;">${escHtml(t('rev_heading', { count: reviews.length }))}</h2>
          <p class="section-sub">${escHtml(t('rev_sub', { score: restaurant.hygiene_score }))}</p>
        </div>
        <button type="button" class="btn-outline btn-sm" id="btnToggleCreateReview">
          ${state.showReviewForm ? escHtml(t('rev_btn_close')) : escHtml(t('rev_btn_open'))}
        </button>
      </div>

      <form id="reviewCreateForm" class="review-form-card ${state.showReviewForm ? '' : 'hidden'}">
        <div class="review-form-grid">
          <label class="field-label">
            <span>${escHtml(t('rev_author_label'))}</span>
            <input type="text" class="field-input" id="revAuthorName" value="${escHtml(defaultName)}" placeholder="${escHtml(t('rev_author_ph'))}" required>
          </label>
          <label class="field-label">
            <span>${escHtml(t('rev_mssv_label'))}</span>
            <input type="text" class="field-input" id="revAuthorMssv" value="${escHtml(defaultMssv)}" placeholder="2022xxxx">
          </label>
          <label class="field-label">
            <span>${escHtml(t('rev_wait_label'))}</span>
            <input type="number" class="field-input" id="revWaitMins" min="1" max="60" value="${restaurant.eta_minutes}">
          </label>
        </div>
        <div class="review-form-grid" style="grid-template-columns: repeat(2, 1fr);">
          <label class="field-label">
            <span>${escHtml(t('rev_rating_label'))}</span>
            <select id="revRating" class="field-input">
              <option value="5" selected>${escHtml(t('rev_rating_5'))}</option>
              <option value="4">${escHtml(t('rev_rating_4'))}</option>
              <option value="3">${escHtml(t('rev_rating_3'))}</option>
              <option value="2">${escHtml(t('rev_rating_2'))}</option>
              <option value="1">${escHtml(t('rev_rating_1'))}</option>
            </select>
          </label>
          <label class="field-label">
            <span>${escHtml(t('rev_hygiene_label'))}</span>
            <select id="revHygiene" class="field-input">
              <option value="5" selected>${escHtml(t('rev_hyg_5'))}</option>
              <option value="4">${escHtml(t('rev_hyg_4'))}</option>
              <option value="3">${escHtml(t('rev_hyg_3'))}</option>
              <option value="2">${escHtml(t('rev_hyg_2'))}</option>
              <option value="1">${escHtml(t('rev_hyg_1'))}</option>
            </select>
          </label>
        </div>
        <label class="field-label" style="margin-bottom:10px;">
          <span>${escHtml(t('rev_comment_label'))}</span>
          <textarea class="field-input" id="revComment" rows="2" placeholder="${escHtml(t('rev_comment_ph'))}" required></textarea>
        </label>
        <label class="field-label" style="margin-bottom:12px;">
          <span>${escHtml(t('rev_img_label'))}</span>
          <input type="url" class="field-input" id="revImageUrl" value="${escHtml(restaurant.image_url)}" placeholder="https://...">
        </label>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="submit" class="btn-gradient-primary" style="width:auto; padding:10px 20px;">${escHtml(t('rev_save_btn'))}</button>
        </div>
      </form>

      <div class="review-list" id="reviewItemsContainer">
        ${
          reviews.length === 0
            ? `<div class="empty-search-box" style="padding:18px;">${escHtml(t('rev_empty'))}</div>`
            : reviews
                .map((rv) => {
                  const isEditing = state.editingReviewId === rv.id;
                  if (isEditing) {
                    return `
                      <form class="review-form-card" data-edit-form="${escHtml(rv.id)}">
                        <div style="font-weight:700; margin-bottom:8px; font-size:13.5px;">${escHtml(t('rev_edit_heading', { name: rv.author_name }))}</div>
                        <div class="review-form-grid">
                          <label class="field-label">
                            <span>${escHtml(t('rev_edit_star'))}</span>
                            <select class="field-input" name="rating">
                              ${[5, 4, 3, 2, 1].map((n) => `<option value="${n}" ${Math.round(rv.rating) === n ? 'selected' : ''}>${n} ★</option>`).join('')}
                            </select>
                          </label>
                          <label class="field-label">
                            <span>${escHtml(t('rev_edit_hygiene'))}</span>
                            <select class="field-input" name="hygiene_rating">
                              ${[5, 4, 3, 2, 1].map((n) => `<option value="${n}" ${Math.round(rv.hygiene_rating) === n ? 'selected' : ''}>${n}/5</option>`).join('')}
                            </select>
                          </label>
                          <label class="field-label">
                            <span>${escHtml(t('rev_edit_wait'))}</span>
                            <input type="number" class="field-input" name="actual_wait_minutes" min="1" max="60" value="${rv.actual_wait_minutes}">
                          </label>
                        </div>
                        <textarea class="field-input" name="comment" rows="2" required style="margin-bottom:8px;">${escHtml(rv.comment)}</textarea>
                        <input type="url" class="field-input" name="image_url" value="${escHtml(rv.image_url || '')}" placeholder="https://..." style="margin-bottom:10px;">
                        <div class="review-actions-row">
                          <button type="button" class="btn-xs" data-cancel-edit="${escHtml(rv.id)}">${escHtml(t('rev_cancel'))}</button>
                          <button type="submit" class="btn-xs" style="background:#EA580C; color:#fff; border-color:#EA580C;">${escHtml(t('rev_save_changes'))}</button>
                        </div>
                      </form>
                    `;
                  }
                  const timeLabel = rv.minutes_ago <= 1
                    ? t('rev_just_now')
                    : rv.minutes_ago < 60
                      ? t('rev_mins_ago', { m: rv.minutes_ago })
                      : t('rev_hours_ago', { h: Math.round(rv.minutes_ago / 60) });
                  return `
                    <article class="review-item-card" data-review-id="${escHtml(rv.id)}">
                      <div class="review-item-top">
                        <div class="review-author-wrap">
                          <div class="review-avatar">${escHtml(rv.author_name.charAt(0).toUpperCase())}</div>
                          <div>
                            <strong style="font-size:13.5px;">${escHtml(rv.author_name)}</strong>
                            ${rv.author_mssv ? `<span style="font-size:11.5px; color:#6B7280; margin-left:6px;">MSSV ${escHtml(rv.author_mssv)}</span>` : ''}
                            <div style="font-size:11.5px; color:#6B7280;">🕒 ${escHtml(timeLabel)}</div>
                          </div>
                        </div>
                        <div class="review-badges">
                          <span class="rev-badge star">★ ${rv.rating}/5</span>
                          <span class="rev-badge">🛡️ ${rv.hygiene_rating}/5</span>
                          <span class="rev-badge" style="background:#EFF6FF; color:#1D4ED8;">${escHtml(t('rev_wait_badge', { m: rv.actual_wait_minutes }))}</span>
                        </div>
                      </div>
                      <p class="review-comment-text">${escHtml(rv.comment)}</p>
                      ${rv.image_url ? `<img src="${escHtml(rv.image_url)}" alt="Photo" class="review-photo-thumb" onerror="this.style.display='none'">` : ''}
                      <div class="review-actions-row">
                        <button type="button" class="btn-xs" data-edit-rev="${escHtml(rv.id)}">${escHtml(t('rev_btn_edit'))}</button>
                        <button type="button" class="btn-xs danger" data-del-rev="${escHtml(rv.id)}">${escHtml(t('rev_btn_delete'))}</button>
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
        showToast(t('toast_rev_saved'));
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
          showToast(t('toast_rev_updated'));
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
          showToast(t('toast_rev_deleted'));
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
    DOM.root.innerHTML = `<div class="loading-shell">${escHtml(t('loading_preorder'))}</div>`;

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
        const quickNotes = [
          t('qnote_no_onion'),
          t('qnote_no_fat'),
          t('qnote_less_spicy'),
          t('qnote_more_sauce'),
          t('qnote_ice_tea')
        ];

        DOM.root.innerHTML = `
          <button type="button" class="btn-back" id="btnPreorderBack">${escHtml(t('btn_back'))}</button>
          <span class="eyebrow-tag">${escHtml(t('pre_eyebrow'))}</span>
          <h1 class="page-title-lg">${escHtml(t('pre_title'))}</h1>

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

                <button type="button" class="btn-link-orange" id="btnAddMoreDish">${escHtml(t('pre_add_more'))}</button>
              </div>

              <!-- Card 2: Bao lâu nữa bạn tới quán? -->
              <div class="form-card">
                <div class="form-section-title">${escHtml(t('pre_arrival_title'))}</div>
                <div class="form-section-sub">${escHtml(t('pre_arrival_sub'))}</div>

                <div class="arrival-options">
                  ${[
                    { mins: 5, icon: '🏃', label: t('pre_arr_5') },
                    { mins: 10, icon: '🚶', label: t('pre_arr_10') },
                    { mins: 15, icon: '🕒', label: t('pre_arr_15') }
                  ]
                    .map(
                      (opt) => `
                    <button type="button" class="arrival-btn ${state.arrivalMinutes === opt.mins ? 'active' : ''}" data-arrival="${opt.mins}">
                      <span>${opt.icon}</span>
                      <span>${escHtml(opt.label)}</span>
                    </button>
                  `
                    )
                    .join('')}
                </div>

                <div class="slider-meta-row">
                  <span>${escHtml(t('pre_custom'))} <strong id="sliderMinsText">${escHtml(t('pre_mins_unit', { m: state.arrivalMinutes }))}</strong></span>
                  <span style="color:#6B7280;">${escHtml(t('pre_arrive_at'))} <strong id="sliderClockText" style="color:#111827;">${arriveAt}</strong></span>
                </div>
                <input type="range" class="arrival-range" id="arrivalRangeInput" min="3" max="30" value="${state.arrivalMinutes}">
                <div class="slider-ticks"><span>3p</span><span>30p</span></div>
              </div>

              <!-- Card 3: Thanh toán & Ghi chú -->
              <div class="form-card">
                <div class="form-section-title" style="margin-bottom:10px;">${escHtml(t('pre_pay_title'))}</div>
                <div class="payment-options">
                  <button type="button" class="payment-btn ${state.paymentMethod === 'cash' ? 'active' : ''}" data-pay="cash">
                    <strong>${escHtml(t('pre_pay_cash_title'))}</strong>
                    <span>${escHtml(t('pre_pay_cash_sub'))}</span>
                  </button>
                  <button type="button" class="payment-btn ${state.paymentMethod === 'momo' ? 'active' : ''}" data-pay="momo">
                    <strong>${escHtml(t('pre_pay_momo_title'))}</strong>
                    <span>${escHtml(t('pre_pay_momo_sub'))}</span>
                  </button>
                </div>

                <div class="loyalty-toggle-box">
                  ${
                    canUsePoints
                      ? `
                    <div>
                      <strong>${escHtml(t('pre_points_title', { pts: state.currentUser.points }))}</strong>
                      <div style="font-size:12px; color:#92400E;">${escHtml(t('pre_points_sub'))}</div>
                    </div>
                    <label style="display:flex; align-items:center; gap:6px; font-weight:700; cursor:pointer;">
                      <input type="checkbox" id="chkUseLoyaltyPoints" ${state.usePoints ? 'checked' : ''}>
                      <span>${escHtml(t('pre_points_check'))}</span>
                    </label>
                  `
                      : `
                    <div>
                      <strong>${escHtml(t('pre_points_acc_title'))}</strong>
                      <div style="font-size:12px; color:#92400E;">${state.currentUser ? escHtml(t('pre_points_has', { pts: state.currentUser.points || 0 })) : escHtml(t('pre_points_guest'))}</div>
                    </div>
                    ${!state.currentUser ? `<button type="button" class="btn-xs" id="btnPreorderQuickAuth">${escHtml(t('pre_quick_auth'))}</button>` : ''}
                  `
                  }
                </div>

                <div class="form-section-title" style="font-size:14px; margin-bottom:8px;">${escHtml(t('pre_note_title'))}</div>
                <input type="text" class="note-input" id="preorderNoteInput" value="${escHtml(state.customerNote)}" placeholder="${escHtml(t('pre_note_ph'))}">
                <div class="note-chips">
                  ${quickNotes
                    .map(
                      (n) => `
                    <button type="button" class="note-chip ${state.customerNote.includes(n) ? 'active' : ''}" data-note="${escHtml(n)}">${escHtml(n)}</button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </div>

            <!-- Right Sticky Order Summary -->
            <aside class="sidebar-card">
              <div class="sidebar-card-head">${escHtml(t('pre_summary_head'))}</div>
              <div class="summary-rows">
                <div class="summary-row">
                  <span>${escHtml(t('pre_subtotal', { n: totalItems }))}</span>
                  <strong>${formatVND(rawPrice)}</strong>
                </div>
                ${
                  discount > 0
                    ? `<div class="summary-row" style="color:#059669;"><span>${escHtml(t('pre_voucher_row'))}</span><strong>−${formatVND(discount)}</strong></div>`
                    : ''
                }
                <div class="summary-row free">
                  <span>${escHtml(t('pre_fee_label'))}</span>
                  <strong>${escHtml(t('pre_fee_free'))}</strong>
                </div>
                <div class="summary-row">
                  <span>${escHtml(t('pre_arrival_summary'))}</span>
                  <strong id="summaryArrivalLabel">${escHtml(t('pre_arrival_val', { m: state.arrivalMinutes, clock: arriveAt }))}</strong>
                </div>
              </div>
              <div class="summary-divider">
                <span>${escHtml(t('cart_total'))}</span>
                <span>${formatVND(totalPrice)}</span>
              </div>
              <button type="button" class="btn-gradient-primary" id="btnSubmitOrder">
                ${escHtml(t('pre_submit_btn'))}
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
      if (minsEl) minsEl.textContent = t('pre_mins_unit', { m: mins });
      if (clockEl) clockEl.textContent = clock;
      if (sumEl) sumEl.textContent = t('pre_arrival_val', { m: mins, clock });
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
      btn.textContent = t('pre_submitting');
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
        btn.textContent = t('pre_submit_btn');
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
      { idx: 1, title: t('trk_s1_title'), desc: t('trk_s1_desc') },
      { idx: 2, title: t('trk_s2_title'), desc: t('trk_s2_desc') },
      { idx: 3, title: t('trk_s3_title'), desc: t('trk_s3_desc') }
    ];

    const gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=21.0046,105.8431&destination=${order.restaurant_lat || 21.0046},${order.restaurant_lng || 105.8431}&travelmode=walking`;

    DOM.root.innerHTML = `
      <button type="button" class="btn-back" id="btnTrackerBack">${escHtml(t('btn_back'))}</button>

      <div class="two-col-layout">
        <div class="tracker-card">
          <div class="tracker-hero ${isReady ? 'is-ready' : ''}" id="trackerHeroBanner">
            <div class="tracker-hero-top">
              <div>
                <div class="tracker-kicker">
                  ${isReady ? escHtml(t('trk_ready_kicker')) : escHtml(t('trk_wait_kicker'))}
                </div>
                <h1 class="tracker-headline">
                  ${isReady ? escHtml(t('trk_ready_headline')) : escHtml(t('trk_wait_headline'))}
                </h1>
              </div>
              <div class="pickup-code-badge">
                <small>${escHtml(t('trk_pickup_label'))}</small>
                <strong>${escHtml(order.order_code)}</strong>
              </div>
            </div>

            <div class="countdown-block">
              <span>${isReady ? escHtml(t('trk_countdown_ready')) : escHtml(t('trk_countdown_wait'))}</span>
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
                <a href="${escHtml(gmapUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:12px; color:#EA580C; font-weight:600; text-decoration:none;">${escHtml(t('trk_dir_gmaps'))}</a>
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
                <span>${escHtml(t('trk_arriving'))}</span>
                <strong>${arrivalClock} (${escHtml(t('pre_mins_unit', { m: order.arrival_minutes }))})</strong>
              </div>
              <div class="summary-row">
                <span>${escHtml(t('trk_pay_label'))}</span>
                <strong>
                  ${order.payment_method === 'momo' ? escHtml(t('pre_pay_momo_title')) : escHtml(t('pre_pay_cash_title'))}
                  ${order.payment_status === 'paid' ? `<span class="pay-paid-pill">${escHtml(t('trk_paid_badge'))}</span>` : ''}
                </strong>
              </div>
              ${
                order.voucher_discount > 0
                  ? `<div class="summary-row" style="color:#059669;"><span>${escHtml(t('pre_voucher_row'))}</span><strong>−${formatVND(order.voucher_discount)}</strong></div>`
                  : ''
              }
              ${
                order.receipt_code
                  ? `
                <div class="momo-receipt-box">
                  <div><strong>${escHtml(t('trk_receipt_title', { code: order.receipt_code }))}</strong></div>
                  <div style="font-size:11.5px; margin-top:2px;">${escHtml(t('trk_receipt_time', { time: order.paid_at ? new Date(order.paid_at).toLocaleTimeString() : '—' }))}</div>
                </div>
              `
                  : ''
              }
              ${
                order.customer_note
                  ? `
                <div class="summary-row">
                  <span>${escHtml(t('trk_note_label'))}</span>
                  <strong>${escHtml(order.customer_note)}</strong>
                </div>
              `
                  : ''
              }
            </div>

            <div class="summary-divider" style="margin-bottom:0;">
              <span>${escHtml(t('cart_total'))}</span>
              <span>${formatVND(order.total_price)}</span>
            </div>
          </div>

          <button type="button" class="btn-dark" id="btnTrackerHome">${escHtml(t('trk_btn_home'))}</button>
          <button type="button" class="btn-outline" id="btnTrackerFastForward">${escHtml(t('trk_btn_fast'))}</button>
          <button type="button" class="btn-outline" id="btnOpenOrdersFromTracker">${escHtml(t('trk_btn_all_orders'))}</button>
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
      showToast(t('toast_ready_done'));
    } else {
      showToast(t('toast_already_done'));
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
        document.getElementById('rouletteEtaPill').textContent = `● ${t('status_available', { eta: r.eta_minutes })}`;
        document.getElementById('rouletteEtaPill').className = 'status-overlay-pill ok';
        document.getElementById('rouletteDishName').textContent = d ? d.dish_name : t('combo_default');
        document.getElementById('rouletteDishPrep').textContent = t('rl_dish_meta', { prep: d ? d.prep_minutes : 3, dist: r.distance_meters, walk: r.walk_minutes });
        document.getElementById('rouletteDishPrice').textContent = d ? formatVND(d.price) : '35.000đ';
        const portionEl = document.getElementById('roulettePortionNote');
        if (portionEl) portionEl.textContent = `🍱 ${trPortion(r.portion_note || t('combo_default'), r.category)}`;
        const proofEl = document.getElementById('rouletteProofLine');
        if (proofEl) proofEl.textContent = t('rl_proof_line', { mins: r.eta_updated_minutes_ago ?? 1, active: r.active_orders_count || 0 });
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
    document.getElementById('overloadDesc').innerHTML = t('ov_desc_html', { name: escHtml(restaurant.name), eta: restaurant.eta_minutes });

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
      document.getElementById('overloadAltMeta').textContent = t('ov_alt_meta', { eta: alt.eta_minutes, dist: alt.distance_meters });

      btnAvoid.onclick = () => {
        DOM.modalOverload.classList.add('hidden');
        showToast(t('toast_switched_alt'));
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
      statusEl.innerHTML = t('map_status_html', { count: filtered.length });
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
              <span class="map-eta-tag ${over ? 'hot' : 'ok'}">${over ? escHtml(t('map_item_over', { eta: r.eta_minutes })) : escHtml(t('map_item_ok', { eta: r.eta_minutes }))}</span>
            </div>
            <div style="font-size:12px; color:#6B7280;">${escHtml(r.address)} • ${r.distance_meters}m (${escHtml(t('walk_long', { m: r.walk_minutes }))})</div>
            <div class="map-list-actions">
              <a href="${escHtml(r.google_maps_url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${escHtml(t('map_item_dir'))}</a>
              <span style="color:#111827; font-weight:600;">${escHtml(t('map_item_view'))}</span>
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
            ${over ? `🔴 ${escHtml(t('map_item_over', { eta: r.eta_minutes }))}` : `🟢 ${escHtml(t('map_item_ok', { eta: r.eta_minutes }))}`}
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
          showToast(t('toast_complete_prev_step'));
        }
      });
    });

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.getAttribute('data-lang-btn');
        if (!window.I18N || nextLang === window.I18N.getLang()) return;
        window.I18N.setLang(nextLang);
        updateStepperUI(state.step);
        updateAuthNavbarUI();
        if (!DOM.modalMap?.classList.contains('hidden')) {
          renderFilteredMapContent(
            window.HUST_FALLBACK_CENTER || { lat: 21.0046, lng: 105.8431, name: 'HUST' },
            state.allRestaurants
          );
        }
        if (!DOM.modalOrders?.classList.contains('hidden')) {
          renderOrdersModalList();
        }
        if (!DOM.modalAuth?.classList.contains('hidden') && state.currentUser) {
          openAuthModal();
        }
        handleRoute(getCurrentRoutePath());
        showToast(t('toast_lang_switched'));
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
      showToast(t('toast_momo_ok'));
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
      DOM.navAuthLabel.textContent = t('nav_login');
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
          ? t('auth_pts_ready', { pts })
          : t('auth_pts_need', { pts, need: 50 - pts });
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
    listEl.innerHTML = `<div style="font-size:12.5px; color:#6B7280;">${escHtml(t('auth_hist_loading'))}</div>`;
    try {
      const res = await window.API.getOrdersByUser(state.currentUser.id);
      const orders = res.data || [];
      if (orders.length === 0) {
        listEl.innerHTML = `<div style="font-size:12.5px; color:#6B7280;">${escHtml(t('auth_hist_empty'))}</div>`;
        return;
      }
      const stLabel = (st) => t(`ord_st_${st}`) || st;
      listEl.innerHTML = orders
        .map(
          (o) => `
        <div class="profile-order-item" data-hist-order="${escHtml(o.order_id)}">
          <div>
            <strong style="font-size:13.5px;">${escHtml(o.order_code)} • ${escHtml(o.restaurant_name)}</strong>
            <div style="font-size:12px; color:#6B7280;">${formatVND(o.total_price)} • ${escHtml(stLabel(o.status))}</div>
          </div>
          <span style="font-size:12px; font-weight:700; color:#EA580C;">${escHtml(t('auth_hist_view'))}</span>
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
      showToast(t('toast_welcome_back', { name: state.currentUser.full_name }));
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
        errBox.textContent = t('auth_pw_mismatch');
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
      showToast(t('toast_reg_ok', { name: state.currentUser.full_name }));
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
    showToast(t('toast_logout'));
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
      showToast(t('toast_sso_ok', { name: state.currentUser.full_name }));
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
      showToast(t('toast_quick_ok', { name: state.currentUser.full_name, pts: state.currentUser.points || 50 }));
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
    listEl.innerHTML = `<div style="font-size:13px; color:#6B7280; padding:12px;">${escHtml(t('ord_loading'))}</div>`;
    try {
      const res = await window.API.getOrders({ limit: 50 });
      let orders = res.data || [];
      if (state.ordersFilter === 'active') {
        orders = orders.filter((o) => o.status === 'received' || o.status === 'preparing');
      } else if (state.ordersFilter === 'ready') {
        orders = orders.filter((o) => o.status === 'ready' || o.status === 'completed');
      }

      if (orders.length === 0) {
        listEl.innerHTML = `<div class="empty-search-box">${escHtml(t('ord_empty'))}</div>`;
        return;
      }

      const statusTextMap = {
        received: t('ord_st_received'),
        preparing: t('ord_st_preparing'),
        ready: t('ord_st_ready'),
        completed: t('ord_st_completed'),
        cancelled: t('ord_st_cancelled')
      };

      listEl.innerHTML = orders
        .map(
          (o) => `
        <div class="real-order-card">
          <div>
            <div style="font-weight:700; font-size:14px;">
              ${escHtml(o.order_code)} • ${escHtml(o.restaurant_name)}
              <span class="rev-badge" style="margin-left:6px;">${escHtml(statusTextMap[o.status] || o.status)}</span>
            </div>
            <div style="font-size:12.5px; color:#4B5563; margin-top:2px;">
              ${(o.items || []).map((i) => `${i.quantity}× ${escHtml(i.dish_name)}`).join(', ')} • <strong>${formatVND(o.total_price)}</strong>
            </div>
            <div style="font-size:11.5px; color:#6B7280; margin-top:2px;">
              ${escHtml(t('ord_meta_line', {
                pay: o.payment_method === 'momo' ? 'MoMo' : t('pre_pay_cash_title'),
                receipt: o.receipt_code ? `(${o.receipt_code})` : '',
                mins: o.arrival_minutes,
                time: new Date(o.created_at).toLocaleTimeString()
              }))}
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${
              o.status === 'received'
                ? `<button type="button" class="btn-xs" data-adv-order="${escHtml(o.order_id)}" data-next-st="preparing">${escHtml(t('ord_btn_prep'))}</button>`
                : ''
            }
            ${
              o.status === 'preparing'
                ? `<button type="button" class="btn-xs" data-adv-order="${escHtml(o.order_id)}" data-next-st="ready">${escHtml(t('ord_btn_ready'))}</button>`
                : ''
            }
            ${
              o.status === 'ready'
                ? `<button type="button" class="btn-xs" data-adv-order="${escHtml(o.order_id)}" data-next-st="completed">${escHtml(t('ord_btn_complete'))}</button>`
                : ''
            }
            <button type="button" class="btn-xs" data-view-real-order="${escHtml(o.order_id)}">${escHtml(t('ord_btn_track'))}</button>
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
            showToast(t('toast_ord_updated', { id: oid, status: statusTextMap[next] || next }));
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
    if (window.I18N) window.I18N.applyStaticTranslations();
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
