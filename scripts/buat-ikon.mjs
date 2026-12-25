// Membuat semua ikon, splash, dan aset toko dari satu sumber: assets/logo.svg (logo resmi Bli Bali).
// Pakai: node scripts/buat-ikon.mjs   (butuh Playwright + Chromium; tidak ikut dependensi app)
// Warna ikon app (layar utama HP, toko, favicon, splash): WARNA_IKON, bawaan emas #C5A15B (palet final 18 Des). Logo di dalam app, ikon notifikasi,
// dan ikon bertema Android tetap putih (sistem hanya memakai bentuknya / app mewarnainya sendiri).
// Contoh varian putih: WARNA_IKON=#FFFFFF node scripts/buat-ikon.mjs
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = require(execSync('npm root -g').toString().trim() + '/playwright'));
}

const svg = readFileSync('assets/logo.svg', 'utf8');
const RASIO = 446.2 / 406; // lebar : tinggi logo
const IKON = process.env.WARNA_IKON || '#C5A15B';
const KELUAR = process.env.KELUAR || '';
const svgWarna = (w) => svg.replace(/fill="#FFFFFF"/g, `fill="${w}"`);

/**
 * Satu aset: kanvas lebar x tinggi, logo selebar `logo` px di tengah (geser `dy` px ke bawah, minus = naik).
 * bg null = transparan.
 */
const aset = [
  // Ikon utama (iOS + bawaan Expo). App Store menolak ikon transparan, jadi latar hitam penuh.
  { warna: IKON, file: 'assets/icon.png', w: 1024, h: 1024, logo: 800, bg: '#000000' },
  // Android adaptive icon: logo di dalam zona aman (lingkaran 66/108 kanvas), latar terpisah.
  // Logo berbentuk segitiga (lebar di bawah), jadi digeser naik 36 px supaya muat lebih besar di lingkaran.
  // 520 px = paling besar yang masih utuh di zona aman (piksel terjauh harus <= 313). Jangan lebih besar.
  { warna: IKON, file: 'assets/android-icon-foreground.png', w: 1024, h: 1024, logo: 520, dy: -36, bg: null },
  { file: 'assets/android-icon-background.png', w: 1024, h: 1024, logo: 0, bg: '#000000' },
  // Ikon bertema Android 13+ (Material You): hanya bentuk (alfa) yang dipakai sistem.
  { file: 'assets/android-icon-monochrome.png', w: 1024, h: 1024, logo: 520, dy: -36, bg: null },
  // Ikon notifikasi Android (bilah status): putih di atas transparan.
  { file: 'assets/notification-icon.png', w: 96, h: 96, logo: 76, bg: null },
  // Splash bawaan (native): logo di kanvas persegi transparan; ukurannya diatur imageWidth di app.json.
  { warna: IKON, file: 'assets/splash-icon.png', w: 600, h: 600, logo: 420, bg: null },
  // Logo di dalam app (bilah atas, menu, Tentang, layar memuat): 3x ukuran tampil terbesar.
  { file: 'assets/logo.png', w: 330, h: Math.round(330 / RASIO), logo: 330, bg: null },
  // Web: favicon + ikon PWA (manifest) + ikon "maskable" (Android memotong jadi lingkaran).
  { warna: IKON, file: 'assets/favicon.png', w: 196, h: 196, logo: 150, bg: '#000000' },
  { warna: IKON, file: 'assets/web/icon-192.png', w: 192, h: 192, logo: 150, bg: '#000000' },
  { warna: IKON, file: 'assets/web/icon-512.png', w: 512, h: 512, logo: 400, bg: '#000000' },
  { warna: IKON, file: 'assets/web/icon-maskable-512.png', w: 512, h: 512, logo: 260, dy: -18, bg: '#000000' },
  // Toko: ikon Play Store 512 x 512.
  { warna: IKON, file: 'store/play-icon-512.png', w: 512, h: 512, logo: 400, bg: '#000000' },
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const a of aset) {
  const file = KELUAR + a.file;
  mkdirSync(file.replace(/\/[^/]+$/, ''), { recursive: true });
  await page.setViewportSize({ width: a.w, height: a.h });
  const logo = a.logo
    ? svgWarna(a.warna ?? '#FFFFFF').replace('<svg ', `<svg width="${a.logo}" height="${a.logo / RASIO}" style="transform:translateY(${a.dy ?? 0}px)" `)
    : '';
  await page.setContent(
    `<html><body style="margin:0;width:${a.w}px;height:${a.h}px;display:flex;align-items:center;justify-content:center;background:${a.bg ?? 'transparent'}">${logo}</body></html>`,
  );
  await page.screenshot({ path: file, omitBackground: !a.bg });
  console.log('✓', file);
}

// Feature graphic Play Store (1024 x 500): logo + nama app, tanpa teks kecil (tampil sebagai banner).
await page.setViewportSize({ width: 1024, height: 500 });
await page.setContent(`<html><body style="margin:0;width:1024px;height:500px;background:#000;display:flex;align-items:center;justify-content:center;gap:56px;font-family:-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#F2F2F2">
  ${svgWarna(IKON).replace('<svg ', `<svg width="220" height="${220 / RASIO}" `)}
  <div><div style="font-size:72px;font-weight:700;letter-spacing:-1px">Kalender Bali</div>
  <div style="font-size:30px;color:#F5B83D;margin-top:8px;letter-spacing:2px">by Bli Bali</div></div>
</body></html>`);
await page.screenshot({ path: KELUAR + 'store/feature-graphic-1024x500.png' });
console.log('✓ store/feature-graphic-1024x500.png');
await browser.close();
