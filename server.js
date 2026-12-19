const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const { getStore } = require('./src/store');
const { handleApi } = require('./src/api-handler');

const PORT = Number(process.env.PORT) || 3000;

// Khai báo tường minh đường dẫn tĩnh để @vercel/nft đóng gói đầy đủ khi deploy lên Vercel
const STATIC_FILES = {
  '/': { file: path.join(__dirname, 'index.html'), type: 'text/html; charset=utf-8' },
  '/index.html': { file: path.join(__dirname, 'index.html'), type: 'text/html; charset=utf-8' },
  '/screen_flow_viewer.html': { file: path.join(__dirname, 'screen_flow_viewer.html'), type: 'text/html; charset=utf-8' },
  '/css/style.css': { file: path.join(__dirname, 'css', 'style.css'), type: 'text/css; charset=utf-8' },
  '/js/i18n.js': { file: path.join(__dirname, 'js', 'i18n.js'), type: 'application/javascript; charset=utf-8' },
  '/js/app.js': { file: path.join(__dirname, 'js', 'app.js'), type: 'application/javascript; charset=utf-8' },
  '/js/api.js': { file: path.join(__dirname, 'js', 'api.js'), type: 'application/javascript; charset=utf-8' },
  '/js/fallback-data.js': { file: path.join(__dirname, 'js', 'fallback-data.js'), type: 'application/javascript; charset=utf-8' }
};

function serveStatic(req, res, urlObj) {
  let reqPath = decodeURIComponent(urlObj.pathname);
  const entry = STATIC_FILES[reqPath] || STATIC_FILES['/index.html'];

  fs.readFile(entry.file, (err, content) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Internal Server Error');
    }
    res.writeHead(200, { 'Content-Type': entry.type });
    res.end(content);
  });
}

// Handler chuẩn (req, res) cho cả Vercel Serverless lẫn Local HTTP Server
async function requestHandler(req, res) {
  const urlObj = new URL(req.url || '/', `http://${req.headers?.host || 'localhost'}`);
  if (req.method && req.method.toUpperCase() === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.writeHead(204);
    return res.end();
  }
  if (urlObj.pathname.startsWith('/api/')) {
    return handleApi(req, res, urlObj);
  }
  return serveStatic(req, res, urlObj);
}

function createAppServer() {
  getStore().catch((err) => console.error('[DB Warmup Error]', err));
  return http.createServer(requestHandler);
}

requestHandler.createAppServer = createAppServer;

if (require.main === module) {
  const server = createAppServer();
  server.listen(PORT, () => {
    console.log(`HUST Lunch Express server running at http://localhost:${PORT}`);
  });
}

module.exports = requestHandler;
