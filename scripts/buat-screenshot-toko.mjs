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

// Nama folder, lebar, tinggi, skala, ruang aman atas/bawah (Dynamic Island & garis home di iPhone).
const PERANGKAT = [
  ['play-hp', 360, 720, 3, 0, 0],
  ['ios-6.9', 440, 956, 3, 62, 34],
  ['ios-6.1', 393, 852, 3, 59, 34],
];
const BAHASA = ['id', 'en'];
/** "Hari ini" di screenshot: Galungan, 13 Januari 2027 pukul 10.09 WITA. */
const SAAT = new Date('2027-01-13T10:09:36+08:00');

const browser = await chromium.launch();

async function potret([nama, w, h, dsf, atas, bawah], bahasa) {
  const out = `store/screenshot/${nama}/${bahasa}`;
  mkdirSync(out, { recursive: true });
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: dsf,
    isMobile: true,
    hasTouch: true,
    timezoneId: 'Asia/Makassar',
    locale: bahasa === 'id' ? 'id-ID' : 'en-US',
  });
  // Khusus screenshot: sembunyikan ruang sponsor dan petunjuk pertama kali. App sendiri tidak berubah.
  await ctx.addInitScript(() => {
    localStorage.setItem('kb-hint-bola2', JSON.stringify({ hari: 9, ring: 9, kartu: 9, bulan: 9, kembali: 9 }));
    const css = '[aria-label="Ruang sponsor"]{display:none!important}';
    const pasang = () => document.head && document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
    if (document.head) pasang();
    else document.addEventListener('DOMContentLoaded', pasang);
  });
  const p = await ctx.newPage();
  await p.clock.install({ time: SAAT });
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: atas, bottom: bawah } });
  const shot = async (f) => {
    await p.waitForTimeout(1800);
    const png = `${out}/${f}.png`;
    await p.screenshot({ path: png });
    execSync(`convert "${png}" -quality 92 "${png.replace(/png$/, 'jpg')}"`);
    unlinkSync(png);
  };
  const buka = async (jalur) => {
    await p.goto(B + jalur);
    await p.waitForTimeout(1500);
  };
  await buka('/');
  await shot('1-beranda');
  await p.mouse.click(w / 2, atas + w * 0.62); // ketuk ring: pop-out detail hari
  await shot('2-detail-hari');
  await buka('/bulan');
  await shot('3-bulan');
  await buka('/');
  await p.getByText('Galungan', { exact: true }).last().click(); // buka tumpukan kartu
  await p.waitForTimeout(1200);
  await p.getByText('Galungan', { exact: true }).last().click(); // lalu penjelasan kartu pertama
  await shot('4-penjelasan');
  await buka('/fitur/rahinan');
  await shot('5-rahinan-setahun');
  await buka('/');
  await p.getByRole('tab').first().click();
  await shot('6-cari');
  await ctx.close();
  console.log('✓', out);
}

for (const d of PERANGKAT) await Promise.all(BAHASA.map((b) => potret(d, b)));
await browser.close();
server.close();
