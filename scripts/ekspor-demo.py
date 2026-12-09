#!/usr/bin/env python3
"""Salin file demo (*.dc.html) dari artifact Claude ke docs/ untuk GitHub Pages.

Pakai: python3 scripts/ekspor-demo.py <folder-berisi-file-.dc.html> [support.js] [logo.png]
- Mengganti alamat gambar /_blob/<id> menjadi ./logo.png
- Menyisipkan fit.js supaya pas di layar HP
- Menyisipkan bahasa.js (pilihan Indonesia/English; buat ulang dengan node scripts/buat-bahasa-demo.mjs)
- Menyisipkan penjelasan.js (lembar penjelasan rahinan; buat ulang dengan node scripts/buat-penjelasan-demo.mjs)
"""
import pathlib, re, shutil, sys

src = pathlib.Path(sys.argv[1])
docs = pathlib.Path(__file__).resolve().parent.parent / "docs"
if len(sys.argv) > 2: shutil.copy(sys.argv[2], docs / "support.js")
if len(sys.argv) > 3: shutil.copy(sys.argv[3], docs / "logo.png")
tag = '<script src="./support.js"></script>'
for f in sorted(src.glob("*.dc.html")):
    t = f.read_text(encoding="utf-8")
    t = re.sub(r"/_blob/[0-9a-f]{32}", "./logo.png", t)
    if "fit.js" not in t:
        t = t.replace(tag, '<script src="./fit.js"></script>\n' + tag, 1)
    if "bahasa.js" not in t:
        t = t.replace(tag, '<script src="./bahasa.js"></script>\n' + tag, 1)
    if "penjelasan.js" not in t:
        t = t.replace(tag, '<script src="./penjelasan.js"></script>\n' + tag, 1)
    (docs / f.name).write_text(t, encoding="utf-8")
    print("ok", f.name)
