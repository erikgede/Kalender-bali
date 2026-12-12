// Screenshot toko dari versi web app. Jalankan dulu `npm run web:pages`, lalu: node scripts/buat-screenshot-toko.mjs
// Ruang sponsor disembunyikan di screenshot (aturan toko: tanpa iklan/slot kosong).
// Butuh Playwright + Chromium dan ImageMagick (`convert`, untuk JPEG). Hasil: store/screenshot/<perangkat>/.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, statSync, unlinkSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = require(execSync('npm root -g').toString().trim() + '/playwright'));
}

// Server statis kecil: alamat yang tidak ada diarahkan ke 404.html (sama seperti GitHub Pages).
const AKAR = path.resolve('docs');
const server = http
  .createServer((q, s) => {
    let f = path.join(AKAR, decodeURIComponent(q.url.split('?')[0]).replace(/^\/Kalender-bali/, ''));
    if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!existsSync(f)) f = path.join(AKAR, '404.html');
    const jenis = { '.html': 'text/html', '.js': 'application/javascript', '.png': 'image/png', '.json': 'application/json' };
    s.writeHead(200, { 'content-type': jenis[path.extname(f)] || 'application/octet-stream' });
    createReadStream(f).pipe(s);
  })
  .listen(8765);
const B = 'http://localhost:8765/Kalender-bali/app';

const PERANGKAT = [
  ['play-hp', 360, 720, 3],
  ['ios-6.9', 440, 956, 3],
  ['ios-6.5', 414, 896, 3],
  ['ios-6.1', 393, 852, 3],
  ['ipad-13', 1032, 1376, 2],
];

const browser = await chromium.launch();
for (const [nama, w, h, dsf] of PERANGKAT) {
  const out = `store/screenshot/${nama}`;
  mkdirSync(out, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, isMobile: w < 900, hasTouch: true });
  // Khusus screenshot: sembunyikan ruang sponsor. App sendiri tidak berubah.
  await ctx.addInitScript(() => {
    const css = '[aria-label="Ruang sponsor"]{display:none!important}';
    const pasang = () => document.head && document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
    if (document.head) pasang();
    else document.addEventListener('DOMContentLoaded', pasang);
  });
  const p = await ctx.newPage();
  const shot = async (f) => {
    await p.waitForTimeout(2200);
    const png = `${out}/${nama}-${f}.png`;
    await p.screenshot({ path: png });
    execSync(`convert "${png}" -quality 90 "${png.replace(/png$/, 'jpg')}"`);
    unlinkSync(png);
  };
  await p.goto(B + '/');
  // Lewati petunjuk pertama kali supaya tidak menutupi layar.
  await p.evaluate((n) => {
    localStorage.setItem('kb-hint-geser', String(n + 1e9));
    localStorage.setItem('kb-hint-tahan', JSON.stringify({ n: 9, last: n }));
    localStorage.setItem('kb-ring', '3');
  }, Date.now());
  await p.goto(B + '/');
  await shot('1-beranda');
  await p.evaluate(() => localStorage.setItem('kb-ring', '10'));
  await p.goto(B + '/');
  await shot('2-sepuluh-ring');
  await p.evaluate(() => localStorage.setItem('kb-ring', '3'));
  await p.goto(B + '/bulan');
  await shot('3-bulan');
  await p.goto(B + '/');
  await p.waitForTimeout(1500);
  await p.locator('text=RAHINAN').first().click(); // buka tumpukan kartu, lalu kartu pertama
  await p.waitForTimeout(1200);
  await p.locator('text=RAHINAN').last().click();
  await shot('4-penjelasan');
  await p.goto(B + '/fitur/rahinan');
  await shot('5-rahinan-setahun');
  await p.goto(B + '/');
  await p.waitForTimeout(1500);
  await p.getByText('Cari', { exact: true }).last().click();
  await shot('6-cari');
  await ctx.close();
  console.log('✓', out);
}
await browser.close();
server.close();
