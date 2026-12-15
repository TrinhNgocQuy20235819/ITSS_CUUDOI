const { createBaseSqlAdapter } = require('./base-sql-adapter');

const MYSQL_DDL = [
  `CREATE TABLE IF NOT EXISTS restaurants (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    distance_meters INT NOT NULL,
    walk_minutes INT NOT NULL,
    crowd_status VARCHAR(30) NOT NULL,
    eta_minutes INT NOT NULL,
    hygiene_score DOUBLE NOT NULL,
    review_count INT NOT NULL DEFAULT 0,
    trust_badges TEXT NOT NULL,
    portion_note TEXT NOT NULL,
    data_source VARCHAR(255) NOT NULL,
    eta_updated_at VARCHAR(64) NOT NULL,
    image_url TEXT NOT NULL,
    lat DOUBLE NOT NULL,
    lng DOUBLE NOT NULL,
    google_place_id VARCHAR(120) NOT NULL DEFAULT ''
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS menus (
    id VARCHAR(120) PRIMARY KEY,
    restaurant_id VARCHAR(100) NOT NULL,
    dish_name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price INT NOT NULL,
    prep_minutes INT NOT NULL,
    is_peak_combo TINYINT(1) NOT NULL DEFAULT 1,
    combo_includes VARCHAR(255) NOT NULL DEFAULT '',
    is_best_seller TINYINT(1) NOT NULL DEFAULT 0,
    is_addon TINYINT(1) NOT NULL DEFAULT 0,
    image_url TEXT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(100) PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    student_id VARCHAR(64) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(64) NOT NULL DEFAULT '',
    password_hash VARCHAR(255) NOT NULL,
    points INT NOT NULL DEFAULT 50,
    auth_provider VARCHAR(40) NOT NULL DEFAULT 'password',
    created_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(100) PRIMARY KEY,
    order_code VARCHAR(32) NOT NULL,
    user_id VARCHAR(100) NULL,
    restaurant_id VARCHAR(100) NOT NULL,
    dish_id VARCHAR(120) NOT NULL,
    quantity INT NOT NULL,
    items_json TEXT NOT NULL,
    total_price INT NOT NULL,
    arrival_minutes INT NOT NULL,
    payment_method VARCHAR(32) NOT NULL DEFAULT 'cash',
    payment_status VARCHAR(32) NOT NULL DEFAULT 'unpaid',
    receipt_code VARCHAR(64) NOT NULL DEFAULT '',
    paid_at VARCHAR(64) NOT NULL DEFAULT '',
    voucher_discount INT NOT NULL DEFAULT 0,
    building VARCHAR(64) NOT NULL DEFAULT 'library_tqb',
    customer_note TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'received',
    created_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id VARCHAR(100) PRIMARY KEY,
    restaurant_id VARCHAR(100) NOT NULL,
    user_id VARCHAR(100) NULL,
    author_name VARCHAR(120) NOT NULL,
    author_mssv VARCHAR(64) NOT NULL DEFAULT '',
    rating DOUBLE NOT NULL,
    hygiene_rating DOUBLE NOT NULL DEFAULT 5,
    actual_wait_minutes INT NOT NULL DEFAULT 5,
    comment TEXT NOT NULL,
    image_url TEXT NOT NULL,
    created_at VARCHAR(64) NOT NULL,
    updated_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
];

function createMysqlAdapter(config = {}) {
  let pool = config.pool || null;

  function ensurePool() {
    if (pool) return pool;
    const mysql = require('mysql2/promise');
    const uri = config.connectionString || process.env.DATABASE_URL;
    if (uri && uri.startsWith('mysql://')) {
      pool = mysql.createPool(uri);
    } else {
      pool = mysql.createPool({
        host: process.env.MYSQL_HOST || '127.0.0.1',
        port: Number(process.env.MYSQL_PORT) || 3306,
        user: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || '',
        database: process.env.MYSQL_DATABASE || 'hust_lunch',
        waitForConnections: true,
        connectionLimit: 10
      });
    }
    return pool;
  }

  const driver = {
    client: 'mysql',
    async init() {
      const p = ensurePool();
      for (const ddl of MYSQL_DDL) {
        await p.query(ddl);
      }
    },
    async all(sql, params = []) {
      const [rows] = await ensurePool().execute(sql, params);
      return rows;
    },
    async get(sql, params = []) {
      const [rows] = await ensurePool().execute(sql, params);
      return rows[0] || null;
    },
    async run(sql, params = []) {
      const [result] = await ensurePool().execute(sql, params);
      return result;
    },
    async insertIgnore(table, row) {
      const cols = Object.keys(row);
      const placeholders = cols.map(() => '?').join(', ');
      const sql = `INSERT IGNORE INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`;
      const [result] = await ensurePool().execute(sql, cols.map((c) => row[c]));
      return (result.affectedRows || 0) > 0;
    },
    async close() {
      if (pool && typeof pool.end === 'function') {
        await pool.end();
        pool = null;
      }
    }
  };

  return createBaseSqlAdapter(driver);
}

module.exports = { createMysqlAdapter };
