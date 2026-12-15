const os = require('node:os');
const path = require('node:path');
const { createSqliteAdapter } = require('./adapters/sqlite-adapter');
const { createPostgresAdapter } = require('./adapters/postgres-adapter');
const { createMysqlAdapter } = require('./adapters/mysql-adapter');
const { createJsonAdapter } = require('./adapters/json-adapter');
const helpers = require('./helpers');

const SUPPORTED_CLIENTS = new Set(['sqlite', 'postgres', 'postgresql', 'mysql', 'json']);

let cachedStore = null;
let cachedKey = '';

function resolveDbClient(options = {}) {
  const explicit = String(options.client || process.env.DB_CLIENT || '').trim().toLowerCase();
  if (explicit) {
    if (!SUPPORTED_CLIENTS.has(explicit)) {
      throw new Error(`Unsupported DB_CLIENT "${explicit}". Expected one of: sqlite, postgres, mysql, json.`);
    }
    return explicit === 'postgresql' ? 'postgres' : explicit;
  }

  const dbUrl = String(options.connectionString || process.env.DATABASE_URL || '').trim().toLowerCase();
  if (dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://')) return 'postgres';
  if (dbUrl.startsWith('mysql://') || dbUrl.startsWith('mysql2://')) return 'mysql';

  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return 'json';
  }
  return 'sqlite';
}

function createStoreInstance(options = {}) {
  const client = resolveDbClient(options);
  if (client === 'postgres') {
    return createPostgresAdapter(options);
  }
  if (client === 'mysql') {
    return createMysqlAdapter(options);
  }
  if (client === 'json') {
    const jsonPath = options.filePath || process.env.JSON_DB_PATH || path.join(os.tmpdir(), 'hust_lunch_db_v2.json');
    return createJsonAdapter(jsonPath);
  }

  const dbPath = options.dbPath || process.env.SQLITE_DB_PATH || path.join(__dirname, '..', '..', 'db', 'hust_lunch.db');
  return createSqliteAdapter(dbPath);
}

async function getStore(options = {}) {
  const client = resolveDbClient(options);
  const key = `${client}:${options.dbPath || options.filePath || options.connectionString || process.env.DATABASE_URL || 'default'}`;

  if (cachedStore && cachedKey === key && !options.pool) {
    await cachedStore.init();
    return cachedStore;
  }

  try {
    const store = createStoreInstance(options);
    await store.init();
    if (!options.pool) {
      cachedStore = store;
      cachedKey = key;
    }
    return store;
  } catch (err) {
    // Only auto-fallback to /tmp JSON in serverless when sqlite native module is missing
    if (client === 'sqlite') {
      const jsonPath = path.join(os.tmpdir(), 'hust_lunch_db_v2.json');
      const fallbackStore = createJsonAdapter(jsonPath);
      await fallbackStore.init();
      cachedStore = fallbackStore;
      cachedKey = `json:${jsonPath}`;
      return fallbackStore;
    }
    throw err;
  }
}

async function resetStoreCache() {
  if (cachedStore && typeof cachedStore.close === 'function') {
    await cachedStore.close();
  }
  cachedStore = null;
  cachedKey = '';
}

module.exports = {
  SUPPORTED_CLIENTS,
  resolveDbClient,
  createStoreInstance,
  getStore,
  resetStoreCache,
  ...helpers
};
