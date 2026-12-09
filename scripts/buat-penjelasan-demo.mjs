// Membuat docs/penjelasan.js (lembar penjelasan singkat rahinan untuk demo) dari src/penjelasan/isi.ts
// dan terjemahan src/bahasa/en.ts, supaya isi demo sama dengan app.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const akar = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
function muat(rel) {
  const js = ts.transpileModule(fs.readFileSync(path.join(akar, rel), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const mod = { exports: {} };
  new Function('module', 'exports', js)(mod, mod.exports);
  return mod.exports;
}
const { PENJELASAN } = muat('src/penjelasan/isi.ts');
const { EN } = muat('src/bahasa/en.ts');
const perlu = new Set(['Tutup', 'Tutup penjelasan', 'Libur nasional', 'Cuti bersama', 'HARI RAYA', 'PERSEMBAHYANGAN UMUM', 'Lihat di kalender', 'Berikutnya']);
for (const p of Object.values(PENJELASAN)) {
  perlu.add(p.makna);
  if (p.umum) perlu.add(p.umum);
}
const en = {};
for (const k of perlu) {
  if (!EN[k]) throw new Error('Terjemahan belum ada: ' + k);
  en[k] = EN[k];
}
const runtime = fs.readFileSync(path.join(akar, 'scripts/penjelasan-demo/runtime.js'), 'utf8');
fs.writeFileSync(
  path.join(akar, 'docs/penjelasan.js'),
  runtime.replace('__DATA__', JSON.stringify(PENJELASAN)).replace('__EN__', JSON.stringify(en)),
);
// Pasang <script src="./penjelasan.js"> di setiap halaman demo (halaman Fitur* memuat Fitur lewat dc-import).
const tag = '<script src="./support.js"></script>';
for (const f of fs.readdirSync(path.join(akar, 'docs')).filter((f) => f.endsWith('.dc.html'))) {
  const p = path.join(akar, 'docs', f);
  let t = fs.readFileSync(p, 'utf8');
  if (!t.includes('penjelasan.js')) {
    t = t.replace(tag, '<script src="./penjelasan.js"></script>\n' + tag);
    fs.writeFileSync(p, t);
  }
}
console.log('docs/penjelasan.js siap,', Object.keys(PENJELASAN).length, 'entri');
