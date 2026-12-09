// Lembar penjelasan singkat rahinan untuk demo, dibuat oleh scripts/buat-penjelasan-demo.mjs
// dari src/penjelasan/isi.ts dan src/bahasa/en.ts (isi dan terjemahan sama dengan app).
(function () {
  var DATA = __DATA__;
  var EN = __EN__;
  function en() { try { return window.localStorage.getItem('kb-bahasa') === 'en'; } catch (e) { return false; } }
  function tr(s) { return en() && EN[s] ? EN[s] : s; }
  function kunci(nama, libur) {
    var n = String(nama).toLowerCase();
    if (n.indexOf('nyepi') >= 0) return 'nyepi';
    if (libur) return 'libur';
    if (n.indexOf('purnama') === 0) return 'purnama';
    if (n.indexOf('tilem') === 0) return 'tilem';
    if (n.indexOf('buda cemeng') === 0) return /klawu$/.test(n) ? 'buda-cemeng-klawu' : 'buda-cemeng';
    if (n.indexOf('anggara kasih') === 0) return 'anggara-kasih';
    if (n.indexOf('tumpek') === 0) { var k = 'tumpek-' + n.split(' ')[1]; return DATA[k] ? k : 'tumpek'; }
    var k2 = n.replace(/\s+/g, '-');
    return DATA[k2] ? k2 : 'libur';
  }
  function cocok(k, nama) {
    var n = String(nama).toLowerCase();
    if (k === 'tumpek') return n.indexOf('tumpek') === 0;
    if (k === 'buda-cemeng') return n.indexOf('buda cemeng') === 0;
    if (k === 'anggara-kasih') return n.indexOf('anggara kasih') === 0;
    return kunci(nama) === k;
  }
  function kamus() {
    return Object.keys(DATA).filter(function (k) { return !DATA[k].bukanKamus; })
      .map(function (k) { return { kunci: k, p: DATA[k] }; })
      .sort(function (a, b) { return a.p.nama.localeCompare(b.p.nama); });
  }
  function el(tag, css, teks) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (teks != null) e.textContent = teks; return e; }
  var LONCENG = '<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4" stroke="__W__" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  var aktif = null;
  function tutup() { if (aktif) { aktif.remove(); aktif = null; document.removeEventListener('keydown', esc); } }
  function esc(e) { if (e.key === 'Escape') tutup(); }
  function lompatKe(iso) {
    try {
      window.localStorage.setItem('kb-lompat', JSON.stringify({ key: iso, t: Date.now() }));
      window.localStorage.removeItem('kb-asal');
      window.localStorage.setItem('kb-arah', JSON.stringify({ d: 'mundur', t: Date.now(), ke: 'Main' }));
    } catch (e) {}
    location.href = 'Main.dc.html';
  }
  /**
   * o = { nama, kunci?, libur?, ket?, iso?, lihat?, semua?: [o, ...] }
   * ket = baris tanggal (Indonesia; tanggal diterjemahkan oleh bahasa.js).
   */
  function buka(o) {
    tutup();
    var hal = document.querySelector('.kb-hal') || document.body;
    var k = o.kunci || kunci(o.nama), p = DATA[k] || DATA.libur;
    var gerak = true; try { gerak = window.localStorage.getItem('kb-anim') !== '0'; } catch (e) {}
    var akar = el('div', 'position:absolute;inset:0;z-index:90');
    var redup = el('button', 'position:absolute;inset:0;border:none;padding:0;background:rgba(0,0,0,0.55)');
    redup.setAttribute('aria-label', tr('Tutup penjelasan'));
    redup.onclick = tutup;
    var lembar = el('div', 'position:absolute;left:12px;right:12px;bottom:16px;max-width:560px;margin:0 auto;max-height:calc(100% - 56px);overflow-y:auto;box-sizing:border-box;padding:14px 16px 16px;border-radius:24px;background:var(--bg);color:var(--fg);border:1px solid var(--line3);box-shadow:0 -8px 30px rgba(0,0,0,0.6);text-align:left;font-family:Inter, sans-serif;' + (gerak ? 'animation:kbLembarNaik .24s cubic-bezier(.2,.8,.2,1) both;' : ''));
    lembar.setAttribute('role', 'dialog');
    lembar.setAttribute('aria-modal', 'true');
    lembar.setAttribute('aria-label', o.nama);
    if (!document.getElementById('kb-lembar-gaya')) { var st = el('style'); st.id = 'kb-lembar-gaya'; st.textContent = '@keyframes kbLembarNaik{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}'; document.head.appendChild(st); }
    var liburMurni = p.jenis === 'Libur';
    var kepala = el('div', 'display:flex;align-items:center;gap:8px');
    var lencana = el('span', 'width:20px;height:20px;border-radius:6px;flex:none;display:flex;align-items:center;justify-content:center;background:' + (liburMurni ? '#FF453A' : 'var(--amber)'));
    lencana.innerHTML = LONCENG.replace('__W__', liburMurni ? '#FFFFFF' : '#141414');
    var label = liburMurni ? tr(o.libur || 'Libur nasional').toUpperCase() : p.jenis === 'Rahinan' ? (en() ? 'HOLY DAY' : 'RAHINAN') : p.jenis === 'Hari raya' ? tr('HARI RAYA') : 'PURNAMA & TILEM';
    kepala.appendChild(lencana);
    kepala.appendChild(el('span', 'font-size:calc(11.5px * var(--fs));letter-spacing:0.06em;color:#8E8E93', label));
    if (o.libur && !liburMurni) kepala.appendChild(el('span', 'padding:0 6px;border-radius:6px;border:1px solid #FF453A;color:#FF453A;font-size:calc(10.5px * var(--fs));font-weight:600;line-height:16px', o.libur));
    var x = el('button', 'margin-left:auto;width:32px;height:32px;border-radius:16px;border:none;background:var(--line2);color:#8E8E93;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0');
    x.setAttribute('aria-label', tr('Tutup'));
    x.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg>';
    x.onclick = tutup;
    kepala.appendChild(x);
    lembar.appendChild(kepala);
    if (o.semua && o.semua.length > 1) {
      var pil = el('div', 'display:flex;flex-wrap:wrap;gap:6px;margin-top:12px');
      o.semua.forEach(function (s) {
        var on = s.nama === o.nama;
        var b = el('button', 'height:32px;padding:0 12px;border-radius:999px;font:inherit;font-size:calc(13px * var(--fs));cursor:pointer;' + (on ? 'border:1px solid var(--amber);background:var(--amber);color:#141414;font-weight:600' : 'border:1px solid var(--line3);background:transparent;color:var(--fg)'), s.nama);
        b.setAttribute('aria-pressed', String(on));
        b.onclick = function () { if (!on) buka(Object.assign({}, o, s, { kunci: '', semua: o.semua })); };
        pil.appendChild(b);
      });
      lembar.appendChild(pil);
    }
    var judul = el('h2', 'margin:8px 0 0;font-size:calc(22px * var(--fs));font-weight:700;color:var(--fg)', o.nama);
    lembar.appendChild(judul);
    if (o.ket) lembar.appendChild(el('div', 'margin-top:2px;font-size:calc(13px * var(--fs));color:#8E8E93', en() ? o.ket.replace(/^Berikutnya: /, 'Next: ') : o.ket));
    var teks = 'margin-top:10px;font-size:calc(15px * var(--fs));line-height:1.47;color:var(--fg2)';
    lembar.appendChild(el('div', teks, tr(p.makna)));
    if (p.umum) {
      lembar.appendChild(el('div', 'margin-top:16px;font-size:calc(12px * var(--fs));letter-spacing:0.06em;color:#8E8E93', tr('PERSEMBAHYANGAN UMUM')));
      lembar.appendChild(el('div', teks, tr(p.umum)));
    }
    if (o.iso || o.lihat) {
      var lihat = el('button', 'margin-top:16px;width:100%;height:44px;border-radius:12px;border:none;background:var(--amber);color:#141414;font:inherit;font-weight:700;font-size:calc(15px * var(--fs));cursor:pointer', tr('Lihat di kalender'));
      lihat.onclick = function () { tutup(); if (o.lihat) o.lihat(); else lompatKe(o.iso); };
      lembar.appendChild(lihat);
    }
    var sp = el('div', 'margin-top:12px;height:72px;box-sizing:border-box;border-radius:18px;border:1.5px dashed var(--line3);display:flex;align-items:center;justify-content:center;font-size:calc(12px * var(--fs));letter-spacing:0.08em;color:#8E8E93', 'SPONSOR');
    sp.setAttribute('aria-label', 'Ruang sponsor');
    lembar.appendChild(sp);
    akar.appendChild(redup);
    akar.appendChild(lembar);
    hal.appendChild(akar);
    aktif = akar;
    document.addEventListener('keydown', esc);
    setTimeout(function () { try { x.focus({ preventScroll: true }); } catch (e) {} }, 0);
  }
  window.KBPenjelasan = { data: DATA, kunci: kunci, cocok: cocok, kamus: kamus, buka: buka, tutup: tutup, tr: tr };
})();
