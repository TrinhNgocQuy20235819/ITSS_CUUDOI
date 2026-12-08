/**
 * Dữ liệu mẫu thực tế 15 quán ăn quanh Đại học Bách Khoa Hà Nội (HUST)
 * Phủ đủ 3 nhóm: com, bun_pho, fast_food trên các tuyến Ngõ Tự Do, Tạ Quang Bửu, Trần Đại Nghĩa, Lê Thanh Nghị, Giải Phóng.
 * Có tọa độ GPS chính xác quanh khuôn viên ĐHBK Hà Nội (21.0046, 105.8431 - Thư viện Tạ Quang Bửu).
 */

const HUST_CENTER = {
  lat: 21.0046,
  lng: 105.8431,
  name: 'Thư viện Tạ Quang Bửu - ĐHBK Hà Nội'
};

const SEED_RESTAURANTS = [
  // ==================== NHÓM 1: CƠM (5 quán) ====================
  {
    id: 'com-rang-co-lien',
    name: 'Cơm rang cô Liên',
    address: '12 Ngõ Tự Do, Trần Đại Nghĩa',
    category: 'com',
    distance_meters: 150,
    walk_minutes: 2,
    crowd_status: 'empty',
    eta_minutes: 3,
    hygiene_score: 4.8,
    review_count: 1200,
    trust_badges: ['hust_favorite', 'under_5min', 'clean'],
    image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
    lat: 21.0034,
    lng: 105.8449,
    menus: [
      {
        id: 'm-lien-1',
        dish_name: 'Cơm rang dưa bò',
        description: 'Cơm chiên hạt tơi, dưa chua giòn và bò xào mềm nóng hổi.',
        price: 40000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm canh chua + trà đá miễn phí',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-lien-2',
        dish_name: 'Cơm rang gà xé giòn',
        description: 'Gà ta xé phay rim mắm tỏi ăn kèm cơm rang nghệ.',
        price: 38000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm dưa góp + trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-lien-3',
        dish_name: 'Cơm rang thập cẩm trứng ốp',
        description: 'Lạp xưởng, xúc xích, chả lụa và 1 trứng ốp la lòng đào.',
        price: 35000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm canh rau ngót + khăn lạnh',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-lien-4',
        dish_name: 'Cơm rang hải sản đặc biệt (xào chảo riêng)',
        description: 'Tôm mực tươi xào cần tỏi theo yêu cầu, mất thời gian chế biến.',
        price: 50000,
        prep_minutes: 12,
        is_peak_combo: false,
        combo_includes: 'Kèm canh ngao',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'com-rang-bep-nha',
    name: 'Cơm rang Bếp Nhà',
    address: '15 Tạ Quang Bửu, Hai Bà Trưng',
    category: 'com',
    distance_meters: 400,
    walk_minutes: 5,
    crowd_status: 'medium',
    eta_minutes: 10,
    hygiene_score: 4.5,
    review_count: 640,
    trust_badges: ['hust_favorite', 'clean'],
    image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    lat: 21.0056,
    lng: 105.8452,
    menus: [
      {
        id: 'm-bep-1',
        dish_name: 'Cơm rang tám',
        description: 'Tôm tươi, trứng, hành chiên giòn thơm nức.',
        price: 45000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Tôm tươi, trứng, hành + trà đá',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bep-2',
        dish_name: 'Cơm rang mực',
        description: 'Mực ống giòn sần sật đảo lửa lớn cùng rau cải.',
        price: 45000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Mực ống giòn sần sật + canh rong biển',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bep-3',
        dish_name: 'Cơm rang thập cẩm',
        description: 'Đùi vịt, dưa chua, xá xíu đầy đặn chuẩn suất sinh viên.',
        price: 40000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Đùi vịt, dưa chua + trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bep-4',
        dish_name: 'Cơm niêu bò sốt tiêu đen (nướng niêu)',
        description: 'Niêu gang giữ nhiệt nướng chậm ngoài giờ cao điểm.',
        price: 55000,
        prep_minutes: 14,
        is_peak_combo: false,
        combo_includes: 'Kèm salad trộn',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'com-tho-bach-khoa',
    name: 'Cơm Thố Bách Khoa 157',
    address: '157 Trần Đại Nghĩa, Hai Bà Trưng',
    category: 'com',
    distance_meters: 240,
    walk_minutes: 3,
    crowd_status: 'empty',
    eta_minutes: 4,
    hygiene_score: 4.9,
    review_count: 1450,
    trust_badges: ['clean', 'under_5min', 'hust_favorite'],
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    lat: 21.0029,
    lng: 105.8458,
    menus: [
      {
        id: 'm-tho-1',
        dish_name: 'Cơm thố gà nướng mật ong',
        description: 'Đùi gà nướng mật ong da giòn, cơm cháy giòn đáy thố.',
        price: 42000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm kim chi + canh cải + trà đá',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-tho-2',
        dish_name: 'Cơm thố xá xíu Quảng Đông',
        description: 'Thịt xá xíu mềm thơm rưới sốt đậm đà.',
        price: 40000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm canh rong biển + dưa góp',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-tho-3',
        dish_name: 'Cơm thố bò xào nấm',
        description: 'Thịt bò mềm sốt dầu hào nấm hương.',
        price: 45000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-tho-4',
        dish_name: 'Cơm thố đặc biệt 3 vị (xếp thố riêng)',
        description: 'Tổng hợp gà nướng, xá xíu, bò sốt nướng lâu.',
        price: 58000,
        prep_minutes: 12,
        is_peak_combo: false,
        combo_includes: 'Kèm trứng ốp + nước ngọt',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'com-suat-ktx-b10',
    name: 'Cơm Suất KTX B10 HUST',
    address: 'Sảnh Tầng 1 KTX B10, Ngõ Tự Do',
    category: 'com',
    distance_meters: 110,
    walk_minutes: 2,
    crowd_status: 'empty',
    eta_minutes: 2,
    hygiene_score: 4.9,
    review_count: 1890,
    trust_badges: ['clean', 'under_5min', 'hust_favorite'],
    image_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
    lat: 21.0038,
    lng: 105.8442,
    menus: [
      {
        id: 'm-b10-1',
        dish_name: 'Cơm suất tự chọn 4 món',
        description: '1 món mặn chính + trứng/đậu + 2 rau + cơm canh no nê.',
        price: 30000,
        prep_minutes: 2,
        is_peak_combo: true,
        combo_includes: 'Kèm canh chua + trà đá tự rót',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-b10-2',
        dish_name: 'Cơm ba chỉ kho trứng cút',
        description: 'Thịt ba chỉ mềm rục nước dừa và 3 trứng cút vàng.',
        price: 30000,
        prep_minutes: 2,
        is_peak_combo: true,
        combo_includes: 'Kèm rau luộc + nước mắm',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-b10-3',
        dish_name: 'Cơm cá basa sốt cà chua',
        description: 'Cá basa phi lê sốt cà thì là đưa cơm.',
        price: 32000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm canh rau muống dầm sấu',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'com-tam-le-thanh-nghi',
    name: 'Cơm Tấm Sườn Bì Anh Ba',
    address: '60 Lê Thanh Nghị, Hai Bà Trưng',
    category: 'com',
    distance_meters: 360,
    walk_minutes: 5,
    crowd_status: 'crowded',
    eta_minutes: 19,
    hygiene_score: 4.4,
    review_count: 510,
    trust_badges: ['hust_favorite'],
    image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    lat: 21.0018,
    lng: 105.8446,
    menus: [
      {
        id: 'm-ba-1',
        dish_name: 'Cơm tấm sườn nướng chả trứng',
        description: 'Sườn cốt lết nướng than hoa, hiện quán đang rất đông khách.',
        price: 42000,
        prep_minutes: 19,
        is_peak_combo: false,
        combo_includes: 'Kèm canh sườn + đồ chua',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-ba-2',
        dish_name: 'Cơm tấm gà nướng mật ong',
        description: 'Đùi gà nướng mật ong mỡ hành.',
        price: 38000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-ba-3',
        dish_name: 'Cơm tấm sườn bì đặc biệt',
        description: 'Full sườn, bì, chả, trứng ốp la.',
        price: 52000,
        prep_minutes: 18,
        is_peak_combo: false,
        combo_includes: 'Kèm canh khổ qua',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },

  // ==================== NHÓM 2: BÚN / PHỞ (5 quán) ====================
  {
    id: 'bun-cha-ta-quang-buu',
    name: 'Bún chả Tạ Quang Bửu',
    address: '61 Tạ Quang Bửu, Hai Bà Trưng',
    category: 'bun_pho',
    distance_meters: 200,
    walk_minutes: 3,
    crowd_status: 'empty',
    eta_minutes: 4,
    hygiene_score: 4.7,
    review_count: 1500,
    trust_badges: ['under_5min', 'clean', 'hust_favorite'],
    image_url: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=800&q=80',
    lat: 21.0042,
    lng: 105.8456,
    menus: [
      {
        id: 'm-bc-1',
        dish_name: 'Bún chả suất thường',
        description: 'Chả nướng than, nước chấm chua ngọt, rau sống tươi.',
        price: 35000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm rau sống + trà đá',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bc-2',
        dish_name: 'Bún chả đặc biệt',
        description: 'Thêm chả viên & nem rán giòn rụm.',
        price: 45000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Thêm chả viên, nem + trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bc-3',
        dish_name: 'Nem rán (2 cái)',
        description: 'Nem rán giòn nhân thịt mộc nhĩ nóng hổi.',
        price: 15000,
        prep_minutes: 2,
        is_peak_combo: true,
        combo_includes: 'Kèm nước chấm tỏi ớt',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bc-4',
        dish_name: 'Bún chả suất đại gia (nướng theo lượt)',
        description: 'Đĩa thịt nướng 2 lạng đầy đặn ăn nhóm.',
        price: 65000,
        prep_minutes: 12,
        is_peak_combo: false,
        combo_includes: 'Kèm 2 trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'bun-bo-hue-o-ha',
    name: 'Bún bò Huế O Hà',
    address: '110 E3 Lê Thanh Nghị, Hai Bà Trưng',
    category: 'bun_pho',
    distance_meters: 350,
    walk_minutes: 4,
    crowd_status: 'medium',
    eta_minutes: 8,
    hygiene_score: 4.6,
    review_count: 720,
    trust_badges: ['clean', 'hust_favorite'],
    image_url: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80',
    lat: 21.0022,
    lng: 105.8451,
    menus: [
      {
        id: 'm-oha-1',
        dish_name: 'Bún bò giò hoa',
        description: 'Nạm bò thái lát, giò hoa mềm, nước dùng sả ruốc chuẩn Huế.',
        price: 45000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm rau chuối bào + trà đá',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-oha-2',
        dish_name: 'Bún bò tái chả cua',
        description: 'Thịt bò tái mềm kèm 2 viên chả cua thơm béo.',
        price: 40000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm rau sống',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-oha-3',
        dish_name: 'Bún mọc sườn chua',
        description: 'Sườn non hầm mềm và mọc nấm thanh đạm.',
        price: 38000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm quẩy giòn',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'pho-bo-thanh-long',
    name: 'Phở bò Thành Long',
    address: '42 Lê Thanh Nghị, Hai Bà Trưng',
    category: 'bun_pho',
    distance_meters: 300,
    walk_minutes: 4,
    crowd_status: 'crowded',
    eta_minutes: 20, // > 15p -> KÍCH HOẠT CẢNH BÁO ĐỎ QUÁ TẢI
    hygiene_score: 4.7,
    review_count: 2400,
    trust_badges: ['hust_favorite', 'clean'],
    image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
    lat: 21.0019,
    lng: 105.8439,
    menus: [
      {
        id: 'm-tl-1',
        dish_name: 'Phở bò tái',
        description: 'Phở bò gia truyền nước dùng ngọt xương, hiện rất đông khách.',
        price: 45000,
        prep_minutes: 20,
        is_peak_combo: false,
        combo_includes: 'Kèm 2 quẩy nóng',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-tl-2',
        dish_name: 'Phở bò chín nạm',
        description: 'Thịt nạm gầu thái mỏng vừa miệng.',
        price: 45000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-tl-3',
        dish_name: 'Phở sốt vang đặc biệt',
        description: 'Thịt bò hầm rượu vang ngũ vị hương.',
        price: 50000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm quẩy giòn',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'pho-ga-parabol',
    name: 'Phở Gà Ta Cổng Parabol',
    address: '08 Giải Phóng (Gần Cổng Parabol HUST)',
    category: 'bun_pho',
    distance_meters: 170,
    walk_minutes: 2,
    crowd_status: 'empty',
    eta_minutes: 3,
    hygiene_score: 4.8,
    review_count: 980,
    trust_badges: ['clean', 'under_5min', 'hust_favorite'],
    image_url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    lat: 21.0059,
    lng: 105.8414,
    menus: [
      {
        id: 'm-para-1',
        dish_name: 'Phở gà ta đùi chặt',
        description: 'Thịt gà ta da vàng giòn, nước dùng trong ngọt thanh.',
        price: 38000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm quẩy + trà đá',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-para-2',
        dish_name: 'Phở gà trộn xì dầu hành phi',
        description: 'Bánh phở dai trộn sốt tỏi ớt hành phi thơm lừng.',
        price: 40000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm bát nước dùng nóng',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-para-3',
        dish_name: 'Miến gà măng khô',
        description: 'Miến dong dai kèm măng khô ninh mềm.',
        price: 35000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'bun-rieu-huyen-anh',
    name: 'Bún Riêu Tóp Mỡ Ngõ Tự Do',
    address: '26 Ngõ Tự Do, Trần Đại Nghĩa',
    category: 'bun_pho',
    distance_meters: 190,
    walk_minutes: 3,
    crowd_status: 'empty',
    eta_minutes: 4,
    hygiene_score: 4.8,
    review_count: 860,
    trust_badges: ['clean', 'under_5min', 'hust_favorite'],
    image_url: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80',
    lat: 21.0031,
    lng: 105.8453,
    menus: [
      {
        id: 'm-rieu-1',
        dish_name: 'Bún riêu cua bò tóp mỡ',
        description: 'Gạch cua đồng béo ngậy, tóp mỡ giòn tan, nước dùng thanh.',
        price: 38000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm rau sống thái nhỏ + trà đá',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-rieu-2',
        dish_name: 'Bún riêu giò tai đậu rán',
        description: 'Giò tai sần sật kèm đậu mơ rán vàng.',
        price: 35000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm rau sống',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-rieu-3',
        dish_name: 'Bún riêu thập cẩm full topping',
        description: 'Đầy đủ bò, giò, trứng vịt lộn, tóp mỡ.',
        price: 45000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },

  // ==================== NHÓM 3: ĐỒ ĂN NHANH (5 quán) ====================
  {
    id: 'banh-mi-hoi-an',
    name: 'Bánh mì Hội An',
    address: '24 Tạ Quang Bửu, Hai Bà Trưng',
    category: 'fast_food',
    distance_meters: 80,
    walk_minutes: 1,
    crowd_status: 'empty',
    eta_minutes: 3,
    hygiene_score: 4.9,
    review_count: 3100,
    trust_badges: ['clean', 'under_5min', 'hust_favorite'],
    image_url: 'https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=800&q=80',
    lat: 21.0049,
    lng: 105.8439,
    menus: [
      {
        id: 'm-bmha-1',
        dish_name: 'Bánh mì thập cẩm',
        description: 'Vỏ giòn rụm, nhân thịt nướng, pate bơ trứng và sốt Hội An.',
        price: 25000,
        prep_minutes: 2,
        is_peak_combo: true,
        combo_includes: 'Kèm khăn giấy + tương ớt Hội An',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bmha-2',
        dish_name: 'Bánh mì gà nướng phô mai',
        description: 'Ức gà nướng mật ong phủ sốt phô mai béo ngậy.',
        price: 28000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm trà tắc',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bmha-3',
        dish_name: 'Combo Bánh mì + Sữa đậu nành',
        description: 'Combo bữa trưa cấp tốc trong 2 phút.',
        price: 30000,
        prep_minutes: 2,
        is_peak_combo: true,
        combo_includes: '1 bánh mì thập cẩm + 1 sữa đậu nành',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'banh-mi-que-hai-phong',
    name: 'Bánh mì que Hải Phòng',
    address: '32 Tạ Quang Bửu, Hai Bà Trưng',
    category: 'fast_food',
    distance_meters: 120,
    walk_minutes: 2,
    crowd_status: 'empty',
    eta_minutes: 4,
    hygiene_score: 4.6,
    review_count: 910,
    trust_badges: ['under_5min', 'clean'],
    image_url: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80',
    lat: 21.0045,
    lng: 105.8445,
    menus: [
      {
        id: 'm-bmq-1',
        dish_name: 'Combo 3 que pate',
        description: 'Bánh mì que nướng giòn phết pate gan béo ngậy + chí chương.',
        price: 20000,
        prep_minutes: 2,
        is_peak_combo: true,
        combo_includes: 'Tặng kèm tương ớt chí chương',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bmq-2',
        dish_name: 'Combo 5 que pate + trà đá',
        description: 'Suất ăn no cho nam sinh viên Bách Khoa.',
        price: 32000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm 1 cốc trà đá lớn',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1600454309261-3dc9b7597637?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bmq-3',
        dish_name: 'Bánh mì que xúc xích phô mai (3 cái)',
        description: 'Nướng giòn kẹp xúc xích và phô mai lát.',
        price: 27000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm tương ớt',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'burger-bach-khoa',
    name: 'Burger Bách Khoa',
    address: '89 Trần Đại Nghĩa, Hai Bà Trưng',
    category: 'fast_food',
    distance_meters: 300,
    walk_minutes: 4,
    crowd_status: 'empty',
    eta_minutes: 4,
    hygiene_score: 4.4,
    review_count: 480,
    trust_badges: ['hust_favorite', 'under_5min'],
    image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    lat: 21.0036,
    lng: 105.8461,
    menus: [
      {
        id: 'm-bg-1',
        dish_name: 'Burger bò phô mai',
        description: 'Bò băm nướng lửa, phô mai cheddar tan chảy, sốt burger đặc biệt.',
        price: 45000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm khoai tây chiên nhỏ',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bg-2',
        dish_name: 'Burger gà giòn cay',
        description: 'Ức gà chiên giòn rụm kèm xà lách và sốt mayo.',
        price: 38000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm nước ngọt',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-bg-3',
        dish_name: 'Burger 2 tầng bò trứng',
        description: 'Double beef patty kèm trứng ốp la.',
        price: 55000,
        prep_minutes: 11,
        is_peak_combo: false,
        combo_includes: 'Kèm khoai tây chiên + Pepsi',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'banh-mi-chao-cot-dien',
    name: 'Bánh Mì Chảo Cột Điện K3B',
    address: 'K3B Tạ Quang Bửu, Hai Bà Trưng',
    category: 'fast_food',
    distance_meters: 140,
    walk_minutes: 2,
    crowd_status: 'empty',
    eta_minutes: 4,
    hygiene_score: 4.8,
    review_count: 1320,
    trust_badges: ['clean', 'under_5min', 'hust_favorite'],
    image_url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80',
    lat: 21.0051,
    lng: 105.8441,
    menus: [
      {
        id: 'm-cd-1',
        dish_name: 'Chảo đầy đủ Pate Trứng Xúc Xích',
        description: 'Chảo gang sôi xèo xèo cùng sốt tiêu đen đậm đà.',
        price: 38000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm 2 bánh mì nóng + dưa chuột',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-cd-2',
        dish_name: 'Chảo bò bít tết sinh viên',
        description: 'Thịt bò áp chảo mềm kèm pate và khoai tây.',
        price: 48000,
        prep_minutes: 4,
        is_peak_combo: true,
        combo_includes: 'Kèm 2 bánh mì + trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-cd-3',
        dish_name: 'Chảo thường Pate Trứng',
        description: 'Gọn nhẹ nhanh gọn cho giờ nghỉ ngắn.',
        price: 30000,
        prep_minutes: 3,
        is_peak_combo: true,
        combo_includes: 'Kèm 1 bánh mì nóng',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500&q=80'
      }
    ]
  },
  {
    id: 'xoi-xeo-co-tuyet',
    name: 'Xôi Xéo Gà Nấm Cô Tuyết',
    address: '42 Tạ Quang Bửu (Đối diện Thư viện)',
    category: 'fast_food',
    distance_meters: 100,
    walk_minutes: 1,
    crowd_status: 'empty',
    eta_minutes: 2,
    hygiene_score: 4.9,
    review_count: 1150,
    trust_badges: ['clean', 'under_5min', 'hust_favorite'],
    image_url: 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=800&q=80',
    lat: 21.0048,
    lng: 105.8434,
    menus: [
      {
        id: 'm-xoi-1',
        dish_name: 'Xôi xéo gà xé nấm hành phi',
        description: 'Xôi nếp cái hoa vàng dẻo quánh, gà xào nấm thơm lừng.',
        price: 30000,
        prep_minutes: 2,
        is_peak_combo: true,
        combo_includes: 'Kèm dưa góp + nước tương',
        is_best_seller: true,
        image_url: 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-xoi-2',
        dish_name: 'Xôi xéo thịt kho tàu trứng cút',
        description: 'Ba chỉ kho tàu mềm tan quyện đỗ xanh mỡ hành.',
        price: 28000,
        prep_minutes: 2,
        is_peak_combo: true,
        combo_includes: 'Kèm dưa góp',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80'
      },
      {
        id: 'm-xoi-3',
        dish_name: 'Xôi xéo chả quế giò lụa',
        description: 'Nhanh nhất Bách Khoa chỉ 90 giây có ngay.',
        price: 25000,
        prep_minutes: 2,
        is_peak_combo: true,
        combo_includes: 'Kèm trà đá',
        is_best_seller: false,
        image_url: 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?auto=format&fit=crop&w=500&q=80'
      }
    ]
  }
];

module.exports = {
  HUST_CENTER,
  SEED_RESTAURANTS
};
