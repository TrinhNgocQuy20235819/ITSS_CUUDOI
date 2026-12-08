/**
 * Script dành riêng cho Dev/Admin để đồng bộ thêm quán ăn thật quanh ĐHBK Hà Nội vào SQLite DB
 * Sử dụng:
 *   node scripts/sync-maps.js --osm        (Miễn phí qua OpenStreetMap Overpass API)
 *   node scripts/sync-maps.js --google     (Dùng GOOGLE_MAPS_API_KEY trong file .env)
 */
const http = require('node:http');

const useGoogle = process.argv.includes('--google');
const provider = useGoogle ? 'google' : 'osm';
const port = Number(process.env.PORT) || 3000;

async function main() {
  const res = await fetch(`http://127.0.0.1:${port}/api/maps/sync-hust`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider })
  });
  const json = await res.json();
  console.log(JSON.stringify(json, null, 2));
}

main().catch((err) => {
  console.error('Lỗi khi đồng bộ (hãy chắc chắn server đang chạy tại port ' + port + '):', err.message);
  process.exit(1);
});
