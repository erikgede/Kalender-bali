// Lembar penjelasan singkat rahinan untuk demo, dibuat oleh scripts/buat-penjelasan-demo.mjs
// dari src/penjelasan/isi.ts dan src/bahasa/en.ts (isi dan terjemahan sama dengan app).
(function () {
  var DATA = {"anggara-kasih":{"nama":"Anggara Kasih","jenis":"Rahinan","makna":"Jatuh setiap 35 hari, saat Anggara (Selasa) bertemu Kliwon. Dikenal sebagai hari baik untuk penyucian diri dan memohon keselamatan.","umum":"Umat menghaturkan canang dan bersembahyang di sanggah atau merajan, sesuai kebiasaan setempat."},"buda-cemeng":{"nama":"Buda Cemeng","jenis":"Rahinan","makna":"Jatuh setiap 35 hari, saat Buda (Rabu) bertemu Wage. Umumnya diisi dengan persembahyangan sederhana di rumah.","umum":"Umat menghaturkan canang di sanggah atau merajan, sesuai kebiasaan setempat."},"buda-cemeng-klawu":{"nama":"Buda Cemeng Klawu","jenis":"Rahinan","makna":"Buda Wage wuku Klawu, dikenal sebagai hari pemujaan Bhatari Rambut Sedana, manifestasi Tuhan sebagai pemberi kemakmuran.","umum":"Uang dan tempat menyimpannya diberi banten. Sebagian umat memilih tidak mengeluarkan uang pada hari ini."},"galungan":{"nama":"Galungan","jenis":"Hari raya","makna":"Hari raya kemenangan dharma (kebaikan) atas adharma. Jatuh setiap 210 hari pada Buda Kliwon wuku Dungulan. Para leluhur diyakini turun mengunjungi keluarganya.","umum":"Umat bersembahyang di sanggah atau merajan dan di pura. Penjor dipasang di depan rumah sehari sebelumnya, pada Penampahan Galungan."},"kajeng-kliwon":{"nama":"Kajeng Kliwon","jenis":"Rahinan","makna":"Jatuh setiap 15 hari, saat triwara Kajeng bertemu pancawara Kliwon. Diyakini sebagai hari ketika kekuatan niskala sedang kuat, sehingga umat memohon perlindungan.","umum":"Segehan dihaturkan di depan pintu masuk pekarangan dan canang di sanggah atau merajan."},"kuningan":{"nama":"Kuningan","jenis":"Hari raya","makna":"Hari raya sepuluh hari sesudah Galungan, pada Saniscara Kliwon wuku Kuningan. Diyakini sebagai saat para dewata dan leluhur kembali ke kahyangan sesudah memberi berkah.","umum":"Persembahyangan umumnya selesai sebelum tengah hari. Banten berisi nasi kuning, dihias tamiang dan endongan."},"nyepi":{"nama":"Nyepi","jenis":"Hari raya","makna":"Tahun Baru Saka, sehari sesudah Tilem Kasanga. Hari hening untuk mawas diri. Didahului Melasti dan Tawur Kasanga (Pengerupukan), lalu diikuti Ngembak Geni.","umum":"Umat menjalankan Catur Brata Penyepian: tidak menyalakan api, tidak bekerja, tidak bepergian, dan tidak bersenang-senang."},"pagerwesi":{"nama":"Pagerwesi","jenis":"Hari raya","makna":"Pagerwesi berarti pagar besi: hari untuk meneguhkan diri dengan ilmu pengetahuan dan keyakinan. Jatuh pada Buda Kliwon wuku Sinta, empat hari sesudah Saraswati.","umum":"Umat bersembahyang di sanggah atau merajan dan di pura, memuja Sang Hyang Pramesti Guru."},"purnama":{"nama":"Purnama","jenis":"Purnama & Tilem","makna":"Bulan penuh, datang sekitar 30 hari sekali. Hari suci untuk penyucian diri, dan banyak pura menggelar piodalan pada Purnama.","umum":"Umat bersembahyang di sanggah, merajan, atau pura dengan canang atau banten, sesuai kebiasaan setempat."},"saraswati":{"nama":"Saraswati","jenis":"Hari raya","makna":"Hari turunnya ilmu pengetahuan, memuja Dewi Saraswati. Jatuh pada Saniscara Umanis wuku Watugunung, hari terakhir siklus pawukon.","umum":"Buku, lontar, dan sarana belajar diberi banten, lalu umat bersembahyang di rumah, sekolah, dan pura. Keesokan harinya adalah Banyu Pinaruh."},"tilem":{"nama":"Tilem","jenis":"Purnama & Tilem","makna":"Bulan mati, datang sekitar 30 hari sekali. Hari suci untuk merenung dan memohon penyucian diri.","umum":"Umat bersembahyang di sanggah, merajan, atau pura dengan canang atau banten, sesuai kebiasaan setempat."},"tumpek":{"nama":"Tumpek","jenis":"Rahinan","makna":"Jatuh setiap 35 hari pada Saniscara Kliwon. Ada enam Tumpek dalam satu siklus pawukon, masing-masing untuk mensyukuri ciptaan Tuhan yang berbeda.","umum":"Banten dihaturkan sesuai jenis Tumpek-nya, di rumah atau di pura."},"tumpek-krulut":{"nama":"Tumpek Krulut","jenis":"Rahinan","makna":"Tumpek untuk gamelan dan kesenian, sekaligus mengingatkan pada rasa kasih dan keharmonisan.","umum":"Gamelan dan perlengkapan kesenian diberi banten."},"tumpek-landep":{"nama":"Tumpek Landep","jenis":"Rahinan","makna":"Tumpek untuk benda tajam dari logam seperti keris, kini juga kendaraan dan alat kerja. Maknanya: menajamkan pikiran.","umum":"Benda-benda logam dan alat kerja diberi banten, lalu umat bersembahyang."},"tumpek-uye":{"nama":"Tumpek Uye","jenis":"Rahinan","makna":"Disebut juga Tumpek Kandang. Hari untuk mensyukuri hewan, terutama ternak.","umum":"Hewan peliharaan dan ternak diberi banten sesuai jenisnya."},"tumpek-wariga":{"nama":"Tumpek Wariga","jenis":"Rahinan","makna":"Disebut juga Tumpek Bubuh atau Tumpek Pengatag. Hari untuk mensyukuri tumbuh-tumbuhan, 25 hari sebelum Galungan.","umum":"Pohon dan tanaman diberi banten, termasuk bubur (bubuh), dengan harapan berbuah lebat menjelang Galungan."},"tumpek-wayang":{"nama":"Tumpek Wayang","jenis":"Rahinan","makna":"Tumpek untuk wayang dan seni pertunjukan. Anak yang lahir pada wuku Wayang umumnya diupacarai sapuh leger.","umum":"Wayang dan perlengkapannya diberi banten."},"libur":{"nama":"Libur nasional","jenis":"Libur","makna":"Hari libur nasional atau cuti bersama yang ditetapkan pemerintah lewat SKB 3 Menteri.","bukanKamus":true}};
  var EN = {"Tutup":"Close","Tutup penjelasan":"Close explanation","Libur nasional":"National holiday","Cuti bersama":"Collective leave","HARI RAYA":"MAJOR HOLY DAY","PERSEMBAHYANGAN UMUM":"GENERAL PRACTICE","Lihat di kalender":"View in calendar","Berikutnya":"Next","Jatuh setiap 35 hari, saat Anggara (Selasa) bertemu Kliwon. Dikenal sebagai hari baik untuk penyucian diri dan memohon keselamatan.":"Falls every 35 days, when Anggara (Tuesday) meets Kliwon. Known as a good day for self-purification and praying for safety.","Umat menghaturkan canang dan bersembahyang di sanggah atau merajan, sesuai kebiasaan setempat.":"People offer canang and pray at the family shrine (sanggah or merajan), following local custom.","Jatuh setiap 35 hari, saat Buda (Rabu) bertemu Wage. Umumnya diisi dengan persembahyangan sederhana di rumah.":"Falls every 35 days, when Buda (Wednesday) meets Wage. Usually marked with a simple prayer at home.","Umat menghaturkan canang di sanggah atau merajan, sesuai kebiasaan setempat.":"People offer canang at the family shrine (sanggah or merajan), following local custom.","Buda Wage wuku Klawu, dikenal sebagai hari pemujaan Bhatari Rambut Sedana, manifestasi Tuhan sebagai pemberi kemakmuran.":"Buda Wage of wuku Klawu, known as the day to worship Bhatari Rambut Sedana, the manifestation of God as the giver of prosperity.","Uang dan tempat menyimpannya diberi banten. Sebagian umat memilih tidak mengeluarkan uang pada hari ini.":"Money and the places where it is kept receive offerings. Some people choose not to spend money on this day.","Hari raya kemenangan dharma (kebaikan) atas adharma. Jatuh setiap 210 hari pada Buda Kliwon wuku Dungulan. Para leluhur diyakini turun mengunjungi keluarganya.":"Celebrates the victory of dharma (good) over adharma. Falls every 210 days on Buda Kliwon of wuku Dungulan. The ancestors are believed to come down to visit their families.","Umat bersembahyang di sanggah atau merajan dan di pura. Penjor dipasang di depan rumah sehari sebelumnya, pada Penampahan Galungan.":"People pray at the family shrine and at temples. Penjor poles are put up in front of houses the day before, on Penampahan Galungan.","Jatuh setiap 15 hari, saat triwara Kajeng bertemu pancawara Kliwon. Diyakini sebagai hari ketika kekuatan niskala sedang kuat, sehingga umat memohon perlindungan.":"Falls every 15 days, when triwara Kajeng meets pancawara Kliwon. Believed to be a day when unseen (niskala) forces are strong, so people pray for protection.","Segehan dihaturkan di depan pintu masuk pekarangan dan canang di sanggah atau merajan.":"Segehan offerings are placed at the entrance of the house compound, and canang at the family shrine.","Hari raya sepuluh hari sesudah Galungan, pada Saniscara Kliwon wuku Kuningan. Diyakini sebagai saat para dewata dan leluhur kembali ke kahyangan sesudah memberi berkah.":"Holy day ten days after Galungan, on Saniscara Kliwon of wuku Kuningan. Believed to be when the gods and ancestors return to heaven after giving their blessings.","Persembahyangan umumnya selesai sebelum tengah hari. Banten berisi nasi kuning, dihias tamiang dan endongan.":"Prayers are usually finished before midday. Offerings contain yellow rice, decorated with tamiang and endongan.","Tahun Baru Saka, sehari sesudah Tilem Kasanga. Hari hening untuk mawas diri. Didahului Melasti dan Tawur Kasanga (Pengerupukan), lalu diikuti Ngembak Geni.":"The Saka New Year, the day after Tilem Kasanga. A day of silence for self-reflection. Preceded by Melasti and Tawur Kasanga (Pengerupukan), and followed by Ngembak Geni.","Umat menjalankan Catur Brata Penyepian: tidak menyalakan api, tidak bekerja, tidak bepergian, dan tidak bersenang-senang.":"People observe Catur Brata Penyepian: no fire or lights, no work, no travel, and no entertainment.","Pagerwesi berarti pagar besi: hari untuk meneguhkan diri dengan ilmu pengetahuan dan keyakinan. Jatuh pada Buda Kliwon wuku Sinta, empat hari sesudah Saraswati.":"Pagerwesi means \"iron fence\": a day to strengthen oneself with knowledge and faith. Falls on Buda Kliwon of wuku Sinta, four days after Saraswati.","Umat bersembahyang di sanggah atau merajan dan di pura, memuja Sang Hyang Pramesti Guru.":"People pray at the family shrine and at temples, worshipping Sang Hyang Pramesti Guru.","Bulan penuh, datang sekitar 30 hari sekali. Hari suci untuk penyucian diri, dan banyak pura menggelar piodalan pada Purnama.":"The full moon, about every 30 days. A holy day for self-purification, and many temples hold their piodalan on Purnama.","Umat bersembahyang di sanggah, merajan, atau pura dengan canang atau banten, sesuai kebiasaan setempat.":"People pray at the family shrine or at a temple with canang or other offerings, following local custom.","Hari turunnya ilmu pengetahuan, memuja Dewi Saraswati. Jatuh pada Saniscara Umanis wuku Watugunung, hari terakhir siklus pawukon.":"The day knowledge descends, honouring Dewi Saraswati. Falls on Saniscara Umanis of wuku Watugunung, the last day of the pawukon cycle.","Buku, lontar, dan sarana belajar diberi banten, lalu umat bersembahyang di rumah, sekolah, dan pura. Keesokan harinya adalah Banyu Pinaruh.":"Books, lontar manuscripts and study tools receive offerings, and people pray at home, at school and at temples. The next day is Banyu Pinaruh.","Bulan mati, datang sekitar 30 hari sekali. Hari suci untuk merenung dan memohon penyucian diri.":"The dark moon, about every 30 days. A holy day for reflection and praying for purification.","Jatuh setiap 35 hari pada Saniscara Kliwon. Ada enam Tumpek dalam satu siklus pawukon, masing-masing untuk mensyukuri ciptaan Tuhan yang berbeda.":"Falls every 35 days on Saniscara Kliwon. There are six Tumpek in one pawukon cycle, each giving thanks for a different part of creation.","Banten dihaturkan sesuai jenis Tumpek-nya, di rumah atau di pura.":"Offerings are made according to the kind of Tumpek, at home or at a temple.","Tumpek untuk gamelan dan kesenian, sekaligus mengingatkan pada rasa kasih dan keharmonisan.":"The Tumpek for gamelan and the arts, also a reminder of love and harmony.","Gamelan dan perlengkapan kesenian diberi banten.":"Gamelan and performance equipment receive offerings.","Tumpek untuk benda tajam dari logam seperti keris, kini juga kendaraan dan alat kerja. Maknanya: menajamkan pikiran.":"The Tumpek for sharp metal objects such as the keris, today also vehicles and work tools. Its meaning: sharpening the mind.","Benda-benda logam dan alat kerja diberi banten, lalu umat bersembahyang.":"Metal objects and work tools receive offerings, and people pray.","Disebut juga Tumpek Kandang. Hari untuk mensyukuri hewan, terutama ternak.":"Also called Tumpek Kandang. A day of thanks for animals, especially livestock.","Hewan peliharaan dan ternak diberi banten sesuai jenisnya.":"Pets and livestock receive offerings suited to each kind.","Disebut juga Tumpek Bubuh atau Tumpek Pengatag. Hari untuk mensyukuri tumbuh-tumbuhan, 25 hari sebelum Galungan.":"Also called Tumpek Bubuh or Tumpek Pengatag. A day of thanks for plants, 25 days before Galungan.","Pohon dan tanaman diberi banten, termasuk bubur (bubuh), dengan harapan berbuah lebat menjelang Galungan.":"Trees and plants receive offerings, including rice porridge (bubuh), in the hope of a rich harvest before Galungan.","Tumpek untuk wayang dan seni pertunjukan. Anak yang lahir pada wuku Wayang umumnya diupacarai sapuh leger.":"The Tumpek for wayang puppets and the performing arts. Children born in wuku Wayang usually receive the sapuh leger ceremony.","Wayang dan perlengkapannya diberi banten.":"Wayang puppets and their equipment receive offerings.","Hari libur nasional atau cuti bersama yang ditetapkan pemerintah lewat SKB 3 Menteri.":"A national holiday or collective leave day set by the government through the joint ministerial decree (SKB 3 Menteri)."};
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
