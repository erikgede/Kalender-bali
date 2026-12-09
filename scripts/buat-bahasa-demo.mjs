// Membuat docs/bahasa.js (pilihan bahasa demo) dari kamus app src/bahasa/en.ts
// ditambah teks khusus demo di scripts/bahasa-demo/tambahan.json, lalu memasang
// <script src="./bahasa.js"> di setiap docs/*.dc.html.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const akar = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = fs.readFileSync(path.join(akar, 'src/bahasa/en.ts'), 'utf8');
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const mod = { exports: {} };
new Function('module', 'exports', js)(mod, mod.exports);
const tambahan = JSON.parse(fs.readFileSync(path.join(akar, 'scripts/bahasa-demo/tambahan.json'), 'utf8'));
const kamus = { ...mod.exports.EN, ...tambahan };
const runtime = fs.readFileSync(path.join(akar, 'scripts/bahasa-demo/runtime.js'), 'utf8');
fs.writeFileSync(path.join(akar, 'docs/bahasa.js'), runtime.replace('__KAMUS__', JSON.stringify(kamus)));
const tag = '<script src="./support.js"></script>';
for (const f of fs.readdirSync(path.join(akar, 'docs')).filter((f) => f.endsWith('.dc.html'))) {
  const p = path.join(akar, 'docs', f);
  let t = fs.readFileSync(p, 'utf8');
  if (!t.includes('bahasa.js')) {
    t = t.replace(tag, '<script src="./bahasa.js"></script>\n' + tag);
    fs.writeFileSync(p, t);
  }
}
console.log('docs/bahasa.js siap,', Object.keys(kamus).length, 'teks');
