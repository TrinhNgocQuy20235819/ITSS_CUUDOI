/**
 * Dữ liệu thực tế 52 quán ăn quanh Đại học Bách Khoa Hà Nội (HUST)
 * Nguồn: 15 quán tinh chọn HUST + 37 địa điểm thực tế từ OpenStreetMap Overpass API
 * Kèm tọa độ các tòa nhà HUST, đánh giá sinh viên thật và lịch sử đơn hàng khởi tạo trong CSDL.
 */

const HUST_CENTER = {
  "lat": 21.0046,
  "lng": 105.8431,
  "name": "Thư viện Tạ Quang Bửu - ĐHBK Hà Nội"
};

const HUST_BUILDINGS = [
  {
    "id": "library_tqb",
    "name": "Thư viện Tạ Quang Bửu",
    "lat": 21.0046,
    "lng": 105.8431
  },
  {
    "id": "d3_d5",
    "name": "Tòa nhà D3 - D5",
    "lat": 21.0041,
    "lng": 105.8448
  },
  {
    "id": "parabol",
    "name": "Cổng Parabol (Giải Phóng)",
    "lat": 21.0063,
    "lng": 105.8412
  },
  {
    "id": "ktx_b10",
    "name": "Ký túc xá B1 - B10",
    "lat": 21.0033,
    "lng": 105.8466
  }
];

