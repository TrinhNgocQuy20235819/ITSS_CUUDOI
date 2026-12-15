# HUST Lunch Express 🍱
**Ứng dụng Web Hỗ trợ Ăn trưa Sinh viên Đại học Bách Khoa Hà Nội (HUST)**  
*Phiên bản cập nhật sau Phỏng vấn giải pháp lần 2 (`2回目のソリューションインタビューサマリ`), mở rộng 52 quán thực tế quanh ĐHBK, CRUD Đánh giá quán, Đơn hàng thật 100% từ CSDL và Hệ quản trị CSDL đa nền tảng.*

---

## ✨ Tính năng & Cải tiến nổi bật (PC & Mobile Responsive)

1. **Bước 1 — Chọn quán (`/`):**
   - **52 quán ăn thực tế quanh ĐHBK Hà Nội** (kết hợp 15 quán tinh chọn HUST + 37 quán thực tế từ OpenStreetMap Overpass API tại Tạ Quang Bửu, Trần Đại Nghĩa, Lê Thanh Nghị, Giải Phóng, Bạch Mai, Phạm Ngọc Thạch, KTX B1–B10).
   - **Bộ lọc 1 chạm theo Ngân sách & Tòa nhà tiết sau:** `Tất cả giá` | `≤ 35.000đ` và chọn tòa nhà (`Thư viện Tạ Quang Bửu`, `Nhà D3 - D5`, `Cổng Parabol`, `KTX B1 - B10`) để tính khoảng cách theo tuyến đi bộ.
   - **Minh chứng thực tế trên mỗi quán:** Hiển thị định lượng phần ăn (`portion_note`), thời gian vừa cập nhật (`Cập nhật X phút trước`), và **số đơn đang chờ thực tế từ DB** (`active_orders_count`).
   - **One-Tap Roulette ("Cứu Đói!"):** Kèm định lượng phần ăn, bằng chứng chờ thực tế, nút `Xem thêm món`, `Đổi gợi ý khác`, `Chốt ngay`.
2. **Bước 2 — Chọn món & Đánh giá quán (`/restaurants/:id`):**
   - **CRUD Đánh giá quán (Xem / Tạo / Sửa / Xóa):** Sinh viên xem nhận xét kèm ảnh món ăn & thời gian chờ thực tế, đăng đánh giá mới, chỉnh sửa hoặc xóa đánh giá — tự động cập nhật lại điểm vệ sinh (`hygiene_score`) và tổng lượt đánh giá trong CSDL.
   - **Combo giờ cao điểm (11:30 – 13:00):** Món ra nhanh `< 5p`, kèm dải **Món gọi thêm nhanh** (`Trà đá`, `Canh thêm`, `Cơm thêm`).
3. **Bước 3 — Đặt trước (`/preorder/:restaurantId`):**
   - Mặc định **Trả tại quán** cho nhanh gọn; hỗ trợ ghi chú nhanh (`Không hành`, `Không mỡ`, `Ít cay`...) và **đổi 50 điểm SV HUST giảm 5.000đ**.
   - **Ví MoMo QR:** Quét QR và lưu **Biên lai điện tử MoMo (`receipt_code`, `paid_at`)** thật trong CSDL.
4. **Bước 4 — Theo dõi & Quản lý đơn thật (`/orders/:orderId` & Modal `🧾 Đơn hàng`):**
   - Không dùng dữ liệu giả cho đơn hàng: mọi đơn đặt mới đều lưu vào bảng `orders`, làm thay đổi `active_orders_count` và ETA của quán theo thời gian thực.
5. **Đăng nhập tinh gọn không chặn xem món:**
   - **1 chạm Microsoft SSO HUST (Demo)** hoặc **Đăng nhập nhanh 1 ô MSSV / SĐT** (hoặc Đăng nhập / Đăng ký truyền thống).

---

## 🗄️ Kiến trúc Multi-DBMS Subsystem (`src/db/`)

Hệ thống tầng CSDL hỗ trợ linh hoạt **4 backend** thông qua biến môi trường `DB_CLIENT` hoặc `DATABASE_URL` (xem `.env.example`):
- **SQLite** (mặc định local qua `node:sqlite`, file `db/hust_lunch.db`)
- **PostgreSQL** (`DB_CLIENT=postgres` hoặc `DATABASE_URL=postgresql://...`, dùng `pg`)
- **MySQL** (`DB_CLIENT=mysql` hoặc `DATABASE_URL=mysql://...`, dùng `mysql2/promise`)
- **Serverless JSON** (`DB_CLIENT=json`, tự động kích hoạt trên Vercel khi không gắn PostgreSQL/MySQL ngoài)

Schema chuẩn nằm tại `src/db/schema.sql` gồm 5 bảng: `restaurants`, `menus`, `users`, `orders`, `reviews`.

---

## 🚀 Cách chạy & Kiểm thử

```bash
# 1. Cài dependencies (pg, mysql2)
npm install

# 2. Chạy server (mở http://localhost:3000)
npm start

# 3. Chạy bộ kiểm thử tự động (9 test cases: 52 quán, Reviews CRUD, Real Orders, Multi-DBMS)
npm test
```
