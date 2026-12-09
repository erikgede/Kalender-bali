// Pas-kan layar demo 390x844 ke layar HP/desktop mana pun (khusus versi GitHub Pages).
// Mendatar (layar lebih lebar dari 1,15 x tingginya: HP dimiringkan atau jendela web lebar), beranda dan
// mode bulan memakai tata letak dua kolom seperti app: ring/grid di kiri setinggi layar (proporsi tegak),
// bilah atas, kartu rahinan, panel dan dock di kanan. Aturan sama dengan src/tata-letak.ts.
(function () {
  var W = 390, H = 852;
  var de = document.documentElement;
  var m = document.querySelector('meta[name=viewport]');
  if (!m) { m = document.createElement('meta'); m.name = 'viewport'; document.head.appendChild(m); }
  var halLebar = /(Main|Bulan)\.dc\.html$/.test(location.pathname) || /\/$/.test(location.pathname);
  function atur(isi) { if (m.content !== isi) m.content = isi; }
  function fit() {
    var iw = window.innerWidth, ih = window.innerHeight;
    var lanskap = halLebar && iw > ih * 1.15;
    de.classList.toggle('kb-lanskap', lanskap);
    if (lanskap) {
      atur('width=device-width, initial-scale=1');
      iw = window.innerWidth; ih = window.innerHeight;
      // Ring 390x430 (+ label wuku 10 ring) dan grid bulan 390x494 diperbesar/diperkecil agar setinggi layar.
      var z = Math.min((ih - 16) / 466, (iw * 0.58 - 16) / 390);
      var kiri = Math.round(390 * z + 16);
      var zb = Math.min((ih - 16) / 500, (kiri - 8) / 390);
      de.style.setProperty('--kb-z', z.toFixed(3));
      de.style.setProperty('--kb-zb', zb.toFixed(3));
      de.style.setProperty('--kb-kiri', kiri + 'px');
      return;
    }
    var sw = window.screen.width;
    if (sw > 700) { atur('width=device-width, initial-scale=1'); return; } // desktop/tablet: ukuran asli, di tengah
    var w = Math.max(W, Math.ceil(H * iw / ih));
    atur('width=' + w + ', user-scalable=no');
  }
  fit();
  window.addEventListener('orientationchange', function () { m.content = 'width=device-width'; setTimeout(fit, 300); });
  var jeda;
  window.addEventListener('resize', function () { clearTimeout(jeda); jeda = setTimeout(fit, 120); });
  var L = '.kb-lanskap ';
  var st = document.createElement('style');
  st.textContent = 'html,body{background:#000}body{max-width:' + W + 'px;margin:0 auto!important}' +
    '.kb-kiri{display:contents}' +
    L + 'body{max-width:none;overflow:hidden}' +
    L + '.kb-hal{width:100vw!important;height:100vh!important;height:100dvh!important;padding-left:var(--kb-kiri)!important}' +
    L + '.kb-kiri{display:flex;position:absolute;left:0;top:0;bottom:0;width:var(--kb-kiri);flex-direction:column;align-items:center;justify-content:center}' +
    L + '[data-kb-beranda] .kb-kiri>*{zoom:var(--kb-z)}' +
    L + '[data-kb-beranda] .kb-kiri{padding-bottom:calc(30px * var(--kb-z));box-sizing:border-box}' +
    L + '[data-kb-bulan] .kb-kiri>*{zoom:var(--kb-zb);width:390px;box-sizing:border-box}' +
    L + '[data-kb-bulan] .kb-kiri>:nth-child(2){margin:0!important;width:374px}' +
    // Kolom kanan: kartu rahinan di tengah, dock di bawah.
    L + '.kb-notif{margin:auto auto 0!important;width:calc(100% - 32px);max-width:528px}' +
    L + '.kb-petunjuk{margin:14px auto 0!important}' +
    L + '[data-kb-beranda]::after{content:"";margin-top:auto}' +
    L + '[data-kb-beranda]{padding-bottom:76px!important}' +
    L + '.kb-dock{height:56px!important;max-width:640px;margin-left:auto!important;margin-right:auto!important}' +
    L + '.kb-dock>*{flex-direction:row!important;justify-content:center;gap:8px!important}' +
    L + '[data-kb-beranda] .kb-dock{left:calc(var(--kb-kiri) + 10px)!important;bottom:8px!important}' +
    L + '[data-kb-bulan] .kb-dock{margin-bottom:8px!important;width:calc(100% - 20px)}' +
    L + '[data-kb-bulan] .kb-tanggal{border-top:none!important;padding-top:4px!important}' +
    // Daftar rahinan, Cari, Pengaturan, panel +: terbuka di kolom kanan; ring/grid di kiri tetap terlihat.
    L + '.kb-redup{background:linear-gradient(90deg,transparent var(--kb-kiri),rgba(0,0,0,0.5) var(--kb-kiri))!important}' +
    L + '.kb-daftar{left:calc(var(--kb-kiri) + 12px)!important;bottom:72px!important;max-width:560px;margin:0 auto}' +
    L + '.kb-daftar>:last-child{max-height:calc(100dvh - 140px)!important}' +
    L + '.kb-panel{left:calc(var(--kb-kiri) + 8px)!important;top:8px!important;bottom:72px!important;height:auto!important;max-width:560px;margin:0 auto}' +
    L + '.kb-lembar{left:var(--kb-kiri)!important;max-height:100dvh;overflow-y:auto}';
  document.head.appendChild(st);
})();
