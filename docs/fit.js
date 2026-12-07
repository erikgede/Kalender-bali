// Pas-kan layar demo 390x844 ke layar HP/desktop mana pun (khusus versi GitHub Pages).
(function () {
  var W = 390, H = 852;
  var m = document.querySelector('meta[name=viewport]');
  if (!m) { m = document.createElement('meta'); m.name = 'viewport'; document.head.appendChild(m); }
  function fit() {
    var sw = window.screen.width;
    if (sw > 700) { m.content = 'width=device-width, initial-scale=1'; return; } // desktop/tablet: ukuran asli, di tengah
    var w = Math.max(W, Math.ceil(H * window.innerWidth / window.innerHeight));
    m.content = 'width=' + w + ', user-scalable=no';
  }
  fit();
  window.addEventListener('orientationchange', function () { m.content = 'width=device-width'; setTimeout(fit, 300); });
  var st = document.createElement('style');
  st.textContent = 'html,body{background:#000}body{max-width:' + W + 'px;margin:0 auto!important}';
  document.head.appendChild(st);
})();
