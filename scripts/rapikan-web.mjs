// Dijalankan setelah `expo export` (npm run web:pages).
// 1) Pasang viewport-fit=cover, manifest + meta "web app": bila dibuka dari ikon di layar utama HP (Tambahkan ke Layar Utama),
//    app tampil layar penuh tanpa bilah alamat, jadi proporsinya setinggi layar HP.
// 2) docs/404.html = salinan index.html app: GitHub Pages hanya punya file statis, jadi membuka/memuat ulang
//    /Kalender-bali/app/bulan atau /app/fitur/... langsung tetap membuka app; alamat lain diarahkan ke demo.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';

const DASAR = '/Kalender-bali/app';
copyFileSync('assets/icon.png', 'docs/app/icon.png');
for (const f of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) copyFileSync(`assets/web/${f}`, `docs/app/${f}`);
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
      icons: [
        { src: `${DASAR}/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: `${DASAR}/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: `${DASAR}/icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        { src: `${DASAR}/icon.png`, sizes: '1024x1024', type: 'image/png', purpose: 'any' },
      ],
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
  // "black": status bar iPhone buram hitam dan halaman mulai di bawahnya, jadi logo tidak tertutup jam/sinyal.
  '<meta name="apple-mobile-web-app-status-bar-style" content="black">',
  '<meta name="apple-mobile-web-app-title" content="Kalender Bali">',
  '<meta name="theme-color" content="#000000">',
].join('');
// viewport-fit=cover harus sudah ada di HTML sejak awal: di iPhone (terutama mode layar penuh dari Layar Utama)
// jarak aman poni/status bar (env(safe-area-inset-*)) baru terbaca bila meta ini ada saat halaman dimuat.
const html = readFileSync('docs/app/index.html', 'utf8')
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />')
  .replace('<head>', '<head>' + meta);
if (!html.includes('viewport-fit=cover')) throw new Error('meta viewport tidak ditemukan di index.html');
writeFileSync('docs/app/index.html', html);

const jaga =
  "<script>(function(){var p=location.pathname;if(!/^\\/Kalender-bali\\/app(\\/|$)/i.test(p)){location.replace('/Kalender-bali/');}})();</script>";
writeFileSync('docs/404.html', html.replace('<head>', '<head>' + jaga));
console.log('docs/app/index.html + manifest + docs/404.html siap');