const SEED_RESTAURANTS = [
  {
    "id": "com-rang-co-lien",
    "name": "Cơm rang cô Liên",
    "address": "12 Ngõ Tự Do, Trần Đại Nghĩa",
    "category": "com",
    "distance_meters": 150,
    "walk_minutes": 2,
    "crowd_status": "empty",
    "eta_minutes": 3,
    "hygiene_score": 4.8,
    "review_count": 1200,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0034,
    "lng": 105.8449,
    "menus": [
      {
        "id": "m-lien-1",
        "dish_name": "Cơm rang dưa bò",
        "description": "Cơm chiên hạt tơi, dưa chua giòn và bò xào mềm nóng hổi.",
        "price": 40000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh chua + trà đá miễn phí",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-lien-2",
        "dish_name": "Cơm rang gà xé giòn",
        "description": "Gà ta xé phay rim mắm tỏi ăn kèm cơm rang nghệ.",
        "price": 38000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm dưa góp + trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-lien-3",
        "dish_name": "Cơm rang thập cẩm trứng ốp",
        "description": "Lạp xưởng, xúc xích, chả lụa và 1 trứng ốp la lòng đào.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh rau ngót + khăn lạnh",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-lien-4",
        "dish_name": "Cơm rang hải sản đặc biệt (xào chảo riêng)",
        "description": "Tôm mực tươi xào cần tỏi theo yêu cầu, mất thời gian chế biến.",
        "price": 50000,
        "prep_minutes": 12,
        "is_peak_combo": false,
        "combo_includes": "Kèm canh ngao",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "com-rang-co-lien-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "Suất cơm đầy đặn, kèm canh + trà đá miễn phí",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:25:42.421Z"
  },
  {
    "id": "com-rang-bep-nha",
    "name": "Cơm rang Bếp Nhà",
    "address": "15 Tạ Quang Bửu, Hai Bà Trưng",
    "category": "com",
    "distance_meters": 400,
    "walk_minutes": 5,
    "crowd_status": "medium",
    "eta_minutes": 10,
    "hygiene_score": 4.5,
    "review_count": 640,
    "trust_badges": [
      "hust_favorite",
      "clean"
    ],
    "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0056,
    "lng": 105.8452,
    "menus": [
      {
        "id": "m-bep-1",
        "dish_name": "Cơm rang tám",
        "description": "Tôm tươi, trứng, hành chiên giòn thơm nức.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Tôm tươi, trứng, hành + trà đá",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bep-2",
        "dish_name": "Cơm rang mực",
        "description": "Mực ống giòn sần sật đảo lửa lớn cùng rau cải.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Mực ống giòn sần sật + canh rong biển",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bep-3",
        "dish_name": "Cơm rang thập cẩm",
        "description": "Đùi vịt, dưa chua, xá xíu đầy đặn chuẩn suất sinh viên.",
        "price": 40000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Đùi vịt, dưa chua + trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bep-4",
        "dish_name": "Cơm niêu bò sốt tiêu đen (nướng niêu)",
        "description": "Niêu gang giữ nhiệt nướng chậm ngoài giờ cao điểm.",
        "price": 55000,
        "prep_minutes": 14,
        "is_peak_combo": false,
        "combo_includes": "Kèm salad trộn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "com-rang-bep-nha-sv35",
        "dish_name": "Suất Sinh viên Tiết Kiệm - Cơm",
        "description": "Suất trưa vừa vặn cho sinh viên Bách Khoa, ra món cực nhanh.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh + trà đá miễn phí",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "com-rang-bep-nha-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "Suất cơm đầy đặn, kèm canh + trà đá miễn phí",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:24:42.421Z"
  },
  {
    "id": "com-tho-bach-khoa",
    "name": "Cơm Thố Bách Khoa 157",
    "address": "157 Trần Đại Nghĩa, Hai Bà Trưng",
    "category": "com",
    "distance_meters": 240,
    "walk_minutes": 3,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.9,
    "review_count": 1450,
    "trust_badges": [
      "clean",
      "under_5min",
      "hust_favorite"
    ],
    "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0029,
    "lng": 105.8458,
    "menus": [
      {
        "id": "m-tho-1",
        "dish_name": "Cơm thố gà nướng mật ong",
        "description": "Đùi gà nướng mật ong da giòn, cơm cháy giòn đáy thố.",
        "price": 42000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm kim chi + canh cải + trà đá",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-tho-2",
        "dish_name": "Cơm thố xá xíu Quảng Đông",
        "description": "Thịt xá xíu mềm thơm rưới sốt đậm đà.",
        "price": 40000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh rong biển + dưa góp",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-tho-3",
        "dish_name": "Cơm thố bò xào nấm",
        "description": "Thịt bò mềm sốt dầu hào nấm hương.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-tho-4",
        "dish_name": "Cơm thố đặc biệt 3 vị (xếp thố riêng)",
        "description": "Tổng hợp gà nướng, xá xíu, bò sốt nướng lâu.",
        "price": 58000,
        "prep_minutes": 12,
        "is_peak_combo": false,
        "combo_includes": "Kèm trứng ốp + nước ngọt",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "com-tho-bach-khoa-sv35",
        "dish_name": "Suất Sinh viên Tiết Kiệm - Cơm",
        "description": "Suất trưa vừa vặn cho sinh viên Bách Khoa, ra món cực nhanh.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh + trà đá miễn phí",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "com-tho-bach-khoa-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "Suất cơm đầy đặn, kèm canh + trà đá miễn phí",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:23:42.421Z"
  },
  {
    "id": "com-suat-ktx-b10",
    "name": "Cơm Suất KTX B10 HUST",
    "address": "Sảnh Tầng 1 KTX B10, Ngõ Tự Do",
    "category": "com",
    "distance_meters": 110,
    "walk_minutes": 2,
    "crowd_status": "empty",
    "eta_minutes": 2,
    "hygiene_score": 4.9,
    "review_count": 1890,
    "trust_badges": [
      "clean",
      "under_5min",
      "hust_favorite"
    ],
    "image_url": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0038,
    "lng": 105.8442,
    "menus": [
      {
        "id": "m-b10-1",
        "dish_name": "Cơm suất tự chọn 4 món",
        "description": "1 món mặn chính + trứng/đậu + 2 rau + cơm canh no nê.",
        "price": 30000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh chua + trà đá tự rót",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-b10-2",
        "dish_name": "Cơm ba chỉ kho trứng cút",
        "description": "Thịt ba chỉ mềm rục nước dừa và 3 trứng cút vàng.",
        "price": 30000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Kèm rau luộc + nước mắm",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-b10-3",
        "dish_name": "Cơm cá basa sốt cà chua",
        "description": "Cá basa phi lê sốt cà thì là đưa cơm.",
        "price": 32000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh rau muống dầm sấu",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "com-suat-ktx-b10-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "Suất cơm đầy đặn, kèm canh + trà đá miễn phí",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:22:42.421Z"
  },
  {
    "id": "com-tam-le-thanh-nghi",
    "name": "Cơm Tấm Sườn Bì Anh Ba",
    "address": "60 Lê Thanh Nghị, Hai Bà Trưng",
    "category": "com",
    "distance_meters": 360,
    "walk_minutes": 5,
    "crowd_status": "crowded",
    "eta_minutes": 19,
    "hygiene_score": 4.4,
    "review_count": 510,
    "trust_badges": [
      "hust_favorite"
    ],
    "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0018,
    "lng": 105.8446,
    "menus": [
      {
        "id": "m-ba-1",
        "dish_name": "Cơm tấm sườn nướng chả trứng",
        "description": "Sườn cốt lết nướng than hoa, hiện quán đang rất đông khách.",
        "price": 42000,
        "prep_minutes": 19,
        "is_peak_combo": false,
        "combo_includes": "Kèm canh sườn + đồ chua",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-ba-2",
        "dish_name": "Cơm tấm gà nướng mật ong",
        "description": "Đùi gà nướng mật ong mỡ hành.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-ba-3",
        "dish_name": "Cơm tấm sườn bì đặc biệt",
        "description": "Full sườn, bì, chả, trứng ốp la.",
        "price": 52000,
        "prep_minutes": 18,
        "is_peak_combo": false,
        "combo_includes": "Kèm canh khổ qua",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "com-tam-le-thanh-nghi-sv35",
        "dish_name": "Suất Sinh viên Tiết Kiệm - Cơm",
        "description": "Suất trưa vừa vặn cho sinh viên Bách Khoa, ra món cực nhanh.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh + trà đá miễn phí",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "com-tam-le-thanh-nghi-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "Suất cơm đầy đặn, kèm canh + trà đá miễn phí",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:21:42.421Z"
  },
  {
    "id": "bun-cha-ta-quang-buu",
    "name": "Bún chả Tạ Quang Bửu",
    "address": "61 Tạ Quang Bửu, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 200,
    "walk_minutes": 3,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.7,
    "review_count": 1500,
    "trust_badges": [
      "under_5min",
      "clean",
      "hust_favorite"
    ],
    "image_url": "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0042,
    "lng": 105.8456,
    "menus": [
      {
        "id": "m-bc-1",
        "dish_name": "Bún chả suất thường",
        "description": "Chả nướng than, nước chấm chua ngọt, rau sống tươi.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm rau sống + trà đá",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bc-2",
        "dish_name": "Bún chả đặc biệt",
        "description": "Thêm chả viên & nem rán giòn rụm.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Thêm chả viên, nem + trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bc-3",
        "dish_name": "Nem rán (2 cái)",
        "description": "Nem rán giòn nhân thịt mộc nhĩ nóng hổi.",
        "price": 15000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Kèm nước chấm tỏi ớt",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bc-4",
        "dish_name": "Bún chả suất đại gia (nướng theo lượt)",
        "description": "Đĩa thịt nướng 2 lạng đầy đặn ăn nhóm.",
        "price": 65000,
        "prep_minutes": 12,
        "is_peak_combo": false,
        "combo_includes": "Kèm 2 trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "bun-cha-ta-quang-buu-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "1 bát đầy ú ụ, xin thêm bún/quẩy thoải mái",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:20:42.421Z"
  },
  {
    "id": "bun-bo-hue-o-ha",
    "name": "Bún bò Huế O Hà",
    "address": "110 E3 Lê Thanh Nghị, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 350,
    "walk_minutes": 4,
    "crowd_status": "medium",
    "eta_minutes": 8,
    "hygiene_score": 4.6,
    "review_count": 720,
    "trust_badges": [
      "clean",
      "hust_favorite"
    ],
    "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0022,
    "lng": 105.8451,
    "menus": [
      {
        "id": "m-oha-1",
        "dish_name": "Bún bò giò hoa",
        "description": "Nạm bò thái lát, giò hoa mềm, nước dùng sả ruốc chuẩn Huế.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm rau chuối bào + trà đá",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-oha-2",
        "dish_name": "Bún bò tái chả cua",
        "description": "Thịt bò tái mềm kèm 2 viên chả cua thơm béo.",
        "price": 40000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm rau sống",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-oha-3",
        "dish_name": "Bún mọc sườn chua",
        "description": "Sườn non hầm mềm và mọc nấm thanh đạm.",
        "price": 38000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm quẩy giòn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "bun-bo-hue-o-ha-sv35",
        "dish_name": "Suất Sinh viên Tiết Kiệm - Bún",
        "description": "Suất trưa vừa vặn cho sinh viên Bách Khoa, ra món cực nhanh.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh + trà đá miễn phí",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "bun-bo-hue-o-ha-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "1 bát đầy ú ụ, xin thêm bún/quẩy thoải mái",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:19:42.421Z"
  },
  {
    "id": "pho-bo-thanh-long",
    "name": "Phở bò Thành Long",
    "address": "42 Lê Thanh Nghị, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 300,
    "walk_minutes": 4,
    "crowd_status": "crowded",
    "eta_minutes": 20,
    "hygiene_score": 4.7,
    "review_count": 2400,
    "trust_badges": [
      "hust_favorite",
      "clean"
    ],
    "image_url": "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0019,
    "lng": 105.8439,
    "menus": [
      {
        "id": "m-tl-1",
        "dish_name": "Phở bò tái",
        "description": "Phở bò gia truyền nước dùng ngọt xương, hiện rất đông khách.",
        "price": 45000,
        "prep_minutes": 20,
        "is_peak_combo": false,
        "combo_includes": "Kèm 2 quẩy nóng",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-tl-2",
        "dish_name": "Phở bò chín nạm",
        "description": "Thịt nạm gầu thái mỏng vừa miệng.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-tl-3",
        "dish_name": "Phở sốt vang đặc biệt",
        "description": "Thịt bò hầm rượu vang ngũ vị hương.",
        "price": 50000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm quẩy giòn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "pho-bo-thanh-long-sv35",
        "dish_name": "Suất Sinh viên Tiết Kiệm - Phở",
        "description": "Suất trưa vừa vặn cho sinh viên Bách Khoa, ra món cực nhanh.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh + trà đá miễn phí",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "pho-bo-thanh-long-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "1 bát đầy ú ụ, xin thêm bún/quẩy thoải mái",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:18:42.421Z"
  },
  {
    "id": "pho-ga-parabol",
    "name": "Phở Gà Ta Cổng Parabol",
    "address": "08 Giải Phóng (Gần Cổng Parabol HUST)",
    "category": "bun_pho",
    "distance_meters": 170,
    "walk_minutes": 2,
    "crowd_status": "empty",
    "eta_minutes": 3,
    "hygiene_score": 4.8,
    "review_count": 980,
    "trust_badges": [
      "clean",
      "under_5min",
      "hust_favorite"
    ],
    "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0059,
    "lng": 105.8414,
    "menus": [
      {
        "id": "m-para-1",
        "dish_name": "Phở gà ta đùi chặt",
        "description": "Thịt gà ta da vàng giòn, nước dùng trong ngọt thanh.",
        "price": 38000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm quẩy + trà đá",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-para-2",
        "dish_name": "Phở gà trộn xì dầu hành phi",
        "description": "Bánh phở dai trộn sốt tỏi ớt hành phi thơm lừng.",
        "price": 40000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm bát nước dùng nóng",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-para-3",
        "dish_name": "Miến gà măng khô",
        "description": "Miến dong dai kèm măng khô ninh mềm.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "pho-ga-parabol-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "1 bát đầy ú ụ, xin thêm bún/quẩy thoải mái",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:17:42.421Z"
  },
  {
    "id": "bun-rieu-huyen-anh",
    "name": "Bún Riêu Tóp Mỡ Ngõ Tự Do",
    "address": "26 Ngõ Tự Do, Trần Đại Nghĩa",
    "category": "bun_pho",
    "distance_meters": 190,
    "walk_minutes": 3,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.8,
    "review_count": 860,
    "trust_badges": [
      "clean",
      "under_5min",
      "hust_favorite"
    ],
    "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0031,
    "lng": 105.8453,
    "menus": [
      {
        "id": "m-rieu-1",
        "dish_name": "Bún riêu cua bò tóp mỡ",
        "description": "Gạch cua đồng béo ngậy, tóp mỡ giòn tan, nước dùng thanh.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm rau sống thái nhỏ + trà đá",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-rieu-2",
        "dish_name": "Bún riêu giò tai đậu rán",
        "description": "Giò tai sần sật kèm đậu mơ rán vàng.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm rau sống",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-rieu-3",
        "dish_name": "Bún riêu thập cẩm full topping",
        "description": "Đầy đủ bò, giò, trứng vịt lộn, tóp mỡ.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "bun-rieu-huyen-anh-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "1 bát đầy ú ụ, xin thêm bún/quẩy thoải mái",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:16:42.421Z"
  },
  {
    "id": "banh-mi-hoi-an",
    "name": "Bánh mì Hội An",
    "address": "24 Tạ Quang Bửu, Hai Bà Trưng",
    "category": "fast_food",
    "distance_meters": 80,
    "walk_minutes": 1,
    "crowd_status": "empty",
    "eta_minutes": 3,
    "hygiene_score": 4.9,
    "review_count": 3100,
    "trust_badges": [
      "clean",
      "under_5min",
      "hust_favorite"
    ],
    "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0049,
    "lng": 105.8439,
    "menus": [
      {
        "id": "m-bmha-1",
        "dish_name": "Bánh mì thập cẩm",
        "description": "Vỏ giòn rụm, nhân thịt nướng, pate bơ trứng và sốt Hội An.",
        "price": 25000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Kèm khăn giấy + tương ớt Hội An",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bmha-2",
        "dish_name": "Bánh mì gà nướng phô mai",
        "description": "Ức gà nướng mật ong phủ sốt phô mai béo ngậy.",
        "price": 28000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm trà tắc",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bmha-3",
        "dish_name": "Combo Bánh mì + Sữa đậu nành",
        "description": "Combo bữa trưa cấp tốc trong 2 phút.",
        "price": 30000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "1 bánh mì thập cẩm + 1 sữa đậu nành",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "banh-mi-hoi-an-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "Phần ăn no căng đến chiều, có nước kèm",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:15:42.421Z"
  },
  {
    "id": "banh-mi-que-hai-phong",
    "name": "Bánh mì que Hải Phòng",
    "address": "32 Tạ Quang Bửu, Hai Bà Trưng",
    "category": "fast_food",
    "distance_meters": 120,
    "walk_minutes": 2,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.6,
    "review_count": 910,
    "trust_badges": [
      "under_5min",
      "clean"
    ],
    "image_url": "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0045,
    "lng": 105.8445,
    "menus": [
      {
        "id": "m-bmq-1",
        "dish_name": "Combo 3 que pate",
        "description": "Bánh mì que nướng giòn phết pate gan béo ngậy + chí chương.",
        "price": 20000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Tặng kèm tương ớt chí chương",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bmq-2",
        "dish_name": "Combo 5 que pate + trà đá",
        "description": "Suất ăn no cho nam sinh viên Bách Khoa.",
        "price": 32000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm 1 cốc trà đá lớn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bmq-3",
        "dish_name": "Bánh mì que xúc xích phô mai (3 cái)",
        "description": "Nướng giòn kẹp xúc xích và phô mai lát.",
        "price": 27000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm tương ớt",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "banh-mi-que-hai-phong-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "Phần ăn no căng đến chiều, có nước kèm",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:14:42.421Z"
  },
  {
    "id": "burger-bach-khoa",
    "name": "Burger Bách Khoa",
    "address": "89 Trần Đại Nghĩa, Hai Bà Trưng",
    "category": "fast_food",
    "distance_meters": 300,
    "walk_minutes": 4,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.4,
    "review_count": 480,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0036,
    "lng": 105.8461,
    "menus": [
      {
        "id": "m-bg-1",
        "dish_name": "Burger bò phô mai",
        "description": "Bò băm nướng lửa, phô mai cheddar tan chảy, sốt burger đặc biệt.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm khoai tây chiên nhỏ",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bg-2",
        "dish_name": "Burger gà giòn cay",
        "description": "Ức gà chiên giòn rụm kèm xà lách và sốt mayo.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm nước ngọt",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-bg-3",
        "dish_name": "Burger 2 tầng bò trứng",
        "description": "Double beef patty kèm trứng ốp la.",
        "price": 55000,
        "prep_minutes": 11,
        "is_peak_combo": false,
        "combo_includes": "Kèm khoai tây chiên + Pepsi",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "burger-bach-khoa-sv35",
        "dish_name": "Suất Sinh viên Tiết Kiệm - Burger",
        "description": "Suất trưa vừa vặn cho sinh viên Bách Khoa, ra món cực nhanh.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm canh + trà đá miễn phí",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "burger-bach-khoa-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "Phần ăn no căng đến chiều, có nước kèm",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:13:42.421Z"
  },
  {
    "id": "banh-mi-chao-cot-dien",
    "name": "Bánh Mì Chảo Cột Điện K3B",
    "address": "K3B Tạ Quang Bửu, Hai Bà Trưng",
    "category": "fast_food",
    "distance_meters": 140,
    "walk_minutes": 2,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.8,
    "review_count": 1320,
    "trust_badges": [
      "clean",
      "under_5min",
      "hust_favorite"
    ],
    "image_url": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0051,
    "lng": 105.8441,
    "menus": [
      {
        "id": "m-cd-1",
        "dish_name": "Chảo đầy đủ Pate Trứng Xúc Xích",
        "description": "Chảo gang sôi xèo xèo cùng sốt tiêu đen đậm đà.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm 2 bánh mì nóng + dưa chuột",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-cd-2",
        "dish_name": "Chảo bò bít tết sinh viên",
        "description": "Thịt bò áp chảo mềm kèm pate và khoai tây.",
        "price": 48000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Kèm 2 bánh mì + trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-cd-3",
        "dish_name": "Chảo thường Pate Trứng",
        "description": "Gọn nhẹ nhanh gọn cho giờ nghỉ ngắn.",
        "price": 30000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Kèm 1 bánh mì nóng",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "banh-mi-chao-cot-dien-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "Phần ăn no căng đến chiều, có nước kèm",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:12:42.421Z"
  },
  {
    "id": "xoi-xeo-co-tuyet",
    "name": "Xôi Xéo Gà Nấm Cô Tuyết",
    "address": "42 Tạ Quang Bửu (Đối diện Thư viện)",
    "category": "fast_food",
    "distance_meters": 100,
    "walk_minutes": 1,
    "crowd_status": "empty",
    "eta_minutes": 2,
    "hygiene_score": 4.9,
    "review_count": 1150,
    "trust_badges": [
      "clean",
      "under_5min",
      "hust_favorite"
    ],
    "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0048,
    "lng": 105.8434,
    "menus": [
      {
        "id": "m-xoi-1",
        "dish_name": "Xôi xéo gà xé nấm hành phi",
        "description": "Xôi nếp cái hoa vàng dẻo quánh, gà xào nấm thơm lừng.",
        "price": 30000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Kèm dưa góp + nước tương",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-xoi-2",
        "dish_name": "Xôi xéo thịt kho tàu trứng cút",
        "description": "Ba chỉ kho tàu mềm tan quyện đỗ xanh mỡ hành.",
        "price": 28000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Kèm dưa góp",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "m-xoi-3",
        "dish_name": "Xôi xéo chả quế giò lụa",
        "description": "Nhanh nhất Bách Khoa chỉ 90 giây có ngay.",
        "price": 25000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Kèm trà đá",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=500&q=80"
      },
      {
        "id": "xoi-xeo-co-tuyet-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Món gọi kèm giúp ăn ngon miệng và mát bụng giờ trưa.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng suất chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ],
    "portion_note": "Phần ăn no căng đến chiều, có nước kèm",
    "data_source": "Xác nhận chủ quán & đơn hàng thực tế HUST",
    "eta_updated_at": "2026-12-15T06:11:42.421Z"
  },
  {
    "id": "nha-an-a1-5-dhbk",
    "name": "Nhà ăn A1-5 ĐHBK",
    "address": "15 Tạ Quang Bửu (Trong khuôn viên HUST)",
    "category": "com",
    "distance_meters": 468,
    "walk_minutes": 6,
    "crowd_status": "empty",
    "eta_minutes": 3,
    "hygiene_score": 4.7,
    "review_count": 890,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Khay cơm ký túc xá đầy đặn, kèm canh free",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:25:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00439,
    "lng": 105.8476,
    "menus": [
      {
        "id": "m-nha-an-a1-5-dhbk-1",
        "dish_name": "Cơm tự chọn 3 món sinh viên",
        "description": "Cơm tự chọn 3 món sinh viên phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Khay cơm ký túc xá đầy đặn, kèm canh free",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-an-a1-5-dhbk-2",
        "dish_name": "Cơm sườn rim mặn ngọt",
        "description": "Cơm sườn rim mặn ngọt phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Khay cơm ký túc xá đầy đặn, kèm canh free",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-an-a1-5-dhbk-3",
        "dish_name": "Cơm đùi gà kho gừng",
        "description": "Cơm đùi gà kho gừng phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Khay cơm ký túc xá đầy đặn, kèm canh free",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-an-a1-5-dhbk-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "cang-tin-b5-9-bach-khoa",
    "name": "Căng tin B5-9 Bách Khoa",
    "address": "Khu giảng đường B5-B9, ĐHBK Hà Nội",
    "category": "com",
    "distance_meters": 455,
    "walk_minutes": 6,
    "crowd_status": "empty",
    "eta_minutes": 3,
    "hygiene_score": 4.5,
    "review_count": 720,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "portion_note": "Suất sinh viên siêu rẻ, phục vụ ngay tại khuôn viên",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:24:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00624,
    "lng": 105.84712,
    "menus": [
      {
        "id": "m-cang-tin-b5-9-bach-khoa-1",
        "dish_name": "Cơm suất B5 (thịt + trứng)",
        "description": "Cơm suất B5 (thịt + trứng) phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 28000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Suất sinh viên siêu rẻ, phục vụ ngay tại khuôn viên",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-cang-tin-b5-9-bach-khoa-2",
        "dish_name": "Cơm gà chiên mắm B5",
        "description": "Cơm gà chiên mắm B5 phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 33000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Suất sinh viên siêu rẻ, phục vụ ngay tại khuôn viên",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-cang-tin-b5-9-bach-khoa-3",
        "dish_name": "Mì xào bò căng tin",
        "description": "Mì xào bò căng tin phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 32000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Suất sinh viên siêu rẻ, phục vụ ngay tại khuôn viên",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-cang-tin-b5-9-bach-khoa-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "nha-an-sinh-vien-quoc-te-hust",
    "name": "Nhà ăn Sinh viên Quốc tế HUST",
    "address": "Khu KTX Quốc tế, Tạ Quang Bửu",
    "category": "com",
    "distance_meters": 356,
    "walk_minutes": 5,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.6,
    "review_count": 510,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Không gian sạch sẽ máy lạnh, phần ăn vừa vặn",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:23:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00543,
    "lng": 105.84641,
    "menus": [
      {
        "id": "m-nha-an-sinh-vien-quoc-te-hust-1",
        "dish_name": "Cơm gà sốt Teriyaki",
        "description": "Cơm gà sốt Teriyaki phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Không gian sạch sẽ máy lạnh, phần ăn vừa vặn",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-an-sinh-vien-quoc-te-hust-2",
        "dish_name": "Cơm thịt băm rang cháy cạnh",
        "description": "Cơm thịt băm rang cháy cạnh phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 32000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Không gian sạch sẽ máy lạnh, phần ăn vừa vặn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-an-sinh-vien-quoc-te-hust-3",
        "dish_name": "Cơm cá basa kho tộ",
        "description": "Cơm cá basa kho tộ phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Không gian sạch sẽ máy lạnh, phần ăn vừa vặn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-an-sinh-vien-quoc-te-hust-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "cang-tin-khu-tran-dai-nghia",
    "name": "Căng tin khu Trần Đại Nghĩa",
    "address": "Ngõ 40 Trần Đại Nghĩa, Bách Khoa",
    "category": "com",
    "distance_meters": 479,
    "walk_minutes": 6,
    "crowd_status": "empty",
    "eta_minutes": 3,
    "hygiene_score": 4.4,
    "review_count": 410,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "portion_note": "Nhiều cơm, lấy thêm cơm & canh không tính tiền",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:22:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00046,
    "lng": 105.84439,
    "menus": [
      {
        "id": "m-cang-tin-khu-tran-dai-nghia-1",
        "dish_name": "Cơm bình dân 2 món mặn",
        "description": "Cơm bình dân 2 món mặn phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Nhiều cơm, lấy thêm cơm & canh không tính tiền",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-cang-tin-khu-tran-dai-nghia-2",
        "dish_name": "Cơm cá thu sốt cà chua",
        "description": "Cơm cá thu sốt cà chua phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Nhiều cơm, lấy thêm cơm & canh không tính tiền",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-cang-tin-khu-tran-dai-nghia-3",
        "dish_name": "Cơm rang trứng xúc xích",
        "description": "Cơm rang trứng xúc xích phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Nhiều cơm, lấy thêm cơm & canh không tính tiền",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-cang-tin-khu-tran-dai-nghia-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "com-nieu-singapore-kombo-tran-dai-nghia",
    "name": "Cơm Niêu Singapore Kombo Trần Đại Nghĩa",
    "address": "Phố Trần Đại Nghĩa, Bách Khoa",
    "category": "com",
    "distance_meters": 311,
    "walk_minutes": 4,
    "crowd_status": "medium",
    "eta_minutes": 7,
    "hygiene_score": 4.8,
    "review_count": 1050,
    "trust_badges": [
      "hust_favorite",
      "clean"
    ],
    "portion_note": "Niêu gang cháy giòn no nê đến chiều",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:21:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00219,
    "lng": 105.84462,
    "menus": [
      {
        "id": "m-com-nieu-singapore-kombo-tran-dai-nghia-1",
        "dish_name": "Cơm niêu Bò nướng suất SV",
        "description": "Cơm niêu Bò nướng suất SV phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Niêu gang cháy giòn no nê đến chiều",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-com-nieu-singapore-kombo-tran-dai-nghia-2",
        "dish_name": "Cơm niêu Gà sốt nấm",
        "description": "Cơm niêu Gà sốt nấm phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 42000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Niêu gang cháy giòn no nê đến chiều",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-com-nieu-singapore-kombo-tran-dai-nghia-3",
        "dish_name": "Cơm niêu Thịt sốt BBQ",
        "description": "Cơm niêu Thịt sốt BBQ phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Niêu gang cháy giòn no nê đến chiều",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-com-nieu-singapore-kombo-tran-dai-nghia-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "kombo-108a1-pham-ngoc-thach",
    "name": "Kombo 108A1 Phạm Ngọc Thạch",
    "address": "108A1 Phạm Ngọc Thạch, Đống Đa",
    "category": "com",
    "distance_meters": 976,
    "walk_minutes": 13,
    "crowd_status": "medium",
    "eta_minutes": 8,
    "hygiene_score": 4.7,
    "review_count": 960,
    "trust_badges": [
      "hust_favorite",
      "clean"
    ],
    "portion_note": "Cháy giòn 2 mặt, kèm kim chi giải ngấy",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:20:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    "lat": 21.01024,
    "lng": 105.8359,
    "menus": [
      {
        "id": "m-kombo-108a1-pham-ngoc-thach-1",
        "dish_name": "Cơm niêu Gà xốt tiêu",
        "description": "Cơm niêu Gà xốt tiêu phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 42000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Cháy giòn 2 mặt, kèm kim chi giải ngấy",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kombo-108a1-pham-ngoc-thach-2",
        "dish_name": "Cơm niêu Bò sốt tiêu đen",
        "description": "Cơm niêu Bò sốt tiêu đen phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 49000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Cháy giòn 2 mặt, kèm kim chi giải ngấy",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kombo-108a1-pham-ngoc-thach-3",
        "dish_name": "Cơm niêu Chay nấm",
        "description": "Cơm niêu Chay nấm phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Cháy giòn 2 mặt, kèm kim chi giải ngấy",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kombo-108a1-pham-ngoc-thach-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "bun-oc-chuoi-dau-tran-dai-nghia",
    "name": "Bún Ốc Chuối Đậu Trần Đại Nghĩa",
    "address": "77 Trần Đại Nghĩa, Bách Khoa",
    "category": "bun_pho",
    "distance_meters": 322,
    "walk_minutes": 4,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.7,
    "review_count": 530,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Bát đầy ốc giòn sần sật, nhiều đậu rán nóng",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:25:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00596,
    "lng": 105.84584,
    "menus": [
      {
        "id": "m-bun-oc-chuoi-dau-tran-dai-nghia-1",
        "dish_name": "Bún ốc chuối đậu truyền thống",
        "description": "Bún ốc chuối đậu truyền thống phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Bát đầy ốc giòn sần sật, nhiều đậu rán nóng",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-oc-chuoi-dau-tran-dai-nghia-2",
        "dish_name": "Bún ốc nguội giò tai",
        "description": "Bún ốc nguội giò tai phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Bát đầy ốc giòn sần sật, nhiều đậu rán nóng",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-oc-chuoi-dau-tran-dai-nghia-3",
        "dish_name": "Bún riêu cua đậu rán",
        "description": "Bún riêu cua đậu rán phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 32000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Bát đầy ốc giòn sần sật, nhiều đậu rán nóng",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-oc-chuoi-dau-tran-dai-nghia-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "quan-thi-met-bun-dau-mam-tom",
    "name": "Quán Thị Mẹt - Bún Đậu Mắm Tôm",
    "address": "23 Trần Đại Nghĩa, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 898,
    "walk_minutes": 12,
    "crowd_status": "medium",
    "eta_minutes": 6,
    "hygiene_score": 4.6,
    "review_count": 780,
    "trust_badges": [
      "hust_favorite",
      "clean"
    ],
    "portion_note": "Mẹt đầy đặn, đậu rán giòn vỏ ngoài mềm trong",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:24:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
    "lat": 20.99698,
    "lng": 105.84597,
    "menus": [
      {
        "id": "m-quan-thi-met-bun-dau-mam-tom-1",
        "dish_name": "Bún đậu thịt chân giò mẹt nhỏ",
        "description": "Bún đậu thịt chân giò mẹt nhỏ phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Mẹt đầy đặn, đậu rán giòn vỏ ngoài mềm trong",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-quan-thi-met-bun-dau-mam-tom-2",
        "dish_name": "Bún đậu chả cốm nem rán",
        "description": "Bún đậu chả cốm nem rán phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 40000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Mẹt đầy đặn, đậu rán giòn vỏ ngoài mềm trong",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-quan-thi-met-bun-dau-mam-tom-3",
        "dish_name": "Bún đậu thập cẩm full topping",
        "description": "Bún đậu thập cẩm full topping phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 48000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Mẹt đầy đặn, đậu rán giòn vỏ ngoài mềm trong",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1503764654157-72d979d9af2f?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-quan-thi-met-bun-dau-mam-tom-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "quan-vit-phuc-tran-dai-nghia",
    "name": "Quán Vịt Phúc Trần Đại Nghĩa",
    "address": "25 Trần Đại Nghĩa, Hai Bà Trưng",
    "category": "com",
    "distance_meters": 919,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 5,
    "hygiene_score": 4.5,
    "review_count": 440,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "portion_note": "Thịt vịt nạc nhiều, nước chấm xì dầu gừng đậm vị",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:23:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    "lat": 20.9968,
    "lng": 105.84604,
    "menus": [
      {
        "id": "m-quan-vit-phuc-tran-dai-nghia-1",
        "dish_name": "Cơm vịt quay lá mắc mật",
        "description": "Cơm vịt quay lá mắc mật phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Thịt vịt nạc nhiều, nước chấm xì dầu gừng đậm vị",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-quan-vit-phuc-tran-dai-nghia-2",
        "dish_name": "Bún măng vịt nóng",
        "description": "Bún măng vịt nóng phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Thịt vịt nạc nhiều, nước chấm xì dầu gừng đậm vị",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-quan-vit-phuc-tran-dai-nghia-3",
        "dish_name": "Miến trộn vịt quay",
        "description": "Miến trộn vịt quay phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Thịt vịt nạc nhiều, nước chấm xì dầu gừng đậm vị",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-quan-vit-phuc-tran-dai-nghia-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "nha-hang-hai-yen-bach-khoa",
    "name": "Nhà hàng Hải Yến Bách Khoa",
    "address": "17 Tạ Quang Bửu, Hai Bà Trưng",
    "category": "com",
    "distance_meters": 67,
    "walk_minutes": 1,
    "crowd_status": "medium",
    "eta_minutes": 6,
    "hygiene_score": 4.6,
    "review_count": 620,
    "trust_badges": [
      "hust_favorite",
      "clean"
    ],
    "portion_note": "Sảnh rộng thoáng mát, ra đồ đồng loạt không phải đợi",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:22:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00487,
    "lng": 105.84252,
    "menus": [
      {
        "id": "m-nha-hang-hai-yen-bach-khoa-1",
        "dish_name": "Cơm sườn nướng sốt mật ong",
        "description": "Cơm sườn nướng sốt mật ong phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Sảnh rộng thoáng mát, ra đồ đồng loạt không phải đợi",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-hang-hai-yen-bach-khoa-2",
        "dish_name": "Cơm tôm rim thịt ba chỉ",
        "description": "Cơm tôm rim thịt ba chỉ phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 42000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Sảnh rộng thoáng mát, ra đồ đồng loạt không phải đợi",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-hang-hai-yen-bach-khoa-3",
        "dish_name": "Bún hải sản trưa nhanh",
        "description": "Bún hải sản trưa nhanh phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Sảnh rộng thoáng mát, ra đồ đồng loạt không phải đợi",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-hang-hai-yen-bach-khoa-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "com-chay-an-nhien-luong-dinh-cua",
    "name": "Cơm Chay An Nhiên Lương Định Của",
    "address": "Ngõ Lương Định Của, Kim Liên",
    "category": "com",
    "distance_meters": 956,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 3,
    "hygiene_score": 4.8,
    "review_count": 590,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Thanh đạm, sạch sẽ, thêm cơm miễn phí",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:21:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0032,
    "lng": 105.83401,
    "menus": [
      {
        "id": "m-com-chay-an-nhien-luong-dinh-cua-1",
        "dish_name": "Cơm chay tự chọn 5 món",
        "description": "Cơm chay tự chọn 5 món phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Thanh đạm, sạch sẽ, thêm cơm miễn phí",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-com-chay-an-nhien-luong-dinh-cua-2",
        "dish_name": "Bún riêu chay nấm hương",
        "description": "Bún riêu chay nấm hương phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Thanh đạm, sạch sẽ, thêm cơm miễn phí",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-com-chay-an-nhien-luong-dinh-cua-3",
        "dish_name": "Cơm gạo lứt đậu hũ sốt nấm",
        "description": "Cơm gạo lứt đậu hũ sốt nấm phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Thanh đạm, sạch sẽ, thêm cơm miễn phí",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-com-chay-an-nhien-luong-dinh-cua-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "nha-hang-chay-tam-an-kim-hoa",
    "name": "Nhà Hàng Chay Tâm An Kim Hoa",
    "address": "Ngõ 180 Kim Hoa, Đống Đa",
    "category": "com",
    "distance_meters": 992,
    "walk_minutes": 13,
    "crowd_status": "empty",
    "eta_minutes": 5,
    "hygiene_score": 4.7,
    "review_count": 380,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Nhiều rau nấm tươi, nấu nhạt vừa ăn",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:20:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80",
    "lat": 21.01192,
    "lng": 105.83764,
    "menus": [
      {
        "id": "m-nha-hang-chay-tam-an-kim-hoa-1",
        "dish_name": "Cơm niêu chay nấm đùi gà",
        "description": "Cơm niêu chay nấm đùi gà phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Nhiều rau nấm tươi, nấu nhạt vừa ăn",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-hang-chay-tam-an-kim-hoa-2",
        "dish_name": "Phở chay Tâm An",
        "description": "Phở chay Tâm An phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Nhiều rau nấm tươi, nấu nhạt vừa ăn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-hang-chay-tam-an-kim-hoa-3",
        "dish_name": "Bún Thái chay chua cay",
        "description": "Bún Thái chay chua cay phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Nhiều rau nấm tươi, nấu nhạt vừa ăn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-hang-chay-tam-an-kim-hoa-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "kfc-tran-dai-nghia",
    "name": "KFC Trần Đại Nghĩa",
    "address": "175 Trần Đại Nghĩa, Hai Bà Trưng",
    "category": "fast_food",
    "distance_meters": 812,
    "walk_minutes": 10,
    "crowd_status": "medium",
    "eta_minutes": 5,
    "hygiene_score": 4.6,
    "review_count": 1420,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Chuẩn vệ sinh chuỗi, có điều hòa mát mẻ",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:25:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    "lat": 20.99774,
    "lng": 105.84578,
    "menus": [
      {
        "id": "m-kfc-tran-dai-nghia-1",
        "dish_name": "Combo Gà Rán + Cơm trưa SV",
        "description": "Combo Gà Rán + Cơm trưa SV phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 39000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Chuẩn vệ sinh chuỗi, có điều hòa mát mẻ",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kfc-tran-dai-nghia-2",
        "dish_name": "Burger Gà Quay Flava",
        "description": "Burger Gà Quay Flava phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Chuẩn vệ sinh chuỗi, có điều hòa mát mẻ",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kfc-tran-dai-nghia-3",
        "dish_name": "2 Miếng Gà Giòn Cay",
        "description": "2 Miếng Gà Giòn Cay phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 49000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Chuẩn vệ sinh chuỗi, có điều hòa mát mẻ",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kfc-tran-dai-nghia-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "kfc-373-bach-mai",
    "name": "KFC 373 Bạch Mai",
    "address": "373 Phố Bạch Mai, Hai Bà Trưng",
    "category": "fast_food",
    "distance_meters": 935,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 5,
    "hygiene_score": 4.5,
    "review_count": 980,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "portion_note": "Lấy đơn quầy Express không cần xếp hàng",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:24:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    "lat": 20.99997,
    "lng": 105.85062,
    "menus": [
      {
        "id": "m-kfc-373-bach-mai-1",
        "dish_name": "Cơm Gà Viên Pop + Pepsi",
        "description": "Cơm Gà Viên Pop + Pepsi phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Lấy đơn quầy Express không cần xếp hàng",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kfc-373-bach-mai-2",
        "dish_name": "Cơm Gà Rán Giòn Cay",
        "description": "Cơm Gà Rán Giòn Cay phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 39000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Lấy đơn quầy Express không cần xếp hàng",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kfc-373-bach-mai-3",
        "dish_name": "Khoai tây chiên + Gà thanh",
        "description": "Khoai tây chiên + Gà thanh phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 34000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Lấy đơn quầy Express không cần xếp hàng",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kfc-373-bach-mai-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "kfc-pham-ngoc-thach",
    "name": "KFC Phạm Ngọc Thạch",
    "address": "63 Phạm Ngọc Thạch, Đống Đa",
    "category": "fast_food",
    "distance_meters": 1003,
    "walk_minutes": 13,
    "crowd_status": "medium",
    "eta_minutes": 6,
    "hygiene_score": 4.6,
    "review_count": 1120,
    "trust_badges": [
      "hust_favorite",
      "clean"
    ],
    "portion_note": "Phục vụ nhanh, chỗ ngồi tầng 2 yên tĩnh",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:23:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0085,
    "lng": 105.83439,
    "menus": [
      {
        "id": "m-kfc-pham-ngoc-thach-1",
        "dish_name": "Cơm Phi Lê Gà Giòn",
        "description": "Cơm Phi Lê Gà Giòn phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 39000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Phục vụ nhanh, chỗ ngồi tầng 2 yên tĩnh",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kfc-pham-ngoc-thach-2",
        "dish_name": "Burger Tôm giòn tan",
        "description": "Burger Tôm giòn tan phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Phục vụ nhanh, chỗ ngồi tầng 2 yên tĩnh",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kfc-pham-ngoc-thach-3",
        "dish_name": "Combo 1 Gà + Khoai vừa",
        "description": "Combo 1 Gà + Khoai vừa phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 42000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Phục vụ nhanh, chỗ ngồi tầng 2 yên tĩnh",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-kfc-pham-ngoc-thach-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "popeyes-104-le-thanh-nghi",
    "name": "Popeyes 104 Lê Thanh Nghị",
    "address": "104 Lê Thanh Nghị, Hai Bà Trưng",
    "category": "fast_food",
    "distance_meters": 440,
    "walk_minutes": 6,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.7,
    "review_count": 1340,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Đậm vị Cajun, tặng kèm tương ớt tỏi",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:22:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80",
    "lat": 21.002,
    "lng": 105.8463,
    "menus": [
      {
        "id": "m-popeyes-104-le-thanh-nghi-1",
        "dish_name": "Gà Tắm Nước Mắm + Cơm trắng",
        "description": "Gà Tắm Nước Mắm + Cơm trắng phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 39000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Đậm vị Cajun, tặng kèm tương ớt tỏi",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-popeyes-104-le-thanh-nghi-2",
        "dish_name": "Burger Gà Louisiana trưa",
        "description": "Burger Gà Louisiana trưa phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Đậm vị Cajun, tặng kèm tương ớt tỏi",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-popeyes-104-le-thanh-nghi-3",
        "dish_name": "2 Miếng Gà Cajun",
        "description": "2 Miếng Gà Cajun phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Đậm vị Cajun, tặng kèm tương ớt tỏi",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-popeyes-104-le-thanh-nghi-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "lotteria-le-thanh-nghi",
    "name": "Lotteria Lê Thanh Nghị",
    "address": "62 Lê Thanh Nghị, Hai Bà Trưng",
    "category": "fast_food",
    "distance_meters": 367,
    "walk_minutes": 5,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.5,
    "review_count": 1180,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "portion_note": "Combo trưa sinh viên giá cố định siêu nhanh",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:21:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00197,
    "lng": 105.84523,
    "menus": [
      {
        "id": "m-lotteria-le-thanh-nghi-1",
        "dish_name": "Cơm Gà Sốt Đậu + Nước",
        "description": "Cơm Gà Sốt Đậu + Nước phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Combo trưa sinh viên giá cố định siêu nhanh",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-lotteria-le-thanh-nghi-2",
        "dish_name": "Burger Bulgogi truyền thống",
        "description": "Burger Bulgogi truyền thống phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Combo trưa sinh viên giá cố định siêu nhanh",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-lotteria-le-thanh-nghi-3",
        "dish_name": "Cơm Bò Sốt Teriyaki",
        "description": "Cơm Bò Sốt Teriyaki phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 42000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Combo trưa sinh viên giá cố định siêu nhanh",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-lotteria-le-thanh-nghi-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "lotteria-17-xa-dan",
    "name": "Lotteria 17 Xã Đàn",
    "address": "17 Phố Xã Đàn, Đống Đa",
    "category": "fast_food",
    "distance_meters": 984,
    "walk_minutes": 13,
    "crowd_status": "empty",
    "eta_minutes": 5,
    "hygiene_score": 4.5,
    "review_count": 870,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "portion_note": "Đóng hộp mang về tiện đi học ca chiều",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:20:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    "lat": 21.01114,
    "lng": 105.83671,
    "menus": [
      {
        "id": "m-lotteria-17-xa-dan-1",
        "dish_name": "Cơm Gà H&S + Pepsi",
        "description": "Cơm Gà H&S + Pepsi phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Đóng hộp mang về tiện đi học ca chiều",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-lotteria-17-xa-dan-2",
        "dish_name": "Burger Phô Mai",
        "description": "Burger Phô Mai phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 33000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Đóng hộp mang về tiện đi học ca chiều",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-lotteria-17-xa-dan-3",
        "dish_name": "Gà Sốt Phô Mai HS",
        "description": "Gà Sốt Phô Mai HS phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 42000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Đóng hộp mang về tiện đi học ca chiều",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-lotteria-17-xa-dan-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "lotteria-bach-mai",
    "name": "Lotteria Bạch Mai",
    "address": "368 Bạch Mai, Hai Bà Trưng",
    "category": "fast_food",
    "distance_meters": 1037,
    "walk_minutes": 13,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.4,
    "review_count": 760,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "portion_note": "Ra món dưới 4 phút, ngồi điều hòa",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:25:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    "lat": 20.99818,
    "lng": 105.85035,
    "menus": [
      {
        "id": "m-lotteria-bach-mai-1",
        "dish_name": "Cơm Gà Viên Sốt Cay",
        "description": "Cơm Gà Viên Sốt Cay phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 34000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Ra món dưới 4 phút, ngồi điều hòa",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-lotteria-bach-mai-2",
        "dish_name": "Burger Tôm + Khoai nhỏ",
        "description": "Burger Tôm + Khoai nhỏ phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 39000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Ra món dưới 4 phút, ngồi điều hòa",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-lotteria-bach-mai-3",
        "dish_name": "Gà rán truyền thống",
        "description": "Gà rán truyền thống phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Ra món dưới 4 phút, ngồi điều hòa",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-lotteria-bach-mai-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "tuhu-bread-377-giai-phong",
    "name": "Tuhu Bread 377 Giải Phóng",
    "address": "377 Giải Phóng (Gần Cổng Parabol)",
    "category": "fast_food",
    "distance_meters": 967,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 2,
    "hygiene_score": 4.8,
    "review_count": 920,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Bánh to gấp rưỡi thông thường, ăn 1 cái no căng",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:24:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80",
    "lat": 20.99604,
    "lng": 105.84145,
    "menus": [
      {
        "id": "m-tuhu-bread-377-giai-phong-1",
        "dish_name": "Bánh mì nướng Lạng Sơn gà xé",
        "description": "Bánh mì nướng Lạng Sơn gà xé phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 25000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Bánh to gấp rưỡi thông thường, ăn 1 cái no căng",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-tuhu-bread-377-giai-phong-2",
        "dish_name": "Bánh mì bò nướng phô mai",
        "description": "Bánh mì bò nướng phô mai phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 32000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Bánh to gấp rưỡi thông thường, ăn 1 cái no căng",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-tuhu-bread-377-giai-phong-3",
        "dish_name": "Combo Bánh mì + Sữa đậu",
        "description": "Combo Bánh mì + Sữa đậu phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Bánh to gấp rưỡi thông thường, ăn 1 cái no căng",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-tuhu-bread-377-giai-phong-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "youone-hotdog-ngo-94-tran-dai-nghia",
    "name": "Youone Hotdog Ngõ 94 Trần Đại Nghĩa",
    "address": "7 Ngõ 94 Trần Đại Nghĩa, Bách Khoa",
    "category": "fast_food",
    "distance_meters": 779,
    "walk_minutes": 10,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.6,
    "review_count": 640,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Phù hợp ăn nhanh giữa 2 kíp học",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:23:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80",
    "lat": 20.99796,
    "lng": 105.84549,
    "menus": [
      {
        "id": "m-youone-hotdog-ngo-94-tran-dai-nghia-1",
        "dish_name": "Hotdog Phô mai kéo sợi",
        "description": "Hotdog Phô mai kéo sợi phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 28000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Phù hợp ăn nhanh giữa 2 kíp học",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-youone-hotdog-ngo-94-tran-dai-nghia-2",
        "dish_name": "Cơm trộn Tokbokki phô mai",
        "description": "Cơm trộn Tokbokki phô mai phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Phù hợp ăn nhanh giữa 2 kíp học",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-youone-hotdog-ngo-94-tran-dai-nghia-3",
        "dish_name": "Kimbap chiên xù giòn",
        "description": "Kimbap chiên xù giòn phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Phù hợp ăn nhanh giữa 2 kíp học",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-youone-hotdog-ngo-94-tran-dai-nghia-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "banh-mi-pho-ngo-21-pham-ngoc-thach",
    "name": "Bánh Mì Phố Ngõ 21 Phạm Ngọc Thạch",
    "address": "Ngõ 21 Phạm Ngọc Thạch, Đống Đa",
    "category": "fast_food",
    "distance_meters": 940,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 2,
    "hygiene_score": 4.7,
    "review_count": 830,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Vỏ giòn rụm, nhân thịt nướng tại chỗ",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:22:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00991,
    "lng": 105.83606,
    "menus": [
      {
        "id": "m-banh-mi-pho-ngo-21-pham-ngoc-thach-1",
        "dish_name": "Bánh mì gà nướng mật ong",
        "description": "Bánh mì gà nướng mật ong phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 28000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Vỏ giòn rụm, nhân thịt nướng tại chỗ",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-mi-pho-ngo-21-pham-ngoc-thach-2",
        "dish_name": "Bánh mì bò tiêu đen nóng",
        "description": "Bánh mì bò tiêu đen nóng phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Vỏ giòn rụm, nhân thịt nướng tại chỗ",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-mi-pho-ngo-21-pham-ngoc-thach-3",
        "dish_name": "Combo Bánh mì + Trà chanh",
        "description": "Combo Bánh mì + Trà chanh phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Vỏ giòn rụm, nhân thịt nướng tại chỗ",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-mi-pho-ngo-21-pham-ngoc-thach-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "pate-cot-den-22b7-pham-ngoc-thach",
    "name": "Pate Cột Đèn 22B7 Phạm Ngọc Thạch",
    "address": "22B7 Phạm Ngọc Thạch, Đống Đa",
    "category": "fast_food",
    "distance_meters": 963,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 2,
    "hygiene_score": 4.8,
    "review_count": 950,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Pate béo thơm chuẩn vị Hải Phòng",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:21:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0095,
    "lng": 105.83545,
    "menus": [
      {
        "id": "m-pate-cot-den-22b7-pham-ngoc-thach-1",
        "dish_name": "Combo 3 Bánh mì que pate cay",
        "description": "Combo 3 Bánh mì que pate cay phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 24000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Pate béo thơm chuẩn vị Hải Phòng",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-pate-cot-den-22b7-pham-ngoc-thach-2",
        "dish_name": "Bánh mì chả nóng pate Hải Phòng",
        "description": "Bánh mì chả nóng pate Hải Phòng phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Pate béo thơm chuẩn vị Hải Phòng",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-pate-cot-den-22b7-pham-ngoc-thach-3",
        "dish_name": "Xôi thịt pate cột đèn",
        "description": "Xôi thịt pate cột đèn phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 32000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Pate béo thơm chuẩn vị Hải Phòng",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-pate-cot-den-22b7-pham-ngoc-thach-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "banh-mi-gio-cha-dung-hanh",
    "name": "Bánh Mì Giò Chả Dũng Hạnh",
    "address": "20 Phố Lê Đại Hành, Hai Bà Trưng",
    "category": "fast_food",
    "distance_meters": 930,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 2,
    "hygiene_score": 4.7,
    "review_count": 510,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Chả lụa tự làm sạch sẽ, kẹp nhiều rau dưa",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:20:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00984,
    "lng": 105.85008,
    "menus": [
      {
        "id": "m-banh-mi-gio-cha-dung-hanh-1",
        "dish_name": "Bánh mì pate giò chả đặc biệt",
        "description": "Bánh mì pate giò chả đặc biệt phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 28000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Chả lụa tự làm sạch sẽ, kẹp nhiều rau dưa",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-mi-gio-cha-dung-hanh-2",
        "dish_name": "Xôi xéo chả lụa ruốc",
        "description": "Xôi xéo chả lụa ruốc phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Chả lụa tự làm sạch sẽ, kẹp nhiều rau dưa",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-mi-gio-cha-dung-hanh-3",
        "dish_name": "Bánh mì thập cẩm trứng ốp",
        "description": "Bánh mì thập cẩm trứng ốp phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 32000,
        "prep_minutes": 2,
        "is_peak_combo": true,
        "combo_includes": "Chả lụa tự làm sạch sẽ, kẹp nhiều rau dưa",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-mi-gio-cha-dung-hanh-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "banh-trang-be-my-pham-ngoc-thach",
    "name": "Bánh Tráng Bé My Phạm Ngọc Thạch",
    "address": "106A1 Phạm Ngọc Thạch, Đống Đa",
    "category": "fast_food",
    "distance_meters": 976,
    "walk_minutes": 13,
    "crowd_status": "empty",
    "eta_minutes": 3,
    "hygiene_score": 4.5,
    "review_count": 420,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "portion_note": "Đầy ắp topping xoài, bò khô, trứng cút",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:25:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80",
    "lat": 21.01016,
    "lng": 105.83583,
    "menus": [
      {
        "id": "m-banh-trang-be-my-pham-ngoc-thach-1",
        "dish_name": "Bánh tráng cuốn thịt bơ thập cẩm",
        "description": "Bánh tráng cuốn thịt bơ thập cẩm phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 25000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Đầy ắp topping xoài, bò khô, trứng cút",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-trang-be-my-pham-ngoc-thach-2",
        "dish_name": "Bánh tráng trộn bò khô trứng cút",
        "description": "Bánh tráng trộn bò khô trứng cút phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 28000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Đầy ắp topping xoài, bò khô, trứng cút",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-trang-be-my-pham-ngoc-thach-3",
        "dish_name": "Cơm cháy chà bông + Trà tắc",
        "description": "Cơm cháy chà bông + Trà tắc phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Đầy ắp topping xoài, bò khô, trứng cút",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-trang-be-my-pham-ngoc-thach-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "chim-xinh-quan-ngo-21-pham-ngoc-thach",
    "name": "Chim Xinh Quán Ngõ 21 Phạm Ngọc Thạch",
    "address": "Ngõ 21 Phạm Ngọc Thạch, Đống Đa",
    "category": "com",
    "distance_meters": 935,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 5,
    "hygiene_score": 4.6,
    "review_count": 480,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Xôi mềm dẻo thịt thơm, suất trưa nhanh",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:24:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00988,
    "lng": 105.83609,
    "menus": [
      {
        "id": "m-chim-xinh-quan-ngo-21-pham-ngoc-thach-1",
        "dish_name": "Cơm chim bồ câu quay mật ong",
        "description": "Cơm chim bồ câu quay mật ong phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Xôi mềm dẻo thịt thơm, suất trưa nhanh",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-chim-xinh-quan-ngo-21-pham-ngoc-thach-2",
        "dish_name": "Xôi chim hành phi đầy đặn",
        "description": "Xôi chim hành phi đầy đặn phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Xôi mềm dẻo thịt thơm, suất trưa nhanh",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-chim-xinh-quan-ngo-21-pham-ngoc-thach-3",
        "dish_name": "Cơm gà quay da giòn",
        "description": "Cơm gà quay da giòn phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Xôi mềm dẻo thịt thơm, suất trưa nhanh",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-chim-xinh-quan-ngo-21-pham-ngoc-thach-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "com-tam-sai-gon-21-doan-tran-nghiep",
    "name": "Cơm Tấm Sài Gòn 21 Đoàn Trần Nghiệp",
    "address": "21 Đoàn Trần Nghiệp, Hai Bà Trưng",
    "category": "com",
    "distance_meters": 967,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 5,
    "hygiene_score": 4.7,
    "review_count": 690,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Gạo tấm dẻo, kèm tóp mỡ + canh cải xanh",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:23:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80",
    "lat": 21.01176,
    "lng": 105.84839,
    "menus": [
      {
        "id": "m-com-tam-sai-gon-21-doan-tran-nghiep-1",
        "dish_name": "Cơm tấm sườn cốt lết mật ong",
        "description": "Cơm tấm sườn cốt lết mật ong phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 40000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Gạo tấm dẻo, kèm tóp mỡ + canh cải xanh",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-com-tam-sai-gon-21-doan-tran-nghiep-2",
        "dish_name": "Cơm tấm bì chả trứng ốp la",
        "description": "Cơm tấm bì chả trứng ốp la phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Gạo tấm dẻo, kèm tóp mỡ + canh cải xanh",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-com-tam-sai-gon-21-doan-tran-nghiep-3",
        "dish_name": "Cơm gà xối mỡ mắm tỏi",
        "description": "Cơm gà xối mỡ mắm tỏi phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Gạo tấm dẻo, kèm tóp mỡ + canh cải xanh",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-com-tam-sai-gon-21-doan-tran-nghiep-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "bun-bung-suon-mong-37-thai-phien",
    "name": "Bún Bung Sườn Móng 37 Thái Phiên",
    "address": "37-39 Phố Thái Phiên, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 946,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.7,
    "review_count": 610,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Nước dùng thanh ngọt xương hầm, bát to",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:22:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
    "lat": 21.01051,
    "lng": 105.84965,
    "menus": [
      {
        "id": "m-bun-bung-suon-mong-37-thai-phien-1",
        "dish_name": "Bún bung sườn non dọc mùng",
        "description": "Bún bung sườn non dọc mùng phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Nước dùng thanh ngọt xương hầm, bát to",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-bung-suon-mong-37-thai-phien-2",
        "dish_name": "Bún dọc mùng mọc giò",
        "description": "Bún dọc mùng mọc giò phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Nước dùng thanh ngọt xương hầm, bát to",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-bung-suon-mong-37-thai-phien-3",
        "dish_name": "Bún sườn đầy đủ thịt chân giò",
        "description": "Bún sườn đầy đủ thịt chân giò phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 42000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Nước dùng thanh ngọt xương hầm, bát to",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1503764654157-72d979d9af2f?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-bung-suon-mong-37-thai-phien-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "bun-cha-chan-114-mai-hac-de",
    "name": "Bún Chả Chan 114 Mai Hắc Đế",
    "address": "114 Mai Hắc Đế, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 1004,
    "walk_minutes": 13,
    "crowd_status": "medium",
    "eta_minutes": 5,
    "hygiene_score": 4.8,
    "review_count": 840,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Chả nướng than hoa thơm phức, nhiều bún",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:21:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=800&q=80",
    "lat": 21.01022,
    "lng": 105.85067,
    "menus": [
      {
        "id": "m-bun-cha-chan-114-mai-hac-de-1",
        "dish_name": "Bún chả chan nước hầm xương",
        "description": "Bún chả chan nước hầm xương phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Chả nướng than hoa thơm phức, nhiều bún",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-cha-chan-114-mai-hac-de-2",
        "dish_name": "Bún chả nướng truyền thống",
        "description": "Bún chả nướng truyền thống phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Chả nướng than hoa thơm phức, nhiều bún",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1503764654157-72d979d9af2f?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-cha-chan-114-mai-hac-de-3",
        "dish_name": "Nem cua bể rán giòn (2 chiếc)",
        "description": "Nem cua bể rán giòn (2 chiếc) phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 30000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Chả nướng than hoa thơm phức, nhiều bún",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-cha-chan-114-mai-hac-de-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "bun-oc-chuc-thuy-mai-hac-de",
    "name": "Bún Ốc Chúc Thúy Mai Hắc Đế",
    "address": "109 Mai Hắc Đế, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 972,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.6,
    "review_count": 570,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Giấm bỗng thơm dịu, ốc nhồi tươi giòn",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:20:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1503764654157-72d979d9af2f?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0095,
    "lng": 105.85086,
    "menus": [
      {
        "id": "m-bun-oc-chuc-thuy-mai-hac-de-1",
        "dish_name": "Bún ốc to nhỏ thập cẩm",
        "description": "Bún ốc to nhỏ thập cẩm phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Giấm bỗng thơm dịu, ốc nhồi tươi giòn",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1503764654157-72d979d9af2f?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-oc-chuc-thuy-mai-hac-de-2",
        "dish_name": "Bún ốc bò chả đậu",
        "description": "Bún ốc bò chả đậu phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 42000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Giấm bỗng thơm dịu, ốc nhồi tươi giòn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-oc-chuc-thuy-mai-hac-de-3",
        "dish_name": "Bún riêu cua đồng truyền thống",
        "description": "Bún riêu cua đồng truyền thống phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Giấm bỗng thơm dịu, ốc nhồi tươi giòn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-bun-oc-chuc-thuy-mai-hac-de-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "pho-ga-ta-322-pho-hue",
    "name": "Phở Gà Ta 322 Phố Huế",
    "address": "322 Phố Huế, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 1077,
    "walk_minutes": 14,
    "crowd_status": "empty",
    "eta_minutes": 3,
    "hygiene_score": 4.7,
    "review_count": 710,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Gà ta da giòn thịt chắc, nước dùng trong ngọt",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:25:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    "lat": 21.01036,
    "lng": 105.85144,
    "menus": [
      {
        "id": "m-pho-ga-ta-322-pho-hue-1",
        "dish_name": "Phở gà ta đùi chặt",
        "description": "Phở gà ta đùi chặt phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 40000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Gà ta da giòn thịt chắc, nước dùng trong ngọt",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-pho-ga-ta-322-pho-hue-2",
        "dish_name": "Phở gà lườn xé trưa nhanh",
        "description": "Phở gà lườn xé trưa nhanh phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Gà ta da giòn thịt chắc, nước dùng trong ngọt",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-pho-ga-ta-322-pho-hue-3",
        "dish_name": "Miến trộn gà ta xé phay",
        "description": "Miến trộn gà ta xé phay phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 3,
        "is_peak_combo": true,
        "combo_includes": "Gà ta da giòn thịt chắc, nước dùng trong ngọt",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-pho-ga-ta-322-pho-hue-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "banh-canh-ghe-mama-doan-tran-nghiep",
    "name": "Bánh Canh Ghẹ Mama Đoàn Trần Nghiệp",
    "address": "18 Đoàn Trần Nghiệp, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 1093,
    "walk_minutes": 14,
    "crowd_status": "medium",
    "eta_minutes": 6,
    "hygiene_score": 4.6,
    "review_count": 630,
    "trust_badges": [
      "hust_favorite",
      "clean"
    ],
    "portion_note": "Nước dùng sệt đậm vị hải sản, topping đầy đặn",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:24:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80",
    "lat": 21.01196,
    "lng": 105.85008,
    "menus": [
      {
        "id": "m-banh-canh-ghe-mama-doan-tran-nghiep-1",
        "dish_name": "Bánh canh ghẹ xé suất SV",
        "description": "Bánh canh ghẹ xé suất SV phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Nước dùng sệt đậm vị hải sản, topping đầy đặn",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-canh-ghe-mama-doan-tran-nghiep-2",
        "dish_name": "Bánh canh chả cá chả cua",
        "description": "Bánh canh chả cá chả cua phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Nước dùng sệt đậm vị hải sản, topping đầy đặn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-canh-ghe-mama-doan-tran-nghiep-3",
        "dish_name": "Bánh mì chấm nước sốt cua",
        "description": "Bánh mì chấm nước sốt cua phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 25000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Nước dùng sệt đậm vị hải sản, topping đầy đặn",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-banh-canh-ghe-mama-doan-tran-nghiep-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "the-ramen-mafia-mai-hac-de",
    "name": "The Ramen Mafia Mai Hắc Đế",
    "address": "118 Mai Hắc Đế, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 993,
    "walk_minutes": 13,
    "crowd_status": "medium",
    "eta_minutes": 7,
    "hygiene_score": 4.7,
    "review_count": 520,
    "trust_badges": [
      "hust_favorite",
      "clean"
    ],
    "portion_note": "Trứng lòng đào béo ngậy, thịt xá xíu mềm tan",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:23:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0101,
    "lng": 105.85064,
    "menus": [
      {
        "id": "m-the-ramen-mafia-mai-hac-de-1",
        "dish_name": "Mì Ramen Tonkotsu Mini trưa",
        "description": "Mì Ramen Tonkotsu Mini trưa phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 49000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Trứng lòng đào béo ngậy, thịt xá xíu mềm tan",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-the-ramen-mafia-mai-hac-de-2",
        "dish_name": "Mì Udon bò xào nhanh",
        "description": "Mì Udon bò xào nhanh phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Trứng lòng đào béo ngậy, thịt xá xíu mềm tan",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-the-ramen-mafia-mai-hac-de-3",
        "dish_name": "Cơm cà ri gà Nhật Katsu",
        "description": "Cơm cà ri gà Nhật Katsu phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 48000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Trứng lòng đào béo ngậy, thịt xá xíu mềm tan",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1503764654157-72d979d9af2f?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-the-ramen-mafia-mai-hac-de-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "taipei-express-34-le-dai-hanh",
    "name": "Taipei Express 34 Lê Đại Hành",
    "address": "34 Phố Lê Đại Hành, Hai Bà Trưng",
    "category": "com",
    "distance_meters": 935,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 5,
    "hygiene_score": 4.6,
    "review_count": 540,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Chuẩn vị Đài, thêm trứng kho miễn phí suất SV",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:22:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    "lat": 21.01035,
    "lng": 105.84967,
    "menus": [
      {
        "id": "m-taipei-express-34-le-dai-hanh-1",
        "dish_name": "Cơm thịt kho tàu Đài Loan",
        "description": "Cơm thịt kho tàu Đài Loan phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 39000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Chuẩn vị Đài, thêm trứng kho miễn phí suất SV",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-taipei-express-34-le-dai-hanh-2",
        "dish_name": "Cơm gà chiên giòn tiêu đen",
        "description": "Cơm gà chiên giòn tiêu đen phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Chuẩn vị Đài, thêm trứng kho miễn phí suất SV",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-taipei-express-34-le-dai-hanh-3",
        "dish_name": "Mì bò kho Đài Loan trưa",
        "description": "Mì bò kho Đài Loan trưa phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 45000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Chuẩn vị Đài, thêm trứng kho miễn phí suất SV",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-taipei-express-34-le-dai-hanh-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "midori-house-com-gao-lut-salad",
    "name": "Midori House Cơm Gạo Lứt & Salad",
    "address": "20 Phố Lê Đại Hành, Hai Bà Trưng",
    "category": "com",
    "distance_meters": 930,
    "walk_minutes": 12,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.8,
    "review_count": 460,
    "trust_badges": [
      "hust_favorite",
      "under_5min",
      "clean"
    ],
    "portion_note": "Ít dầu mỡ, đủ đạm cho dân tập gym HUST",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:21:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80",
    "lat": 21.0098,
    "lng": 105.85012,
    "menus": [
      {
        "id": "m-midori-house-com-gao-lut-salad-1",
        "dish_name": "Cơm ức gà áp chảo healthy",
        "description": "Cơm ức gà áp chảo healthy phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Ít dầu mỡ, đủ đạm cho dân tập gym HUST",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-midori-house-com-gao-lut-salad-2",
        "dish_name": "Salad cá ngừ sốt mè rang",
        "description": "Salad cá ngừ sốt mè rang phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Ít dầu mỡ, đủ đạm cho dân tập gym HUST",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-midori-house-com-gao-lut-salad-3",
        "dish_name": "Cơm bò xào nấm rau củ",
        "description": "Cơm bò xào nấm rau củ phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 42000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Ít dầu mỡ, đủ đạm cho dân tập gym HUST",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-midori-house-com-gao-lut-salad-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "nha-hang-hoa-sen-3-dao-duy-anh",
    "name": "Nhà hàng Hoa Sen 3 Đào Duy Anh",
    "address": "18 Phố Đào Duy Anh, Đống Đa",
    "category": "com",
    "distance_meters": 530,
    "walk_minutes": 7,
    "crowd_status": "empty",
    "eta_minutes": 5,
    "hygiene_score": 4.5,
    "review_count": 410,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "portion_note": "Sảnh rộng mát, cơm dẻo thơm kèm canh chua",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:20:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    "lat": 21.00773,
    "lng": 105.83925,
    "menus": [
      {
        "id": "m-nha-hang-hoa-sen-3-dao-duy-anh-1",
        "dish_name": "Cơm văn phòng cá kho tộ",
        "description": "Cơm văn phòng cá kho tộ phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Sảnh rộng mát, cơm dẻo thơm kèm canh chua",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-hang-hoa-sen-3-dao-duy-anh-2",
        "dish_name": "Cơm sườn non rim mắm",
        "description": "Cơm sườn non rim mắm phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Sảnh rộng mát, cơm dẻo thơm kèm canh chua",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-hang-hoa-sen-3-dao-duy-anh-3",
        "dish_name": "Bún chả cá thác lác",
        "description": "Bún chả cá thác lác phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Sảnh rộng mát, cơm dẻo thơm kèm canh chua",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-nha-hang-hoa-sen-3-dao-duy-anh-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  },
  {
    "id": "quan-bo-mai-dong-bach-mai-hong-mai",
    "name": "Quán Bò Mai Động Bạch Mai - Hồng Mai",
    "address": "120 Phố Hồng Mai, Hai Bà Trưng",
    "category": "bun_pho",
    "distance_meters": 1172,
    "walk_minutes": 15,
    "crowd_status": "empty",
    "eta_minutes": 4,
    "hygiene_score": 4.5,
    "review_count": 390,
    "trust_badges": [
      "hust_favorite",
      "under_5min"
    ],
    "portion_note": "Thịt bò thái dày mềm, rau sống rửa sạch",
    "data_source": "OpenStreetMap HUST + SV Bách Khoa xác thực",
    "eta_updated_at": "2026-12-15T06:25:42.421Z",
    "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80",
    "lat": 20.99877,
    "lng": 105.85251,
    "menus": [
      {
        "id": "m-quan-bo-mai-dong-bach-mai-hong-mai-1",
        "dish_name": "Phở bò tái chín nước trong",
        "description": "Phở bò tái chín nước trong phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Thịt bò thái dày mềm, rau sống rửa sạch",
        "is_best_seller": true,
        "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-quan-bo-mai-dong-bach-mai-hong-mai-2",
        "dish_name": "Cơm rang dưa bò chảo nóng",
        "description": "Cơm rang dưa bò chảo nóng phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 38000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Thịt bò thái dày mềm, rau sống rửa sạch",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-quan-bo-mai-dong-bach-mai-hong-mai-3",
        "dish_name": "Bún bò nam bộ trộn lạc",
        "description": "Bún bò nam bộ trộn lạc phục vụ nhanh giờ nghỉ trưa Bách Khoa.",
        "price": 35000,
        "prep_minutes": 4,
        "is_peak_combo": true,
        "combo_includes": "Thịt bò thái dày mềm, rau sống rửa sạch",
        "is_best_seller": false,
        "image_url": "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=800&q=80"
      },
      {
        "id": "m-quan-bo-mai-dong-bach-mai-hong-mai-tra-da",
        "dish_name": "Trà đá / Canh thêm",
        "description": "Đồ uống giải nhiệt hoặc bát canh ăn kèm suất chính.",
        "price": 5000,
        "prep_minutes": 1,
        "is_peak_combo": false,
        "combo_includes": "Gọi thêm cùng món chính",
        "is_best_seller": false,
        "is_addon": true,
        "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
      }
    ]
  }
];

const SEED_REVIEWS = [
  {
    "id": "rev-1",
    "restaurant_id": "com-rang-co-lien",
    "user_id": "user-demo-hust",
    "author_name": "Nguyễn Minh Đức (K67)",
    "author_mssv": "20220001",
    "rating": 5,
    "hygiene_rating": 5,
    "actual_wait_minutes": 3,
    "comment": "Đặt trước khi vừa rời Thư viện TQB, đi bộ sang Ngõ Tự Do mất 2 phút là có ngay đĩa cơm dưa bò nóng hổi + canh chua.",
    "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=500&q=80",
    "created_at": "2026-12-15T06:01:42.421Z"
  },
  {
    "id": "rev-2",
    "restaurant_id": "com-rang-co-lien",
    "user_id": "u-sv-linh",
    "author_name": "Trần Khánh Linh (CNTT)",
    "author_mssv": "20234102",
    "rating": 5,
    "hygiene_rating": 5,
    "actual_wait_minutes": 4,
    "comment": "Quầy bếp gọn gàng, thịt bò xào mềm không bị ngấy dầu. Trà đá free quá hợp túi tiền sinh viên.",
    "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80",
    "created_at": "2026-12-15T04:51:42.421Z"
  },
  {
    "id": "rev-3",
    "restaurant_id": "bun-cha-ta-quang-buu",
    "user_id": "u-sv-hung",
    "author_name": "Phạm Quốc Hưng (Cơ khí)",
    "author_mssv": "20212345",
    "rating": 5,
    "hygiene_rating": 4.8,
    "actual_wait_minutes": 4,
    "comment": "Chả nướng sẵn theo mẻ 11h45 nên lên cực nhanh. Xin thêm bún thoải mái đủ sức học lab đến 5h chiều.",
    "image_url": "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=500&q=80",
    "created_at": "2026-12-15T06:08:42.421Z"
  },
  {
    "id": "rev-4",
    "restaurant_id": "banh-mi-hoi-an",
    "user_id": "user-demo-hust",
    "author_name": "Nguyễn Minh Đức (K67)",
    "author_mssv": "20220001",
    "rating": 5,
    "hygiene_rating": 5,
    "actual_wait_minutes": 2,
    "comment": "Vỏ bánh mì giòn rụm, 25k mà nhân thịt xá xíu pate rất dày. Cứu đói lúc sát giờ vào ca 3 cực đỉnh.",
    "image_url": "https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=500&q=80",
    "created_at": "2026-12-15T05:41:42.421Z"
  },
  {
    "id": "rev-5",
    "restaurant_id": "pho-bo-thanh-long",
    "user_id": "u-sv-an",
    "author_name": "Lê Hoàng An (Điện tử)",
    "author_mssv": "20225511",
    "rating": 4,
    "hygiene_rating": 4.3,
    "actual_wait_minutes": 19,
    "comment": "Phở ngon nhưng đúng 12h00 rất đông, app báo 20 phút khá chuẩn nên hôm nào vội mình né sang Phở Gà Parabol.",
    "image_url": "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=500&q=80",
    "created_at": "2026-12-15T06:12:42.421Z"
  },
  {
    "id": "rev-6",
    "restaurant_id": "nha-an-a1-5-dhbk",
    "user_id": "u-sv-minh",
    "author_name": "Đỗ Tuấn Minh (K68)",
    "author_mssv": "20231188",
    "rating": 5,
    "hygiene_rating": 4.7,
    "actual_wait_minutes": 3,
    "comment": "Suất 30k ngay trong trường, sạch sẽ và không cần băng qua đường Tạ Quang Bửu lúc nắng.",
    "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80",
    "created_at": "2026-12-15T05:54:42.421Z"
  },
  {
    "id": "rev-7",
    "restaurant_id": "tuhu-bread-377-giai-phong",
    "user_id": "u-sv-quang",
    "author_name": "Vũ Nhật Quang (K66)",
    "author_mssv": "20218821",
    "rating": 5,
    "hygiene_rating": 4.8,
    "actual_wait_minutes": 2,
    "comment": "Ổ bánh mì nướng Lạng Sơn 25k to chà bá, cầm đi bộ từ cổng Parabol vào D3 ăn vừa kịp giờ.",
    "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80",
    "created_at": "2026-12-15T05:46:42.421Z"
  },
  {
    "id": "rev-8",
    "restaurant_id": "com-suat-ktx-b10",
    "user_id": "user-demo-hust",
    "author_name": "Nguyễn Minh Đức (K67)",
    "author_mssv": "20220001",
    "rating": 5,
    "hygiene_rating": 4.6,
    "actual_wait_minutes": 2,
    "comment": "28k-35k cho suất cơm sườn đầy ú ụ, rất hợp cho anh em KTX B10.",
    "image_url": "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80",
    "created_at": "2026-12-15T05:21:42.421Z"
  }
];

const SEED_ORDERS = [
  {
    "id": "TL01-SEED",
    "order_code": "#T01",
    "user_id": "u-sv-an",
    "restaurant_id": "pho-bo-thanh-long",
    "dish_id": "m-pbtl-1",
    "quantity": 1,
    "items": [
      {
        "dish_id": "m-pbtl-1",
        "dish_name": "Phở bò tái chín",
        "price": 45000,
        "quantity": 1
      }
    ],
    "total_price": 45000,
    "arrival_minutes": 15,
    "payment_method": "cash",
    "payment_status": "unpaid",
    "receipt_code": "",
    "paid_at": "",
    "voucher_discount": 0,
    "building": "d3_d5",
    "customer_note": "Không hành",
    "status": "preparing",
    "created_at": "2026-12-15T06:19:42.421Z"
  },
  {
    "id": "TL02-SEED",
    "order_code": "#T02",
    "user_id": "u-sv-hung",
    "restaurant_id": "pho-bo-thanh-long",
    "dish_id": "m-pbtl-1",
    "quantity": 2,
    "items": [
      {
        "dish_id": "m-pbtl-1",
        "dish_name": "Phở bò tái chín",
        "price": 45000,
        "quantity": 2
      }
    ],
    "total_price": 90000,
    "arrival_minutes": 12,
    "payment_method": "momo",
    "payment_status": "paid",
    "receipt_code": "MOMO-TL02",
    "paid_at": "2026-12-15T06:20:42.421Z",
    "voucher_discount": 0,
    "building": "library_tqb",
    "customer_note": "Ít bánh thêm hành",
    "status": "preparing",
    "created_at": "2026-12-15T06:20:42.421Z"
  },
  {
    "id": "TL03-SEED",
    "order_code": "#T03",
    "user_id": "u-sv-linh",
    "restaurant_id": "pho-bo-thanh-long",
    "dish_id": "m-pbtl-2",
    "quantity": 1,
    "items": [
      {
        "dish_id": "m-pbtl-2",
        "dish_name": "Phở bò nạm gầu",
        "price": 48000,
        "quantity": 1
      }
    ],
    "total_price": 48000,
    "arrival_minutes": 15,
    "payment_method": "cash",
    "payment_status": "unpaid",
    "receipt_code": "",
    "paid_at": "",
    "voucher_discount": 0,
    "building": "parabol",
    "customer_note": "",
    "status": "received",
    "created_at": "2026-12-15T06:22:42.421Z"
  },
  {
    "id": "TL04-SEED",
    "order_code": "#T04",
    "user_id": "u-sv-minh",
    "restaurant_id": "pho-bo-thanh-long",
    "dish_id": "m-pbtl-1",
    "quantity": 1,
    "items": [
      {
        "dish_id": "m-pbtl-1",
        "dish_name": "Phở bò tái chín",
        "price": 45000,
        "quantity": 1
      }
    ],
    "total_price": 45000,
    "arrival_minutes": 20,
    "payment_method": "cash",
    "payment_status": "unpaid",
    "receipt_code": "",
    "paid_at": "",
    "voucher_discount": 0,
    "building": "library_tqb",
    "customer_note": "Nhiều nước dùng",
    "status": "received",
    "created_at": "2026-12-15T06:23:42.421Z"
  },
  {
    "id": "BN01-SEED",
    "order_code": "#B12",
    "user_id": "u-sv-quang",
    "restaurant_id": "com-rang-bep-nha",
    "dish_id": "m-bep-1",
    "quantity": 1,
    "items": [
      {
        "dish_id": "m-bep-1",
        "dish_name": "Cơm rang tám",
        "price": 45000,
        "quantity": 1
      }
    ],
    "total_price": 45000,
    "arrival_minutes": 10,
    "payment_method": "cash",
    "payment_status": "unpaid",
    "receipt_code": "",
    "paid_at": "",
    "voucher_discount": 0,
    "building": "d3_d5",
    "customer_note": "Ít dầu",
    "status": "preparing",
    "created_at": "2026-12-15T06:22:42.421Z"
  },
  {
    "id": "BN02-SEED",
    "order_code": "#B14",
    "user_id": "u-sv-linh",
    "restaurant_id": "com-rang-bep-nha",
    "dish_id": "m-bep-3",
    "quantity": 1,
    "items": [
      {
        "dish_id": "m-bep-3",
        "dish_name": "Cơm rang thập cẩm",
        "price": 40000,
        "quantity": 1
      }
    ],
    "total_price": 40000,
    "arrival_minutes": 10,
    "payment_method": "momo",
    "payment_status": "paid",
    "receipt_code": "MOMO-BN14",
    "paid_at": "2026-12-15T06:24:42.421Z",
    "voucher_discount": 0,
    "building": "library_tqb",
    "customer_note": "",
    "status": "received",
    "created_at": "2026-12-15T06:24:42.421Z"
  },
  {
    "id": "CL99-SEED",
    "order_code": "#A88",
    "user_id": "user-demo-hust",
    "restaurant_id": "com-rang-co-lien",
    "dish_id": "m-lien-1",
    "quantity": 1,
    "items": [
      {
        "dish_id": "m-lien-1",
        "dish_name": "Cơm rang dưa bò",
        "price": 40000,
        "quantity": 1
      }
    ],
    "total_price": 35000,
    "arrival_minutes": 5,
    "payment_method": "momo",
    "payment_status": "paid",
    "receipt_code": "MOMO-A88-HUST",
    "paid_at": "2026-12-14T06:26:42.421Z",
    "voucher_discount": 5000,
    "building": "library_tqb",
    "customer_note": "Ít hành, đã áp dụng 50 điểm SV (-5.000đ)",
    "status": "ready",
    "created_at": "2026-12-14T06:26:42.421Z"
  }
];

module.exports = {
  HUST_CENTER,
  HUST_BUILDINGS,
  SEED_RESTAURANTS,
  SEED_REVIEWS,
  SEED_ORDERS
};
