/**
 * HUST Lunch Express — Bilingual Dictionary & i18n Helper (Tiếng Việt / 日本語)
 */
(function () {
  const LANG_STORAGE_KEY = 'hust_lunch_lang_v1';

  const TRANSLATIONS = {
    vi: {
      page_title: 'HUST Lunch Express — Chọn quán 3 phút, đặt trước, đến là ăn',
      nav_step_1: 'Chọn quán',
      nav_step_2: 'Chọn món',
      nav_step_3: 'Đặt trước',
      nav_step_4: 'Theo dõi',
      nav_map: 'Bản đồ',
      nav_map_title: 'Xem bản đồ HUST & Google Maps',
      nav_orders: 'Đơn hàng',
      nav_orders_title: 'Quản lý đơn hàng thực tế từ CSDL',
      nav_login: 'Đăng nhập',
      nav_order_prefix: 'Đơn',
      loading_home: 'Đang tải dữ liệu quán quanh Bách Khoa...',
      loading_detail: 'Đang tải thông tin quán & thực đơn...',
      loading_preorder: 'Đang chuẩn bị đơn đặt trước...',

      // Home
      hero_eyebrow: 'Chào bạn, sinh viên Bách Khoa',
      hero_title_html: 'Trưa nay<br>ăn gì?',
      hero_desc: 'Chọn quán trong 3 phút, đặt trước, đến là ăn — kịp giờ vào lớp.',
      search_placeholder: 'Tìm quán, món... (vd: phở, bánh mì)',
      stat_places: 'quán quanh trường',
      stat_prep: 'lên món trung bình',
      stat_break: 'nghỉ trưa vẫn thong thả',
      roulette_badge: '🎯 ONE-TAP ROULETTE',
      roulette_hero_title: 'Cứu Đói!',
      roulette_hero_desc: 'Lười nghĩ? Một chạm — app tự chọn quán đang vắng, sạch sẽ kèm món best-seller cho bạn.',
      roulette_hero_btn: 'Bấm để quay →',
      map_banner_title: 'Bản đồ {count} quán ăn quanh ĐHBK Hà Nội',
      map_banner_desc: 'Xem vị trí thực tế từng quán quanh trường và mở chỉ đường đi bộ trên Google Maps.',
      map_banner_btn: '🗺️ Mở bản đồ quanh HUST',

      // Filters & Categories
      filter_budget: 'Ngân sách:',
      filter_budget_all: 'Tất cả giá',
      filter_budget_35k: '💸 ≤ 35.000đ',
      filter_building: 'Tiết sau học ở:',
      building_library_tqb: '📍 Thư viện Tạ Quang Bửu',
      building_d3_d5: '🏛️ Nhà D3 - D5',
      building_parabol: '⛩️ Cổng Parabol',
      building_ktx_b10: '🏠 KTX B1 - B10',
      cat_all: 'Gợi ý hôm nay',
      cat_com: 'Cơm',
      cat_bun_pho: 'Bún / Phở',
      cat_fast_food: 'Đồ ăn nhanh',
      qp_title: 'Quick-Pick 3',
      qp_all_title: 'Danh sách quán quanh HUST ({count})',
      qp_sub: 'Chỉ ưu tiên quán đang vắng • gần tòa nhà bạn chọn • vệ sinh cao',
      search_results_title: 'Kết quả cho “{q}”',
      search_results_count: '{count} quán phù hợp',
      empty_search_html: 'Không tìm thấy quán nào. Thử bỏ bộ lọc hoặc bấm <button type="button" id="btnEmptyRoulette">Cứu Đói</button> nhé!',
      empty_filter_html: 'Không có quán khớp bộ lọc hiện tại. <button type="button" id="btnResetFiltersEmpty">Bỏ lọc giá</button>',
      browse_count_note: 'Đang hiển thị {count} quán thực tế quanh ĐHBK Hà Nội',
      btn_show_less: '⬆ Thu gọn về Quick-Pick 3',
      btn_show_all: '📋 Xem thêm tất cả quán quanh HUST',

      // Restaurant Card
      status_overloaded: 'Quá tải • Chờ ~{eta}p',
      status_available: 'Đang vắng • Chờ ~{eta}p',
      updated_mins_ago: 'Cập nhật {m}p trước',
      pending_orders: '{n} đơn đang chờ',
      bestseller_label: 'Best-seller',
      combo_default: 'Combo trưa',
      overload_hint: 'Đang đông — nên cân nhắc',
      walk_short: '{m}p',
      walk_long: '{m}p đi bộ',
      gmaps_dir_title: 'Chỉ đường Google Maps',

      // Detail & Menu
      btn_back: '← Quay lại',
      callout_overloaded_title: 'Quán đang quá tải, cân nhắc trước khi đặt!',
      callout_overloaded_desc: 'Thời gian chờ hiện tại <strong>~{eta} phút</strong> (dựa trên <strong>{active} đơn đang chờ</strong> • vừa cập nhật {mins} phút trước).',
      callout_alt_kicker: 'Gợi ý quán đang vắng',
      callout_alt_eta: 'Chờ ~{eta}p',
      callout_alt_title: 'Chuyển sang quán đang vắng',
      callout_green_title: 'Đang vắng • Chờ khoảng {eta} phút',
      callout_green_desc: 'Nguồn: {source} • <strong>{active} đơn đang chờ</strong> • Cập nhật {mins}p trước.',
      portion_prefix: 'Định lượng phần ăn:',
      btn_hide_map: '🗺️ Ẩn bản đồ',
      btn_show_map: '🗺️ Xem vị trí trên Google Maps',
      btn_directions: '🧭 Chỉ đường ({dist}m)',
      menu_peak_title: 'Combo giờ cao điểm',
      menu_full_title: 'Menu đầy đủ',
      menu_peak_sub: 'Chỉ món ra nhanh <5 phút',
      menu_full_sub: 'Toàn bộ thực đơn của quán',
      mode_peak_btn: '🔥 Cao điểm',
      mode_full_btn: '🍽️ Đầy đủ',
      bestseller_tag: '★ BEST-SELLER',
      prep_mins_label: 'Ra món ~{m} phút',
      btn_add_cart: '+ Thêm vào giỏ',
      btn_preorder_now: 'Đặt trước',
      peak_note: 'Chế độ cao điểm tự bật trong khung 11:30 - 13:00. Bạn có thể chuyển thủ công để demo.',
      addon_title: '🥤 Gọi thêm nhanh (Trà đá / Canh / Cơm thêm):',
      toast_added_cart: 'Đã thêm “{name}” vào giỏ',
      toast_added_addon: 'Đã thêm món kèm “{name}” vào giỏ',
      toast_switched_alt: 'Đã chuyển sang quán đang vắng',

      // Cart Sidebar
      cart_title: 'Giỏ của bạn',
      cart_empty: 'Chưa có món nào. Chọn món bên trái nhé.',
      cart_total: 'Tổng cộng',
      cart_proceed: 'Đặt trước ngay →',

      // Reviews CRUD
      rev_heading: 'Đánh giá thực tế từ sinh viên HUST ({count})',
      rev_sub: 'Điểm vệ sinh & trải nghiệm: ★ {score} • Có thể tạo, sửa, xóa đánh giá trực tiếp vào CSDL',
      rev_btn_open: '✍ Viết đánh giá mới',
      rev_btn_close: '✕ Đóng form',
      rev_author_label: 'Tên sinh viên',
      rev_author_ph: 'vd: Nguyễn Minh Đức',
      rev_mssv_label: 'MSSV (tuỳ chọn)',
      rev_wait_label: 'Thời gian chờ thực tế (phút)',
      rev_rating_label: 'Đánh giá chung (1-5 sao)',
      rev_hygiene_label: 'Độ sạch sẽ / Vệ sinh (1-5 sao)',
      rev_comment_label: 'Nhận xét món ăn, suất lượng & tốc độ phục vụ',
      rev_comment_ph: 'vd: Đĩa cơm đầy đặn, lên món đúng 3 phút sau khi đặt trước...',
      rev_img_label: 'Link ảnh thực tế (tuỳ chọn)',
      rev_save_btn: '💾 Lưu đánh giá',
      rev_empty: 'Chưa có nhận xét nào cho quán này. Hãy là sinh viên đầu tiên đánh giá nhé!',
      rev_edit_heading: 'Chỉnh sửa đánh giá của {name}',
      rev_edit_star: 'Số sao',
      rev_edit_hygiene: 'Vệ sinh',
      rev_edit_wait: 'Chờ thực tế (p)',
      rev_cancel: 'Hủy',
      rev_save_changes: 'Lưu thay đổi',
      rev_just_now: 'Vừa xong',
      rev_mins_ago: '{m} phút trước',
      rev_hours_ago: '{h} giờ trước',
      rev_wait_badge: '⏱ Chờ {m}p',
      rev_btn_edit: '✏️ Sửa',
      rev_btn_delete: '🗑️ Xóa',
      rev_rating_5: '★★★★★ 5 sao - Rất ngon',
      rev_rating_4: '★★★★☆ 4 sao - Ổn áp',
      rev_rating_3: '★★★☆☆ 3 sao - Bình thường',
      rev_rating_2: '★★☆☆☆ 2 sao - Chưa hài lòng',
      rev_rating_1: '★☆☆☆☆ 1 sao - Kém',
      rev_hyg_5: '🛡️ 5/5 - Rất sạch sẽ',
      rev_hyg_4: '🛡️ 4/5 - Khá sạch',
      rev_hyg_3: '🛡️ 3/5 - Tạm ổn',
      rev_hyg_2: '⚠️ 2/5 - Hơi bừa bộn',
      rev_hyg_1: '⚠️ 1/5 - Kém vệ sinh',
      toast_rev_saved: '✓ Đã lưu đánh giá của bạn vào CSDL!',
      toast_rev_updated: '✓ Đã cập nhật đánh giá!',
      toast_rev_deleted: '🗑️ Đã xóa đánh giá khỏi CSDL',

      // Preorder
      pre_eyebrow: 'Đặt món trước, đến là ăn',
      pre_title: 'Xác nhận đặt trước',
      pre_add_more: '+ Thêm món khác',
      pre_arrival_title: 'Bao lâu nữa bạn tới quán?',
      pre_arrival_sub: 'Quán sẽ căn giờ nấu để món vừa xong khi bạn tới.',
      pre_arr_5: '5 phút nữa em tới',
      pre_arr_10: '10 phút nữa tới',
      pre_arr_15: '15 phút nữa tới',
      pre_custom: 'Tùy chỉnh:',
      pre_arrive_at: 'Tới quán lúc',
      pre_mins_unit: '{m} phút',
      pre_pay_title: 'Thanh toán (mặc định Trả tại quán cho gọn)',
      pre_pay_cash_title: '✓ Trả tại quán (Khuyên dùng)',
      pre_pay_cash_sub: 'Tiền mặt / QR khi nhận món',
      pre_pay_momo_title: 'Ví MoMo QR',
      pre_pay_momo_sub: 'Lưu biên lai điện tử',
      pre_points_title: '⭐ Điểm sinh viên: {pts} điểm',
      pre_points_sub: 'Đổi 50 điểm để giảm ngay 5.000đ',
      pre_points_check: 'Giảm 5.000đ',
      pre_points_acc_title: '⭐ Tích điểm SV (+10 điểm/đơn)',
      pre_points_has: 'Bạn đang có {pts}/50 điểm để giảm 5.000đ.',
      pre_points_guest: 'Đăng nhập nhanh 1 chạm để tích & đổi voucher giảm 5.000đ.',
      pre_quick_auth: 'Đăng nhập nhanh',
      pre_note_title: 'Ghi chú cho quán',
      pre_note_ph: 'Vd: ít cay, không hành...',
      pre_summary_head: 'Tóm tắt đơn',
      pre_subtotal: 'Tạm tính ({n} món)',
      pre_voucher_row: 'Ưu đãi 50 điểm SV',
      pre_fee_label: 'Phí đặt trước',
      pre_fee_free: 'Miễn phí cho SV',
      pre_arrival_summary: 'Tới quán',
      pre_arrival_val: '{m} phút ({clock})',
      pre_submit_btn: '🚀 Chốt đơn • Đặt ngay',
      pre_submitting: 'Đang gửi đơn tới bếp...',

      // Quick dietary notes
      qnote_no_onion: 'Không hành',
      qnote_no_fat: 'Không mỡ',
      qnote_less_spicy: 'Ít cay',
      qnote_more_sauce: 'Nhiều sốt',
      qnote_ice_tea: 'Thêm trà đá',

      // Order Tracker (Screen 4)
      trk_ready_kicker: '🎉 Món đã sẵn sàng!',
      trk_wait_kicker: '✓ Cảm ơn bạn đã đặt trước!',
      trk_ready_headline: 'Đến quán nhận món thôi',
      trk_wait_headline: 'Đơn đã gửi tới quán',
      trk_pickup_label: 'MÃ NHẬN MÓN',
      trk_countdown_ready: 'Đưa mã cho quán khi tới',
      trk_countdown_wait: 'Món sẵn sàng sau',
      trk_s1_title: '1. Đã nhận đơn',
      trk_s1_desc: 'Quán đã xác nhận & giữ chỗ',
      trk_s2_title: '2. Đang làm món',
      trk_s2_desc: 'Bếp căn giờ nấu khớp lúc bạn tới',
      trk_s3_title: '3. Đã sẵn sàng',
      trk_s3_desc: 'Món nóng hổi đang chờ bạn',
      trk_dir_gmaps: '📍 Chỉ đường Google Maps →',
      trk_arriving: 'Hẹn tới quán',
      trk_pay_label: 'Thanh toán',
      trk_paid_badge: '✓ Đã thanh toán',
      trk_receipt_title: '🧾 Biên lai điện tử MoMo: {code}',
      trk_receipt_time: 'Xác nhận lúc: {time}',
      trk_note_label: 'Ghi chú',
      trk_btn_home: '🏠 Về trang chủ',
      trk_btn_fast: '⚡ Tua nhanh (demo)',
      trk_btn_all_orders: '🧾 Xem tất cả đơn trong CSDL',
      toast_ready_done: 'Món đã sẵn sàng! Mời bạn nhận món.',
      toast_already_done: 'Đơn đã hoàn tất — chúc bạn ăn ngon!',
      toast_complete_prev_step: 'Hãy hoàn thành bước trước để tiếp tục nhé!',

      // Roulette Modal
      rl_spin_sub: 'Đang tìm quán vắng & sạch cho bạn...',
      rl_eyebrow: 'APP CHỌN GIÚP BẠN',
      rl_bestseller: '★ BEST-SELLER',
      rl_confirm: '⚡ Chốt ngay món Best-seller',
      rl_reroll: '↻ Đổi gợi ý khác',
      rl_see_menu: '≡ Xem thêm món',
      rl_dish_meta: 'Ra món ~{prep} phút • Cách {dist}m ({walk}p đi bộ)',
      rl_proof_line: '🕒 Cập nhật {mins}p trước • {active} đơn đang chờ tại quán',

      // Overload Modal
      ov_title: 'Quán đang quá tải!',
      ov_desc_html: '{name} đang chờ <strong class="text-red">~{eta} phút</strong>. Nguy cơ muộn học!',
      ov_alt_kicker: 'Quán tương tự đang vắng',
      ov_btn_avoid: '⇄ Né quán đông – Đổi quán vắng',
      ov_btn_wait: 'Vẫn chấp nhận chờ',
      ov_alt_meta: 'Chờ ~{eta}p • {dist}m',

      // Map Modal
      map_eyebrow: 'BẢN ĐỒ THỰC TẾ QUANH ĐHBK HÀ NỘI',
      map_title: 'Vị trí các quán ăn quanh Bách Khoa',
      map_filter_all: 'Tất cả',
      map_filter_avail: '🟢 Đang vắng',
      map_filter_over: '🔴 Quá tải',
      map_status_html: '📍 Đang hiển thị <strong>{count} quán</strong> quanh Thư viện Tạ Quang Bửu — chọn quán để xem món hoặc chỉ đường',
      map_item_over: 'Quá tải ~{eta}p',
      map_item_ok: 'Vắng ~{eta}p',
      map_item_dir: '🧭 Chỉ đường Google Maps',
      map_item_view: '• Xem món →',

      // MoMo QR Modal
      momo_title: 'Quét mã QR để thanh toán',
      momo_sub: 'Mở ứng dụng Ví MoMo hoặc app ngân hàng hỗ trợ VietQR',
      momo_expire_prefix: 'Mã QR hết hạn sau',
      momo_memo_prefix: 'Nội dung CK:',
      momo_confirm_btn: '✓ Tôi đã quét mã & thanh toán',
      momo_switch_cash: 'Đổi sang trả tiền mặt tại quán',
      toast_momo_ok: '✓ Thanh toán MoMo thành công! Đã gửi đơn tới quán.',

      // Auth Modal
      auth_title: 'Tài khoản HUST Lunch',
      auth_sub: 'Lưu thông tin MSSV & theo dõi lịch sử đặt món trưa',
      auth_sso_btn: 'Đăng nhập 1 chạm Microsoft HUST (Demo)',
      auth_quick_ph: 'Hoặc nhập nhanh MSSV / SĐT (vd: 20220001)',
      auth_quick_go: 'Vào ngay',
      auth_divider: 'Hoặc tài khoản mật khẩu',
      auth_tab_login: 'Đăng nhập',
      auth_tab_register: 'Đăng ký',
      auth_id_label: 'Email HUST / MSSV / SĐT',
      auth_id_ph: 'vd: sv.hust@sis.hust.edu.vn hoặc 20220001',
      auth_pw_label: 'Mật khẩu',
      auth_pw_ph: 'Nhập mật khẩu',
      auth_fill_demo: '⚡ Điền nhanh tài khoản SV mẫu',
      auth_login_btn: 'Đăng nhập ngay',
      auth_reg_name: 'Họ và tên sinh viên',
      auth_reg_name_ph: 'vd: Nguyễn Văn An',
      auth_reg_mssv: 'MSSV',
      auth_reg_phone: 'Số điện thoại',
      auth_reg_pw: 'Mật khẩu (tối thiểu 6 ký tự)',
      auth_reg_pw2: 'Nhập lại mật khẩu',
      auth_reg_btn: 'Tạo tài khoản',
      auth_hist_title: 'Lịch sử đặt trước gần đây',
      auth_logout_btn: 'Đăng xuất',
      auth_pts_ready: '⭐ {pts} điểm SV (đủ giảm 5.000đ mỗi đơn)',
      auth_pts_need: '⭐ {pts}/50 điểm SV (tích thêm {need} điểm để giảm 5.000đ)',
      auth_hist_loading: 'Đang tải lịch sử đơn...',
      auth_hist_empty: 'Bạn chưa có đơn đặt trước nào.',
      auth_hist_view: 'Xem →',
      auth_pw_mismatch: 'Mật khẩu nhập lại chưa khớp',
      toast_welcome_back: 'Chào mừng {name} quay lại!',
      toast_reg_ok: 'Đăng ký thành công! Xin chào {name}',
      toast_logout: 'Đã đăng xuất tài khoản',
      toast_sso_ok: '✓ Đăng nhập Microsoft HUST ({name}) thành công!',
      toast_quick_ok: '✓ Xin chào {name} (+{pts} điểm SV)',

      // Orders Modal
      ord_eyebrow: 'DỮ LIỆU ĐƠN HÀNG THỰC TẾ TỪ DATABASE',
      ord_title: 'Đơn đang chờ & Lịch sử bếp HUST',
      ord_filter_all: 'Tất cả đơn',
      ord_filter_active: '🔥 Đang chờ bếp',
      ord_filter_ready: '✓ Đã sẵn sàng / Xong',
      ord_loading: 'Đang tải đơn hàng thật từ CSDL...',
      ord_empty: 'Chưa có đơn hàng nào trong nhóm này.',
      ord_st_received: '🕒 Đã nhận đơn',
      ord_st_preparing: '🍳 Bếp đang làm',
      ord_st_ready: '🎉 Đã sẵn sàng',
      ord_st_completed: '✓ Đã hoàn tất',
      ord_st_cancelled: '✕ Đã hủy',
      ord_btn_prep: '🍳 Bếp làm',
      ord_btn_ready: '🎉 Xong món',
      ord_btn_complete: '✓ Đã nhận',
      ord_btn_track: 'Theo dõi →',
      ord_meta_line: '{pay} {receipt} • Hẹn {mins}p • {time}',
      toast_ord_updated: '✓ Đã cập nhật đơn {id} → {status}',
      toast_lang_switched: 'Đã chuyển sang Tiếng Việt'
    },

    ja: {
      page_title: 'HUST Lunch Express — 3分でお店選び・事前予約・待たずにランチ',
      nav_step_1: '店を選ぶ',
      nav_step_2: 'メニュー',
      nav_step_3: '事前予約',
      nav_step_4: '受取状況',
      nav_map: 'マップ',
      nav_map_title: 'HUST周辺マップ & Googleマップを表示',
      nav_orders: '注文一覧',
      nav_orders_title: 'DBの実注文・厨房ステータス管理',
      nav_login: 'ログイン',
      nav_order_prefix: '注文',
      loading_home: 'ハノイ工科大学周辺の店舗データを読み込み中...',
      loading_detail: '店舗情報とメニューを読み込み中...',
      loading_preorder: '事前予約の準備をしています...',

      // Home
      hero_eyebrow: 'こんにちは、HUST（ハノイ工科大学）の学生さん',
      hero_title_html: '今日のランチ、<br>何食べる？',
      hero_desc: '3分で空いている店を選んで事前予約。到着したらすぐ食べて、午後の授業に間に合う！',
      search_placeholder: '店名・料理を検索... (例: フォー, バインミー)',
      stat_places: 'キャンパス周辺の店舗',
      stat_prep: '平均提供時間',
      stat_break: '45分の昼休みも余裕',
      roulette_badge: '🎯 ワンタップ・ルーレット',
      roulette_hero_title: 'おまかせ救済!',
      roulette_hero_desc: '迷ったらワンタップ！今空いていて衛生的なお店＋人気No.1メニューを自動提案します。',
      roulette_hero_btn: 'タップして回す →',
      map_banner_title: 'HUST周辺の飲食店マップ（{count}店舗）',
      map_banner_desc: '大学周辺の店舗位置や混雑状況を地図で確認し、Googleマップで徒歩ルートを開けます。',
      map_banner_btn: '🗺️ HUST周辺マップを開く',

      // Filters & Categories
      filter_budget: '予算:',
      filter_budget_all: 'すべての価格',
      filter_budget_35k: '💸 35,000đ以下',
      filter_building: '次の授業の場所:',
      building_library_tqb: '📍 タ・クアン・ブー図書館',
      building_d3_d5: '🏛️ D3・D5校舎',
      building_parabol: '⛩️ パラボラ正門',
      building_ktx_b10: '🏠 B1〜B10学生寮',
      cat_all: '今日のおすすめ',
      cat_com: 'ご飯もの',
      cat_bun_pho: '麺類 (ブン/フォー)',
      cat_fast_food: '軽食・ファストフード',
      qp_title: 'Quick-Pick 3',
      qp_all_title: 'HUST周辺の店舗一覧（{count}件）',
      qp_sub: '今すぐ入れる厳選3店舗：校舎から近い・空いている・清潔',
      search_results_title: '「{q}」の検索結果',
      search_results_count: '{count}件のお店が見つかりました',
      empty_search_html: '該当するお店がありません。フィルターを外すか <button type="button" id="btnEmptyRoulette">おまかせ救済</button> をお試しください！',
      empty_filter_html: '条件に一致するお店がありません。<button type="button" id="btnResetFiltersEmpty">価格フィルターを解除</button>',
      browse_count_note: '現在HUST周辺の実在店舗 {count}件を表示中',
      btn_show_less: '⬆ Quick-Pick 3 に折りたたむ',
      btn_show_all: '📋 すべての店舗を見る',

      // Restaurant Card
      status_overloaded: '混雑中 • 約{eta}分待ち',
      status_available: '空きあり • 約{eta}分待ち',
      updated_mins_ago: '{m}分前に更新',
      pending_orders: '待機注文 {n}件',
      bestseller_label: '人気No.1',
      combo_default: 'ランチセット',
      overload_hint: '混雑中 — 他店も検討推奨',
      walk_short: '徒歩{m}分',
      walk_long: '徒歩{m}分',
      gmaps_dir_title: 'Googleマップで道案内',

      // Detail & Menu
      btn_back: '← 戻る',
      callout_overloaded_title: '現在大変混雑しています（授業遅刻に注意！）',
      callout_overloaded_desc: '現在の待ち時間は <strong>約{eta}分</strong> です（DB待機中 <strong>{active}件</strong> • {mins}分前に更新）。',
      callout_alt_kicker: '近くの空いている類似店',
      callout_alt_eta: '約{eta}分待ち',
      callout_alt_title: '空いているお店へ移動',
      callout_green_title: '空いています • 待ち時間 約{eta}分',
      callout_green_desc: 'データ元: {source} • <strong>待機注文 {active}件</strong> • {mins}分前に更新',
      portion_prefix: 'ボリューム目安:',
      btn_hide_map: '🗺️ 地図を隠す',
      btn_show_map: '🗺️ Googleマップで場所を見る',
      btn_directions: '🧭 道案内 ({dist}m)',
      menu_peak_title: 'ピーク時クイックコンボ',
      menu_full_title: 'フルメニュー',
      menu_peak_sub: '5分以内で提供できるスピードメニューのみ',
      menu_full_sub: 'お店の全メニュー',
      mode_peak_btn: '🔥 ピーク時(時短)',
      mode_full_btn: '🍽️ 全メニュー',
      bestseller_tag: '★ 人気No.1',
      prep_mins_label: '調理 約{m}分',
      btn_add_cart: '+ カートに追加',
      btn_preorder_now: '今すぐ予約',
      peak_note: '11:30〜13:00は自動的にピーク時短モードになります（手動切替でデモ可能）。',
      addon_title: '🥤 かんたん追加サイド（冷たいお茶 / スープ / 大盛り）：',
      toast_added_cart: '「{name}」をカートに追加しました',
      toast_added_addon: '追加メニュー「{name}」をカートに追加しました',
      toast_switched_alt: '空いているお店に切り替えました',

      // Cart Sidebar
      cart_title: 'カート',
      cart_empty: '商品がまだありません。左側から選んでください。',
      cart_total: '合計',
      cart_proceed: '事前予約に進む →',

      // Reviews CRUD
      rev_heading: 'HUST生のリアル口コミ（{count}件）',
      rev_sub: '衛生・満足度スコア: ★ {score} • 口コミの投稿・編集・削除（DB保存）が可能です',
      rev_btn_open: '✍ レビューを書く',
      rev_btn_close: '✕ フォームを閉じる',
      rev_author_label: 'お名前（学生名）',
      rev_author_ph: '例: グエン・ミン・ドゥック',
      rev_mssv_label: '学籍番号（任意）',
      rev_wait_label: '実際の待ち時間（分）',
      rev_rating_label: '総合評価（1〜5つ星）',
      rev_hygiene_label: '清潔さ・衛生面（1〜5）',
      rev_comment_label: '味・量・提供スピードの感想',
      rev_comment_ph: '例: ご飯の量が多くて、事前予約どおり3分で提供されました！',
      rev_img_label: '料理写真のURL（任意）',
      rev_save_btn: '💾 レビューを投稿',
      rev_empty: 'まだレビューがありません。最初の口コミを投稿してみましょう！',
      rev_edit_heading: '{name} さんのレビューを編集',
      rev_edit_star: '総合評価',
      rev_edit_hygiene: '衛生面',
      rev_edit_wait: '実際の待ち(分)',
      rev_cancel: 'キャンセル',
      rev_save_changes: '変更を保存',
      rev_just_now: 'たった今',
      rev_mins_ago: '{m}分前',
      rev_hours_ago: '{h}時間前',
      rev_wait_badge: '⏱ 実待ち {m}分',
      rev_btn_edit: '✏️ 編集',
      rev_btn_delete: '🗑️ 削除',
      rev_rating_5: '★★★★★ 5つ星 - 最高！',
      rev_rating_4: '★★★★☆ 4つ星 - 美味しい',
      rev_rating_3: '★★★☆☆ 3つ星 - 普通',
      rev_rating_2: '★★☆☆☆ 2つ星 - いまいち',
      rev_rating_1: '★☆☆☆☆ 1つ星 - 不満',
      rev_hyg_5: '🛡️ 5/5 - とても清潔',
      rev_hyg_4: '🛡️ 4/5 - きれい',
      rev_hyg_3: '🛡️ 3/5 - 普通',
      rev_hyg_2: '⚠️ 2/5 - やや雑然',
      rev_hyg_1: '⚠️ 1/5 - 衛生面に不安',
      toast_rev_saved: '✓ レビューをデータベースに保存しました！',
      toast_rev_updated: '✓ レビューを更新しました！',
      toast_rev_deleted: '🗑️ レビューを削除しました',

      // Preorder
      pre_eyebrow: '事前注文して並ばず食べる',
      pre_title: '事前予約の確認',
      pre_add_more: '+ 他の料理を追加',
      pre_arrival_title: 'あと何分でお店に着きますか？',
      pre_arrival_sub: '到着時刻に合わせて調理し、できたてをご用意します。',
      pre_arr_5: '5分後に到着',
      pre_arr_10: '10分後に到着',
      pre_arr_15: '15分後に到着',
      pre_custom: 'カスタム:',
      pre_arrive_at: '到着予定時刻',
      pre_mins_unit: '{m}分',
      pre_pay_title: 'お支払い方法（店頭払いがデフォルト）',
      pre_pay_cash_title: '✓ お店で支払う（おすすめ）',
      pre_pay_cash_sub: '受取時に現金 / QR決済',
      pre_pay_momo_title: 'MoMo QR決済',
      pre_pay_momo_sub: '電子領収書を保存',
      pre_points_title: '⭐ HUST学生ポイント: {pts} pt',
      pre_points_sub: '50pt使って 5,000đ 割引する',
      pre_points_check: '5,000đ 割引',
      pre_points_acc_title: '⭐ 学生ポイント（1注文 +10pt）',
      pre_points_has: '現在 {pts}/50pt（50ptで 5,000đ 割引）',
      pre_points_guest: 'ワンタップログインでポイントを貯めて 5,000đ 割引！',
      pre_quick_auth: 'かんたんログイン',
      pre_note_title: 'お店への要望・メモ',
      pre_note_ph: '例: 辛さ控えめ、ネギ抜き...',
      pre_summary_head: '注文サマリー',
      pre_subtotal: '小計（{n}品）',
      pre_voucher_row: 'HUST学生ポイント割引',
      pre_fee_label: '事前予約手数料',
      pre_fee_free: '学生無料',
      pre_arrival_summary: '到着予定',
      pre_arrival_val: '{m}分後（{clock}）',
      pre_submit_btn: '🚀 注文を確定する',
      pre_submitting: '厨房へ送信中...',

      // Quick dietary notes
      qnote_no_onion: 'ネギ抜き',
      qnote_no_fat: '脂身なし',
      qnote_less_spicy: '辛さ控えめ',
      qnote_more_sauce: 'ソース多め',
      qnote_ice_tea: '冷たいお茶追加',

      // Order Tracker (Screen 4)
      trk_ready_kicker: '🎉 お料理ができました！',
      trk_wait_kicker: '✓ ご予約ありがとうございます！',
      trk_ready_headline: 'お店で受け取りましょう',
      trk_wait_headline: 'お店へ注文を送信しました',
      trk_pickup_label: '受取番号',
      trk_countdown_ready: '来店時にこの番号を見せてください',
      trk_countdown_wait: '完成まであと',
      trk_s1_title: '1. 注文受付完了',
      trk_s1_desc: 'お店が確認し席・枠を確保しました',
      trk_s2_title: '2. 調理中',
      trk_s2_desc: '到着時間に合わせて調理しています',
      trk_s3_title: '3. 受取可能',
      trk_s3_desc: 'できたてのお料理が待っています',
      trk_dir_gmaps: '📍 Googleマップで道案内 →',
      trk_arriving: '来店予定',
      trk_pay_label: 'お支払い',
      trk_paid_badge: '✓ 支払済み',
      trk_receipt_title: '🧾 MoMo電子領収書: {code}',
      trk_receipt_time: '決済時刻: {time}',
      trk_note_label: 'メモ',
      trk_btn_home: '🏠 ホームへ戻る',
      trk_btn_fast: '⚡ 早送り（デモ）',
      trk_btn_all_orders: '🧾 DB内の全注文を見る',
      toast_ready_done: '料理が完成しました！店頭でお受け取りください。',
      toast_already_done: 'この注文は完了しています。ごゆっくりどうぞ！',
      toast_complete_prev_step: '前のステップを完了してから進んでください！',

      // Roulette Modal
      rl_spin_sub: '空いていて清潔なお店を探しています...',
      rl_eyebrow: 'アプリのおすすめ結果',
      rl_bestseller: '★ 人気No.1',
      rl_confirm: '⚡ この看板メニューで即決予約',
      rl_reroll: '↻ 別のお店にする',
      rl_see_menu: '≡ 他のメニューを見る',
      rl_dish_meta: '提供 約{prep}分 • 距離 {dist}m（徒歩{walk}分）',
      rl_proof_line: '🕒 {mins}分前に更新 • 現在の待機注文 {active}件',

      // Overload Modal
      ov_title: 'お店が大変混雑しています！',
      ov_desc_html: '{name} は現在 <strong class="text-red">約{eta}分待ち</strong> です。授業に遅れる恐れがあります！',
      ov_alt_kicker: '近くの空いている類似店',
      ov_btn_avoid: '⇄ 混雑回避・空いている店に変更',
      ov_btn_wait: 'このまま待つのを了承する',
      ov_alt_meta: '約{eta}分待ち • {dist}m',

      // Map Modal
      map_eyebrow: 'ハノイ工科大学周辺の実店舗マップ',
      map_title: 'HUST周辺の飲食店ロケーション',
      map_filter_all: 'すべて',
      map_filter_avail: '🟢 空きあり',
      map_filter_over: '🔴 混雑中',
      map_status_html: '📍 タ・クアン・ブー図書館周辺の <strong>{count}店舗</strong> を表示中 — お店を選んでメニューや経路を確認',
      map_item_over: '混雑 約{eta}分',
      map_item_ok: '空き 約{eta}分',
      map_item_dir: '🧭 Googleマップ道案内',
      map_item_view: '• メニューを見る →',

      // MoMo QR Modal
      momo_title: 'QRコードをスキャンしてお支払い',
      momo_sub: 'MoMoウォレットまたはVietQR対応銀行アプリで読み取ってください',
      momo_expire_prefix: 'QR有効期限:',
      momo_memo_prefix: '振込メモ:',
      momo_confirm_btn: '✓ スキャン＆支払いを完了しました',
      momo_switch_cash: '店頭での現金払いに切り替える',
      toast_momo_ok: '✓ MoMo決済が完了しました！お店へ注文を送信しました。',

      // Auth Modal
      auth_title: 'HUST Lunch アカウント',
      auth_sub: '学籍番号・ランチ予約履歴・学生ポイントを保存',
      auth_sso_btn: 'Microsoft HUST ワンタップログイン (Demo)',
      auth_quick_ph: 'または 学籍番号 / 電話番号で即ログイン (例: 20220001)',
      auth_quick_go: 'すぐに入る',
      auth_divider: 'または通常アカウント',
      auth_tab_login: 'ログイン',
      auth_tab_register: '新規登録',
      auth_id_label: 'HUSTメール / 学籍番号 / 電話番号',
      auth_id_ph: '例: sv.hust@sis.hust.edu.vn または 20220001',
      auth_pw_label: 'パスワード',
      auth_pw_ph: 'パスワードを入力',
      auth_fill_demo: '⚡ デモ学生アカウントを自動入力',
      auth_login_btn: 'ログインする',
      auth_reg_name: '学生氏名',
      auth_reg_name_ph: '例: グエン・ヴァン・アン',
      auth_reg_mssv: '学籍番号 (MSSV)',
      auth_reg_phone: '電話番号',
      auth_reg_pw: 'パスワード（6文字以上）',
      auth_reg_pw2: 'パスワード（再入力）',
      auth_reg_btn: 'アカウントを作成',
      auth_hist_title: '最近の事前予約履歴',
      auth_logout_btn: 'ログアウト',
      auth_pts_ready: '⭐ {pts} 学生ポイント（毎注文 5,000đ 割引利用可能）',
      auth_pts_need: '⭐ {pts}/50 ポイント（あと {need}pt で 5,000đ 割引）',
      auth_hist_loading: '予約履歴を読み込み中...',
      auth_hist_empty: 'まだ事前予約の履歴がありません。',
      auth_hist_view: '詳細 →',
      auth_pw_mismatch: '確認用パスワードが一致しません',
      toast_welcome_back: 'おかえりなさい、{name} さん！',
      toast_reg_ok: '登録が完了しました！ようこそ {name} さん',
      toast_logout: 'ログアウトしました',
      toast_sso_ok: '✓ Microsoft HUST ({name}) でログインしました！',
      toast_quick_ok: '✓ こんにちは {name} さん (+{pts} 学生ポイント)',

      // Orders Modal
      ord_eyebrow: 'DATABASE 実注文・厨房連携ビュー',
      ord_title: '待機中の注文 & HUST厨房履歴',
      ord_filter_all: 'すべて',
      ord_filter_active: '🔥 調理・受付中',
      ord_filter_ready: '✓ 受取可・完了',
      ord_loading: 'DBから実際の注文データを読み込み中...',
      ord_empty: 'この条件に該当する注文はありません。',
      ord_st_received: '🕒 受付済み',
      ord_st_preparing: '🍳 調理中',
      ord_st_ready: '🎉 受取可能',
      ord_st_completed: '✓ 受取完了',
      ord_st_cancelled: '✕ キャンセル',
      ord_btn_prep: '🍳 調理開始',
      ord_btn_ready: '🎉 完成通知',
      ord_btn_complete: '✓ 受取済にする',
      ord_btn_track: '状況を見る →',
      ord_meta_line: '{pay} {receipt} • 来店 {mins}分後 • {time}',
      toast_ord_updated: '✓ 注文 {id} を {status} に更新しました',
      toast_lang_switched: '日本語に切り替えました'
    }
  };

  const BADGE_MAP = {
    vi: {
      clean: 'Quán sạch sẽ',
      under_5min: 'Lên món <5p',
      hust_favorite: 'SV HUST hay ăn'
    },
    ja: {
      clean: '清潔・衛生的',
      under_5min: '提供 5分以内',
      hust_favorite: 'HUST生に人気'
    }
  };

  const DATA_SOURCE_JA_MAP = {
    'Xác nhận chủ quán & đơn hàng thực tế HUST': '店主確認 & HUST実注文データ',
    'OpenStreetMap HUST + SV Bách Khoa xác thực': 'OpenStreetMap + HUST生認証データ',
    'Đơn hàng thực tế HUST': 'HUST実注文データ'
  };

  const CATEGORY_JA_HINTS = {
    com: 'ご飯・定食',
    bun_pho: '麺類・フォー/ブン',
    fast_food: 'パン・軽食'
  };

  const PORTION_GLOSSARY = [
    ['Suất cơm đầy đặn, kèm canh + trà đá miễn phí', 'ご飯たっぷり＋スープ＆冷たいお茶無料'],
    ['1 bát đầy ú ụ, xin thêm bún/quẩy thoải mái', '大盛り1杯、ブン（麺）おかわり自由'],
    ['Phần ăn no căng đến chiều, có nước kèm', '午後までしっかり満腹セット＋ドリンク付'],
    ['Suất đầy đặn chuẩn sinh viên HUST', 'HUST学生向けの満腹ボリューム'],
    ['Khay cơm ký túc xá đầy đặn, kèm canh free', '学生食堂の大盛りプレート＋スープ無料'],
    ['Suất sinh viên siêu rẻ, phục vụ ngay tại khuôn viên', '学内で格安＆スピード提供'],
    ['Không gian sạch sẽ máy lạnh, phần ăn vừa vặn', '冷房完備の清潔な店内でちょうど良い量'],
    ['Nhiều cơm, lấy thêm cơm & canh không tính tiền', 'ご飯多め＆おかわり・スープ無料'],
    ['Niêu gang cháy giòn no nê đến chiều', 'おこげが香ばしい土鍋ご飯セット'],
    ['Bát đầy ốc giòn sần sật, nhiều đậu rán nóng', 'タニシと揚げ豆腐たっぷりの熱々ブン']
  ];

  function detectInitialLang() {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlLang = urlParams.get('lang');
      if (urlLang === 'ja' || urlLang === 'vi') {
        localStorage.setItem(LANG_STORAGE_KEY, urlLang);
        return urlLang;
      }
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'ja' || saved === 'vi') return saved;
    } catch {
      // ignore storage failure
    }
    return 'vi';
  }

  let currentLang = detectInitialLang();

  function formatParams(str, params) {
    if (!params) return str;
    return str.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : `{${k}}`));
  }

  function t(key, params) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.vi;
    const raw = dict[key] !== undefined ? dict[key] : TRANSLATIONS.vi[key] ?? key;
    return formatParams(raw, params);
  }

  function getLang() {
    return currentLang;
  }

  function setLang(nextLang) {
    if (nextLang !== 'vi' && nextLang !== 'ja') return;
    currentLang = nextLang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore
    }
    applyStaticTranslations();
  }

  function badgeLabel(code, fallbackLabel) {
    return (BADGE_MAP[currentLang] && BADGE_MAP[currentLang][code]) || fallbackLabel || code;
  }

  function translateDataSource(src) {
    if (currentLang !== 'ja') return src;
    return DATA_SOURCE_JA_MAP[src] || src;
  }

  function translatePortionNote(note, category) {
    if (currentLang !== 'ja') return note;
    for (const [viText, jaText] of PORTION_GLOSSARY) {
      if (note === viText) return jaText;
    }
    return `${CATEGORY_JA_HINTS[category] || '学生向け'} • しっかり満足ボリューム`;
  }

  function applyStaticTranslations() {
    document.documentElement.lang = currentLang;
    document.title = t('page_title');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (key) el.innerHTML = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key));
    });
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const isAct = btn.getAttribute('data-lang-btn') === currentLang;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
  }

  window.I18N = {
    t,
    getLang,
    setLang,
    badgeLabel,
    translateDataSource,
    translatePortionNote,
    applyStaticTranslations
  };
})();
