# HUST Lunch Express 🍱
**Ứng dụng Web Hỗ trợ Ăn trưa Sinh viên Đại học Bách Khoa Hà Nội (HUST)**  
*Xây dựng hoàn chỉnh toàn bộ MVP (Phase 2) theo khung mẫu Figma (`20261203-1513-40.1700779.mp4`) và sheet `MVP(Phase2)開発進捗管理シート`.*

---

## ✨ Tính năng & Màn hình đã hoàn thiện (PC & Mobile Responsive)

1. **Bước 1 — Chọn quán (`/`):**
   - Tìm kiếm realtime theo tên quán, địa chỉ, tên món (`Tìm quán, món...`).
   - **Quick-Pick 3:** Hiển thị đúng 3 quán tốt nhất theo bộ lọc `Gợi ý hôm nay`, `Cơm`, `Bún / Phở`, `Đồ ăn nhanh`.
   - **Trust Badges & Live ETA:** `🔥 SV HUST hay ăn`, `⚡ Lên món <5p`, `🛡️ Quán sạch sẽ`, trạng thái `● Đang vắng` vs `● Quá tải (>15p)`.
   - **One-Tap Roulette ("Cứu Đói!"):** Quay ngẫu nhiên quán uy tín & không quá tải kèm món Best-seller (`Chốt ngay món Best-seller`, `Đổi gợi ý khác`, `Xem thêm món`).
2. **Bước 2 — Chọn món (`/restaurants/:id`):**
   - Cảnh báo quá tải (`B-POP01` modal + banner cảnh báo đỏ + nút chuyển nhanh sang quán đang vắng).
   - **Combo giờ cao điểm (11:30 – 13:00):** Chỉ hiển thị món ra nhanh `< 5p`, kèm nút chuyển thủ công `[🔥 Cao điểm | 🍽️ Đầy đủ]` để demo.
   - Giỏ hàng `Giỏ của bạn` (thêm món, tăng/giảm số lượng, đặt trước).
3. **Bước 3 — Đặt trước (`/preorder/:restaurantId`):**
   - Chọn món & số lượng (`- / +`), bộ chọn giờ tới (`5p`, `10p`, `15p` + thanh trượt `3p–30p` tính giờ tới thực tế).
   - Hình thức thanh toán (`Trả tại quán` / `Ví MoMo demo`) & ghi chú nhanh (`Ít cay`, `Không hành`...).
4. **Bước 4 — Theo dõi đơn (`/orders/:orderId`):**
   - Mã nhận món nhanh (`#A58`), đồng hồ đếm ngược trực tiếp, thanh tiến trình 3 bước (`1. Đã nhận đơn` → `2. Đang làm món` → `3. Đã sẵn sàng`).
   - Nút `⚡ Tua nhanh (demo)` chuyển trạng thái tức thì và đổi banner sang màu xanh lá khi món sẵn sàng.
5. **Tích hợp Bản đồ & Google Maps API:**
   - Bản đồ tương tác quanh ĐHBK Hà Nội (`21.0046, 105.8431`), mở chỉ đường Google Maps từng quán.
   - Hỗ trợ đồng bộ quán ăn thật từ **Google Maps Places API** (qua `GOOGLE_MAPS_API_KEY` trong `.env`) hoặc **OpenStreetMap Overpass API** (miễn phí).

---

## 🗄️ Kiến trúc Backend & Database (`Node.js + SQLite`)

- **Database (`db/hust_lunch.db`):** 3 bảng `restaurants`, `menus`, `orders` (nạp sẵn 15 quán ăn thực tế quanh Ngõ Tự Do, Tạ Quang Bửu, Trần Đại Nghĩa, Lê Thanh Nghị, Giải Phóng).
- **REST API Endpoints:**
  - `GET /api/restaurants/quick-pick?category=all|com|bun_pho|fast_food`
  - `GET /api/restaurants?category=...&badge=...&q=...`
  - `GET /api/restaurants/:id`
  - `GET /api/restaurants/:id/eta` & `PATCH /api/restaurants/:id/eta`
  - `GET /api/restaurants/hunger-rescue?exclude_restaurant_id=...`
  - `GET /api/restaurants/:id/express-menu?current_time=...&mode=peak|full`
  - `POST /api/orders`
  - `GET /api/orders/:orderId` & `PATCH /api/orders/:orderId/status`
  - `GET /api/maps/config` & `POST /api/maps/sync-hust`

---

## 🚀 Cách chạy & kiểm thử

```bash
# 1. Chạy server (mở http://localhost:3000)
npm start
# Hoặc nhấp đúp start.bat trên Windows

# 2. Chạy bộ kiểm thử tự động (7 test cases bao phủ Case 1–5 trong Sheet)
npm test
```

### Tích hợp Google Maps Places API (tùy chọn)
1. Sao chép `.env.example` thành `.env`.
2. Điền `GOOGLE_MAPS_API_KEY=...` (API key có bật **Places API**).
3. Mở mục **🗺️ Bản đồ** trên thanh điều hướng → bấm **📍 Đồng bộ Google Places API**.
