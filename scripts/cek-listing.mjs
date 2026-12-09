// Cek batas karakter listing toko (store/listing.md). Pakai: node scripts/cek-listing.mjs
import { readFileSync } from 'node:fs';
const BATAS = { nama: 30, subjudul: 30, singkat: 80, promo: 170, 'kata-kunci': 100, panjang: 4000 };
const teks = readFileSync('store/listing.md', 'utf8');
let gagal = 0;
for (const [, kunci, isi] of teks.matchAll(/<!-- ([a-z-]+) -->\n### [^\n]*\n([\s\S]*?)(?=\n<!-- |\n---|$)/g)) {
  const n = [...isi.trim()].length;
  const ok = n <= BATAS[kunci];
  if (!ok) gagal++;
  console.log(`${ok ? '✓' : '✗'} ${kunci}: ${n}/${BATAS[kunci]}`);
}
process.exit(gagal ? 1 : 0);
