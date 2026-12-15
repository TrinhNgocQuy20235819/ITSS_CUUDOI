-- HUST Lunch Express Multi-DBMS Schema (SQLite / PostgreSQL / MySQL compatible reference)

CREATE TABLE IF NOT EXISTS restaurants (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  distance_meters INTEGER NOT NULL,
  walk_minutes INTEGER NOT NULL,
  crowd_status VARCHAR(30) NOT NULL,
  eta_minutes INTEGER NOT NULL,
  hygiene_score DOUBLE PRECISION NOT NULL,
  review_count INTEGER NOT NULL DEFAULT 0,
  trust_badges TEXT NOT NULL,
  portion_note TEXT NOT NULL DEFAULT '',
  data_source VARCHAR(255) NOT NULL DEFAULT '',
  eta_updated_at VARCHAR(64) NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  google_place_id VARCHAR(120) NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS menus (
  id VARCHAR(120) PRIMARY KEY,
  restaurant_id VARCHAR(100) NOT NULL,
  dish_name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  price INTEGER NOT NULL,
  prep_minutes INTEGER NOT NULL,
  is_peak_combo INTEGER NOT NULL DEFAULT 1,
  combo_includes VARCHAR(255) NOT NULL DEFAULT '',
  is_best_seller INTEGER NOT NULL DEFAULT 0,
  is_addon INTEGER NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(100) PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  student_id VARCHAR(64) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(64) NOT NULL DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  points INTEGER NOT NULL DEFAULT 50,
  auth_provider VARCHAR(40) NOT NULL DEFAULT 'password',
  created_at VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(100) PRIMARY KEY,
  order_code VARCHAR(32) NOT NULL,
  user_id VARCHAR(100),
  restaurant_id VARCHAR(100) NOT NULL,
  dish_id VARCHAR(120) NOT NULL,
  quantity INTEGER NOT NULL,
  items_json TEXT NOT NULL,
  total_price INTEGER NOT NULL,
  arrival_minutes INTEGER NOT NULL,
  payment_method VARCHAR(32) NOT NULL DEFAULT 'cash',
  payment_status VARCHAR(32) NOT NULL DEFAULT 'unpaid',
  receipt_code VARCHAR(64) NOT NULL DEFAULT '',
  paid_at VARCHAR(64) NOT NULL DEFAULT '',
  voucher_discount INTEGER NOT NULL DEFAULT 0,
  building VARCHAR(64) NOT NULL DEFAULT 'library_tqb',
  customer_note TEXT NOT NULL DEFAULT '',
  status VARCHAR(32) NOT NULL DEFAULT 'received',
  created_at VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id VARCHAR(100) PRIMARY KEY,
  restaurant_id VARCHAR(100) NOT NULL,
  user_id VARCHAR(100),
  author_name VARCHAR(120) NOT NULL,
  author_mssv VARCHAR(64) NOT NULL DEFAULT '',
  rating DOUBLE PRECISION NOT NULL,
  hygiene_rating DOUBLE PRECISION NOT NULL DEFAULT 5,
  actual_wait_minutes INTEGER NOT NULL DEFAULT 5,
  comment TEXT NOT NULL,
  image_url TEXT NOT NULL DEFAULT '',
  created_at VARCHAR(64) NOT NULL,
  updated_at VARCHAR(64) NOT NULL DEFAULT ''
);
