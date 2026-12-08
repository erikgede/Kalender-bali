// GitHub Pages hanya punya file statis: membuka/memuat ulang /Kalender-bali/app/bulan atau /app/fitur/... langsung
// akan 404. docs/404.html = salinan index.html app, jadi rute app tetap terbuka; alamat lain diarahkan ke demo.
import { readFileSync, writeFileSync } from 'node:fs';

const html = readFileSync('docs/app/index.html', 'utf8');
const jaga =
  "<script>(function(){var p=location.pathname;if(!/^\\/Kalender-bali\\/app(\\/|$)/i.test(p)){location.replace('/Kalender-bali/');}})();</script>";
writeFileSync('docs/404.html', html.replace('<head>', '<head>' + jaga));
console.log('docs/404.html ditulis');
