// Pilihan bahasa demo (ID/EN), dibuat oleh scripts/buat-bahasa-demo.mjs dari src/bahasa/en.ts.
// Teks Indonesia di halaman diganti padanan English bila localStorage kb-bahasa = 'en'.
// Istilah Bali (wewaran, wuku, rahinan, sasih) tidak diterjemahkan, sama seperti app.
(function () {
  var EN = __KAMUS__;
  var UP = {};
  Object.keys(EN).forEach(function (k) { UP[k.toUpperCase()] = EN[k].toUpperCase(); });
  var HARI = { Minggu: 'Sunday', Senin: 'Monday', Selasa: 'Tuesday', Rabu: 'Wednesday', Kamis: 'Thursday', Jumat: 'Friday', Sabtu: 'Saturday' };
  var HR = { Min: 'Sun', Sen: 'Mon', Sel: 'Tue', Rab: 'Wed', Kam: 'Thu', Jum: 'Fri', Sab: 'Sat' };
  var BULAN = { Januari: 'January', Februari: 'February', Maret: 'March', April: 'April', Mei: 'May', Juni: 'June', Juli: 'July', Agustus: 'August', September: 'September', Oktober: 'October', November: 'November', Desember: 'December' };
  var BLN = { Mei: 'May', Agu: 'Aug', Okt: 'Oct', Des: 'Dec' };
  var RE_BLN = /\b(\d{1,2}) (Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov|Des)\b/g;
  var RE_BLN2 = /\b(Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov|Des)([- ])(\d{2,4})\b/g;
  var RE_HARI = /\b(Minggu|Senin|Selasa|Rabu|Kamis|Jumat|Sabtu)(?=,| \d)/g;
  var RE_BULAN = /\b(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)( \d{4}|$)/g;
  var RE_TGL_BULAN = /\b(\d{1,2}) (Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\b/g;
  var RE_BULAN_UP = /\b(JANUARI|FEBRUARI|MARET|APRIL|MEI|JUNI|JULI|AGUSTUS|SEPTEMBER|OKTOBER|NOVEMBER|DESEMBER)( \d{4})/g;
  var POLA = [
    [/^(\d+) hari lagi$/, function (m) { return 'in ' + m[1] + ' days'; }],
    [/^(\d+) hari lalu$/, function (m) { return m[1] + ' days ago'; }],
    [/^(\d+) tersimpan$/, function (m) { return m[1] + ' saved'; }],
    [/^Rahinan hari ini, (\d+) rahinan, ketuk untuk membuka daftar$/, function (m) { return "Today's rahinan, " + m[1] + ' rahinan, tap to open the list'; }],
    [/^\+(\d+) lainnya$/, function (m) { return '+' + m[1] + ' more'; }]
  ];
  function inti(s) {
    if (Object.prototype.hasOwnProperty.call(EN, s)) return EN[s];
    if (Object.prototype.hasOwnProperty.call(UP, s)) return UP[s];
    for (var i = 0; i < POLA.length; i++) { var m = POLA[i][0].exec(s); if (m) return POLA[i][1](m); }
    return null;
  }
  function tanggal(s) {
    return s.replace(RE_HARI, function (h) { return HARI[h]; })
      .replace(RE_BULAN, function (_, b, y) { return BULAN[b] + y; })
      .replace(RE_TGL_BULAN, function (_, d, b) { return d + ' ' + BULAN[b]; })
      .replace(RE_BULAN_UP, function (_, b, y) { var k = b.charAt(0) + b.slice(1).toLowerCase(); return BULAN[k].toUpperCase() + y; })
      .replace(RE_BLN, function (_, d, b) { return d + ' ' + (BLN[b] || b); })
      .replace(RE_BLN2, function (_, b, sep, y) { return (BLN[b] || b) + sep + y; });
  }
  function tr(str) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(str), s = m[2];
    if (!s) return str;
    var o = inti(s);
    if (o == null && s.indexOf(' · ') > 0) {
      var ada = false, parts = s.split(' · ').map(function (p) { var x = inti(p); if (x != null) { ada = true; return x; } var t = tanggal(p); if (t !== p) ada = true; return t; });
      if (ada) o = parts.join(' · ');
    }
    if (o == null && HR[s]) o = HR[s];
    if (o == null && BULAN[s]) o = BULAN[s];
    if (o == null && BLN[s]) o = BLN[s];
    if (o == null && HARI[s]) o = HARI[s];
    if (o == null && /^· /.test(s)) { var x = inti(s.slice(2)); if (x != null) o = '· ' + x; }
    if (o == null) { var t = tanggal(s); if (t !== s) o = t; }
    return o == null ? str : m[1] + o + m[3];
  }
  window.kbTr = tr;
  function en() { try { return window.localStorage.getItem('kb-bahasa') === 'en'; } catch (e) { return false; } }
  var asli = new WeakMap(), hasil = new WeakMap();
  var ATR = ['aria-label', 'placeholder', 'title'];
  function teks(n) {
    var v = n.nodeValue;
    if (hasil.get(n) !== v) asli.set(n, v);
    var a = asli.get(n), b = en() ? tr(a) : a;
    hasil.set(n, b);
    if (b !== v) n.nodeValue = b;
  }
  function atribut(el) {
    var o = asli.get(el) || {}, h = hasil.get(el) || {};
    for (var i = 0; i < ATR.length; i++) {
      var k = ATR[i]; if (!el.hasAttribute(k)) continue;
      var v = el.getAttribute(k);
      if (h[k] !== v) o[k] = v;
      var b = en() ? tr(o[k]) : o[k];
      h[k] = b; if (b !== v) el.setAttribute(k, b);
    }
    asli.set(el, o); hasil.set(el, h);
  }
  function jalan(root) {
    if (!root) return;
    if (root.nodeType === 3) { teks(root); return; }
    if (root.nodeType !== 1) return;
    var tag = root.tagName; if (tag === 'SCRIPT' || tag === 'STYLE') return;
    atribut(root);
    if ((tag === 'INPUT' || tag === 'TEXTAREA')) return;
    for (var c = root.firstChild; c; c = c.nextSibling) jalan(c);
  }
  var sibuk = false;
  function semua() {
    if (sibuk) return; sibuk = true;
    try { jalan(document.body); document.documentElement.lang = en() ? 'en' : 'id'; } finally { sibuk = false; }
  }
  function mulai() {
    semua();
    new MutationObserver(function (ms) {
      if (sibuk) return; sibuk = true;
      try {
        ms.forEach(function (m) {
          if (m.type === 'characterData') teks(m.target);
          else if (m.type === 'attributes') atribut(m.target);
          else for (var i = 0; i < m.addedNodes.length; i++) jalan(m.addedNodes[i]);
        });
      } finally { sibuk = false; }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATR });
    window.addEventListener('storage', semua);
    window.addEventListener('kb-bahasa', semua);
  }
  if (document.body) mulai(); else document.addEventListener('DOMContentLoaded', mulai);
})();
