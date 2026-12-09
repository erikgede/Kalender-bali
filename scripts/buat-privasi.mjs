// Membuat docs/privasi.html (Indonesia + English) dari src/privasi/isi.json.
// Tautan ini yang diisi di App Store Connect dan Google Play Console:
// https://erikgede.github.io/Kalender-bali/privasi.html
import { readFileSync, writeFileSync } from 'node:fs';

const isi = JSON.parse(readFileSync(new URL('../src/privasi/isi.json', import.meta.url), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const blok = (b) => `
<section id="${b}" lang="${b}">
  <h1>${esc(isi.judul[b])}</h1>
  <p class="tgl">${esc(isi.berlaku[b])}</p>
  <p>${esc(isi.pembuka[b])}</p>
${isi.bagian.map((x) => `  <h2>${esc(x[b][0])}</h2>\n  <p>${esc(x[b][1])}</p>`).join('\n')}
</section>`;

const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kebijakan Privasi · Privacy Policy — Kalender Bali</title>
<style>
  :root { color-scheme: dark light; }
  body { margin: 0; background: #000; color: #f2f2f2; font: 16px/1.6 -apple-system, system-ui, 'Segoe UI', Roboto, sans-serif; }
  main { max-width: 680px; margin: 0 auto; padding: 28px 20px 60px; }
  nav { display: flex; gap: 10px; margin-bottom: 8px; }
  nav a { color: #000; background: #f5b83d; padding: 6px 14px; border-radius: 99px; text-decoration: none; font-weight: 600; font-size: 14px; }
  h1 { font-size: 28px; margin: 24px 0 0; }
  h2 { font-size: 18px; margin: 26px 0 4px; }
  p { margin: 6px 0; color: #d8d8d8; }
  .tgl { color: #8e8e93; font-size: 14px; }
  hr { border: none; border-top: 1px solid #333; margin: 40px 0 8px; }
  footer { color: #8e8e93; font-size: 13px; margin-top: 30px; }
</style>
</head>
<body>
<main>
<nav><a href="#id">Bahasa Indonesia</a><a href="#en">English</a></nav>
${blok('id')}
<hr>
${blok('en')}
<footer>Kalender Bali · Bli Bali</footer>
</main>
</body>
</html>
`;
writeFileSync(new URL('../docs/privasi.html', import.meta.url), html);
console.log('docs/privasi.html siap');
