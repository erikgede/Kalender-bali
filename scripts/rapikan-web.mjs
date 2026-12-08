// Dijalankan setelah `expo export` (npm run web:pages).
// 1) Pasang manifest + meta "web app": bila dibuka dari ikon di layar utama HP (Tambahkan ke Layar Utama),
//    app tampil layar penuh tanpa bilah alamat, jadi proporsinya setinggi layar HP.
// 2) docs/404.html = salinan index.html app: GitHub Pages hanya punya file statis, jadi membuka/memuat ulang
//    /Kalender-bali/app/bulan atau /app/fitur/... langsung tetap membuka app; alamat lain diarahkan ke demo.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';

const DASAR = '/Kalender-bali/app';
copyFileSync('assets/icon.png', 'docs/app/icon.png');
writeFileSync(
  'docs/app/manifest.json',
  JSON.stringify(
    {
      name: 'Kalender Bali by Bli Bali',
      short_name: 'Kalender Bali',
      start_url: `${DASAR}/`,
      scope: `${DASAR}/`,
      display: 'standalone',
      orientation: 'any',
      background_color: '#000000',
      theme_color: '#000000',
      icons: [{ src: `${DASAR}/icon.png`, sizes: '1024x1024', type: 'image/png', purpose: 'any' }],
    },
    null,
    2,
  ),
);

const meta = [
  `<link rel="manifest" href="${DASAR}/manifest.json">`,
  `<link rel="apple-touch-icon" href="${DASAR}/icon.png">`,
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  '<meta name="apple-mobile-web-app-title" content="Kalender Bali">',
  '<meta name="theme-color" content="#000000">',
].join('');
const html = readFileSync('docs/app/index.html', 'utf8').replace('<head>', '<head>' + meta);
writeFileSync('docs/app/index.html', html);

const jaga =
  "<script>(function(){var p=location.pathname;if(!/^\\/Kalender-bali\\/app(\\/|$)/i.test(p)){location.replace('/Kalender-bali/');}})();</script>";
writeFileSync('docs/404.html', html.replace('<head>', '<head>' + jaga));
console.log('docs/app/index.html + manifest + docs/404.html siap');
