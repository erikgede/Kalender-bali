/**
 * Penjelasan singkat rahinan (lembar yang muncul saat kartu/daftar rahinan diketuk, dan Kamus rahinan).
 * Isi sengaja singkat, netral, dan umum, karena tata cara tiap desa bisa berbeda (desa, kala, patra).
 * Teks Indonesia adalah kunci terjemahan; padanan English ada di src/bahasa/en.ts.
 * Demo (docs/penjelasan.js) dibuat dari berkas ini oleh scripts/buat-penjelasan-demo.mjs.
 */
export interface Penjelasan {
  /** Nama yang tampil di Kamus rahinan. */
  nama: string;
  /** Label kecil di atas judul lembar. */
  jenis: 'Hari raya' | 'Rahinan' | 'Purnama & Tilem' | 'Libur';
  /** 2–3 kalimat makna. */
  makna: string;
  /** Persembahyangan atau banten secara umum. */
  umum?: string;
  /** Tidak tampil di Kamus rahinan (mis. libur nasional). */
  bukanKamus?: boolean;
}

export const PENJELASAN: Record<string, Penjelasan> = {
  'anggara-kasih': {
    nama: 'Anggara Kasih',
    jenis: 'Rahinan',
    makna:
      'Jatuh setiap 35 hari, saat Anggara (Selasa) bertemu Kliwon. Dikenal sebagai hari baik untuk penyucian diri dan memohon keselamatan.',
    umum: 'Umat menghaturkan canang dan bersembahyang di sanggah atau merajan, sesuai kebiasaan setempat.',
  },
  'buda-cemeng': {
    nama: 'Buda Cemeng',
    jenis: 'Rahinan',
    makna:
      'Jatuh setiap 35 hari, saat Buda (Rabu) bertemu Wage. Umumnya diisi dengan persembahyangan sederhana di rumah.',
    umum: 'Umat menghaturkan canang di sanggah atau merajan, sesuai kebiasaan setempat.',
  },
  'buda-cemeng-klawu': {
    nama: 'Buda Cemeng Klawu',
    jenis: 'Rahinan',
    makna:
      'Buda Wage wuku Klawu, dikenal sebagai hari pemujaan Bhatari Rambut Sedana, manifestasi Tuhan sebagai pemberi kemakmuran.',
    umum: 'Uang dan tempat menyimpannya diberi banten. Sebagian umat memilih tidak mengeluarkan uang pada hari ini.',
  },
  galungan: {
    nama: 'Galungan',
    jenis: 'Hari raya',
    makna:
      'Hari raya kemenangan dharma (kebaikan) atas adharma. Jatuh setiap 210 hari pada Buda Kliwon wuku Dungulan. Para leluhur diyakini turun mengunjungi keluarganya.',
    umum: 'Umat bersembahyang di sanggah atau merajan dan di pura. Penjor dipasang di depan rumah sehari sebelumnya, pada Penampahan Galungan.',
  },
  'kajeng-kliwon': {
    nama: 'Kajeng Kliwon',
    jenis: 'Rahinan',
    makna:
      'Jatuh setiap 15 hari, saat triwara Kajeng bertemu pancawara Kliwon. Diyakini sebagai hari ketika kekuatan niskala sedang kuat, sehingga umat memohon perlindungan. Disebut Enyitan bila jatuh sesudah Tilem (penanggal) dan Uwudan bila sesudah Purnama (pangelong).',
    umum: 'Segehan dihaturkan di depan pintu masuk pekarangan dan canang di sanggah atau merajan.',
  },
  kuningan: {
    nama: 'Kuningan',
    jenis: 'Hari raya',
    makna:
      'Hari raya sepuluh hari sesudah Galungan, pada Saniscara Kliwon wuku Kuningan. Diyakini sebagai saat para dewata dan leluhur kembali ke kahyangan sesudah memberi berkah.',
    umum: 'Persembahyangan umumnya selesai sebelum tengah hari. Banten berisi nasi kuning, dihias tamiang dan endongan.',
  },
  nyepi: {
    nama: 'Nyepi',
    jenis: 'Hari raya',
    makna:
      'Tahun Baru Saka, sehari sesudah Tilem Kasanga. Hari hening untuk mawas diri. Didahului Melasti dan Tawur Kasanga (Pengerupukan), lalu diikuti Ngembak Geni.',
    umum: 'Umat menjalankan Catur Brata Penyepian: tidak menyalakan api, tidak bekerja, tidak bepergian, dan tidak bersenang-senang.',
  },
  pagerwesi: {
    nama: 'Pagerwesi',
    jenis: 'Hari raya',
    makna:
      'Pagerwesi berarti pagar besi: hari untuk meneguhkan diri dengan ilmu pengetahuan dan keyakinan. Jatuh pada Buda Kliwon wuku Sinta, empat hari sesudah Saraswati.',
    umum: 'Umat bersembahyang di sanggah atau merajan dan di pura, memuja Sang Hyang Pramesti Guru.',
  },
  purnama: {
    nama: 'Purnama',
    jenis: 'Purnama & Tilem',
    makna:
      'Bulan penuh, datang sekitar 30 hari sekali. Hari suci untuk penyucian diri, dan banyak pura menggelar piodalan pada Purnama.',
    umum: 'Umat bersembahyang di sanggah, merajan, atau pura dengan canang atau banten, sesuai kebiasaan setempat.',
  },
  saraswati: {
    nama: 'Saraswati',
    jenis: 'Hari raya',
    makna:
      'Hari turunnya ilmu pengetahuan, memuja Dewi Saraswati. Jatuh pada Saniscara Umanis wuku Watugunung, hari terakhir siklus pawukon.',
    umum: 'Buku, lontar, dan sarana belajar diberi banten, lalu umat bersembahyang di rumah, sekolah, dan pura. Keesokan harinya adalah Banyu Pinaruh.',
  },
  tilem: {
    nama: 'Tilem',
    jenis: 'Purnama & Tilem',
    makna: 'Bulan mati, datang sekitar 30 hari sekali. Hari suci untuk merenung dan memohon penyucian diri.',
    umum: 'Umat bersembahyang di sanggah, merajan, atau pura dengan canang atau banten, sesuai kebiasaan setempat.',
  },
  tumpek: {
    nama: 'Tumpek',
    jenis: 'Rahinan',
    makna:
      'Jatuh setiap 35 hari pada Saniscara Kliwon. Ada enam Tumpek dalam satu siklus pawukon, masing-masing untuk mensyukuri ciptaan Tuhan yang berbeda.',
    umum: 'Banten dihaturkan sesuai jenis Tumpek-nya, di rumah atau di pura.',
  },
  'tumpek-krulut': {
    nama: 'Tumpek Krulut',
    jenis: 'Rahinan',
    makna: 'Tumpek untuk gamelan dan kesenian, sekaligus mengingatkan pada rasa kasih dan keharmonisan.',
    umum: 'Gamelan dan perlengkapan kesenian diberi banten.',
  },
  'tumpek-landep': {
    nama: 'Tumpek Landep',
    jenis: 'Rahinan',
    makna:
      'Tumpek untuk benda tajam dari logam seperti keris, kini juga kendaraan dan alat kerja. Maknanya: menajamkan pikiran.',
    umum: 'Benda-benda logam dan alat kerja diberi banten, lalu umat bersembahyang.',
  },
  'tumpek-uye': {
    nama: 'Tumpek Uye',
    jenis: 'Rahinan',
    makna: 'Disebut juga Tumpek Kandang. Hari untuk mensyukuri hewan, terutama ternak.',
    umum: 'Hewan peliharaan dan ternak diberi banten sesuai jenisnya.',
  },
  'tumpek-wariga': {
    nama: 'Tumpek Wariga',
    jenis: 'Rahinan',
    makna:
      'Di beberapa daerah disebut Tumpek Uduh, Tumpek Bubuh, Tumpek Pengarah, atau Tumpek Pengatag. Hari untuk mensyukuri tumbuh-tumbuhan, 25 hari sebelum Galungan.',
    umum: 'Pohon dan tanaman diberi banten, termasuk bubur (bubuh), dengan harapan berbuah lebat menjelang Galungan.',
  },
  'tumpek-wayang': {
    nama: 'Tumpek Wayang',
    jenis: 'Rahinan',
    makna:
      'Tumpek untuk wayang dan seni pertunjukan. Anak yang lahir pada wuku Wayang umumnya diupacarai sapuh leger.',
    umum: 'Wayang dan perlengkapannya diberi banten.',
  },
  'siwaratri': {
    nama: 'Siwaratri',
    jenis: 'Hari raya',
    makna:
      'Malam suci untuk memuja Sang Hyang Siwa dan merenungkan perbuatan diri. Jatuh pada Purwaning Tilem Kapitu, sehari sebelum Tilem sasih Kapitu.',
    umum: 'Umat bersembahyang lalu menjalankan brata Siwaratri sesuai kemampuan: jagra (tidak tidur semalam), upawasa (puasa), dan monabrata (berdiam diri).',
  },
  'pengerupukan': {
    nama: 'Pengerupukan',
    jenis: 'Rahinan',
    makna:
      'Sehari sebelum Nyepi, bertepatan dengan Tilem Kasanga. Pagi hingga siang diadakan Tawur Kasanga untuk menyeimbangkan alam; sore harinya bhuta kala diusir dengan obor, bunyi-bunyian, dan arak-arakan ogoh-ogoh.',
    umum: 'Segehan dan banten tawur dihaturkan di pekarangan dan perempatan, lalu rumah diasapi dan diobori, sesuai kebiasaan setempat.',
  },
  'ngembak-geni': {
    nama: 'Ngembak Geni',
    jenis: 'Rahinan',
    makna:
      'Sehari sesudah Nyepi, saat brata penyepian berakhir dan api boleh dinyalakan kembali. Hari untuk saling memaafkan dan bersilaturahmi dengan keluarga dan tetangga.',
    umum: 'Umat bersembahyang di rumah, lalu saling berkunjung untuk mempererat persaudaraan.',
  },
  'penyekeban': {
    nama: 'Penyekeban',
    jenis: 'Rahinan',
    makna:
      'Tiga hari sebelum Galungan, pada Redite Pahing wuku Dungulan. Penyekeban berarti memeram: buah untuk banten mulai diperam, dan umat diingatkan untuk mengekang diri.',
    umum: 'Keluarga mulai menyiapkan bahan banten Galungan, sesuai kebiasaan setempat.',
  },
  'penyajaan': {
    nama: 'Penyajaan',
    jenis: 'Rahinan',
    makna:
      'Dua hari sebelum Galungan, pada Soma Pon wuku Dungulan. Hari untuk meneguhkan tekad menyambut Galungan.',
    umum: 'Keluarga umumnya membuat jaja (kue) untuk banten Galungan.',
  },
  'penampahan-galungan': {
    nama: 'Penampahan Galungan',
    jenis: 'Rahinan',
    makna:
      'Sehari sebelum Galungan, pada Anggara Wage wuku Dungulan. Penampahan berarti menyembelih, dimaknai sebagai mengalahkan sifat buruk dalam diri.',
    umum: 'Hewan disembelih untuk hidangan dan banten, lalu penjor dipasang di depan rumah.',
  },
  'umanis-galungan': {
    nama: 'Umanis Galungan',
    jenis: 'Rahinan',
    makna:
      'Sehari sesudah Galungan, pada Wraspati Umanis wuku Dungulan. Hari untuk bersilaturahmi dengan keluarga dan sanak saudara.',
    umum: 'Umat menghaturkan canang di rumah, lalu saling berkunjung.',
  },
  'umanis-kuningan': {
    nama: 'Umanis Kuningan',
    jenis: 'Rahinan',
    makna:
      'Sehari sesudah Kuningan, pada Redite Umanis wuku Langkir. Seperti Umanis Galungan, diisi dengan bersilaturahmi.',
    umum: 'Umat menghaturkan canang di rumah, lalu saling berkunjung.',
  },
  'pegatwakan': {
    nama: 'Pegatwakan',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Buda Kliwon wuku Pahang, 35 hari sesudah Galungan, sebagai penutup rangkaian hari raya Galungan.',
    umum: 'Penjor Galungan umumnya dicabut, lalu hiasannya dibakar dan abunya ditanam atau dihanyutkan, sesuai kebiasaan setempat.',
  },
  'pujawali-bhatari-sri': {
    nama: 'Pujawali Bhatari Sri',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Sukra Umanis wuku Warigadean. Hari pemujaan Bhatari Sri, manifestasi Tuhan sebagai pemberi kesuburan dan kemakmuran.',
    umum: 'Banten dihaturkan di lumbung atau tempat menyimpan beras, dan di sanggah atau merajan, sesuai kebiasaan setempat.',
  },
  'banyu-pinaruh': {
    nama: 'Banyu Pinaruh',
    jenis: 'Rahinan',
    makna:
      'Sehari sesudah Saraswati, pada Redite Paing wuku Sinta, hari pertama siklus pawukon. Banyu pinaruh berarti air pengetahuan: hari untuk menyucikan diri dengan ilmu.',
    umum: 'Umat mandi atau melukat di laut, sungai, atau mata air pada pagi hari, lalu bersembahyang.',
  },
  'soma-ribek': {
    nama: 'Soma Ribek',
    jenis: 'Rahinan',
    makna:
      'Dua hari sesudah Saraswati, pada Soma Pon wuku Sinta. Hari untuk mensyukuri pangan, terutama beras, sebagai anugerah Dewi Sri.',
    umum: 'Banten dihaturkan di lumbung atau tempat menyimpan beras. Sebagian umat tidak menumbuk padi atau menjual beras pada hari ini.',
  },
  'sabuh-mas': {
    nama: 'Sabuh Mas',
    jenis: 'Rahinan',
    makna:
      'Tiga hari sesudah Saraswati, pada Anggara Wage wuku Sinta. Hari untuk memuja Sang Hyang Mahadewa, memohon berkah atas harta benda dan perhiasan.',
    umum: 'Perhiasan dan benda berharga diberi banten, sesuai kebiasaan setempat.',
  },
  'paid-paidan': {
    nama: 'Paid-paidan',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Anggara wuku Watugunung, empat hari sebelum Saraswati. Bagian dari rangkaian hari akhir wuku Watugunung yang diyakini kurang baik untuk memulai pekerjaan penting.',
    umum: 'Umat menghaturkan canang dan mawas diri, sesuai kebiasaan setempat.',
  },
  'urip': {
    nama: 'Urip',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Buda wuku Watugunung, tiga hari sebelum Saraswati. Hari untuk mensyukuri kehidupan (urip) yang dianugerahkan Tuhan.',
    umum: 'Umat menghaturkan canang di sanggah atau merajan, sesuai kebiasaan setempat.',
  },
  'pategtegan': {
    nama: 'Pategtegan',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Wraspati wuku Watugunung, dua hari sebelum Saraswati. Hari untuk meneguhkan (negtegang) pikiran menjelang turunnya ilmu pengetahuan.',
    umum: 'Umat menghaturkan canang di sanggah atau merajan, sesuai kebiasaan setempat.',
  },
  'pangredanaan': {
    nama: 'Pangredanaan',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Sukra wuku Watugunung, sehari sebelum Saraswati. Hari untuk menenangkan dan menyucikan pikiran menyambut Saraswati.',
    umum: 'Umat menghaturkan canang di sanggah atau merajan, sesuai kebiasaan setempat.',
  },
  'sugihan-jawa': {
    nama: 'Sugihan Jawa',
    jenis: 'Rahinan',
    makna:
      'Disebut juga Parerebon. Jatuh pada Wraspati Wage wuku Sungsang, enam hari sebelum Galungan. Hari untuk menyucikan bhuana agung (alam dan lingkungan) menjelang Galungan.',
    umum: 'Sanggah, merajan, dan pura dibersihkan, lalu dihaturkan banten pererebon.',
  },
  'sugihan-bali': {
    nama: 'Sugihan Bali',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Sukra Kliwon wuku Sungsang, lima hari sebelum Galungan. Hari untuk menyucikan bhuana alit, yaitu diri sendiri, menjelang Galungan.',
    umum: 'Umat melukat atau mandi suci, lalu bersembahyang memohon penyucian diri.',
  },
  'pemaridan-guru': {
    nama: 'Pemaridan Guru',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Saniscara Pon wuku Dungulan, tiga hari sesudah Galungan. Diyakini sebagai saat para dewata kembali ke kahyangan dan meninggalkan berkah.',
    umum: 'Umat menghaturkan banten dan menikmati lungsuran (sisa persembahan) sebagai anugerah.',
  },
  'penampahan-kuningan': {
    nama: 'Penampahan Kuningan',
    jenis: 'Rahinan',
    makna:
      'Sehari sebelum Kuningan, pada Sukra Wage wuku Kuningan. Hari untuk menyiapkan diri dan banten menyambut Kuningan.',
    umum: 'Keluarga menyiapkan banten Kuningan, termasuk nasi kuning, tamiang, dan endongan.',
  },
  'pujawali-bhatara-guru': {
    nama: 'Pujawali Bhatara Guru',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Redite Umanis wuku Ukir. Hari pemujaan Bhatara Guru (Siwa sebagai guru semesta) di sanggah kemulan.',
    umum: 'Banten dihaturkan di sanggah kemulan atau merajan, sesuai kebiasaan setempat.',
  },
  'pujawali-bhatara-brahma': {
    nama: 'Pujawali Bhatara Brahma',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Soma Paing wuku Warigadean. Hari pemujaan Bhatara Brahma, manifestasi Tuhan sebagai pencipta.',
    umum: 'Banten dihaturkan di merajan atau sanggah kemulan, sesuai kebiasaan setempat.',
  },
  'kajeng-kliwon-pamelastali': {
    nama: 'Kajeng Kliwon Pamelastali',
    jenis: 'Rahinan',
    makna:
      'Kajeng Kliwon pada Redite wuku Watugunung, datang setiap 210 hari dan disebut juga Watugunung Runtuh. Mengawali minggu terakhir pawukon, enam hari sebelum Saraswati.',
    umum: 'Segehan dihaturkan di depan pintu masuk pekarangan dan canang di sanggah atau merajan, seperti Kajeng Kliwon lainnya.',
  },
  'buda-kliwon': {
    nama: 'Buda Kliwon',
    jenis: 'Rahinan',
    makna:
      'Jatuh setiap 35 hari, saat Buda (Rabu) bertemu Kliwon. Dikenal sebagai hari baik untuk penyucian diri dan memohon keselamatan. Tiga di antaranya punya nama sendiri: Pagerwesi, Galungan, dan Pegatwakan.',
    umum: 'Umat menghaturkan canang dan bersembahyang di sanggah atau merajan, sesuai kebiasaan setempat.',
  },
  'ulihan': {
    nama: 'Ulihan',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Redite Wage wuku Kuningan, empat hari sesudah Galungan. Ulihan berarti kembali: para dewata dan leluhur diyakini kembali ke kahyangan.',
    umum: 'Umat menghaturkan canang di sanggah atau merajan, sesuai kebiasaan setempat.',
  },
  'pemacekan-agung': {
    nama: 'Pemacekan Agung',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Soma Kliwon wuku Kuningan, lima hari sesudah Galungan. Hari untuk meneguhkan tekad dan keyakinan sesudah kemenangan dharma.',
    umum: 'Umat menghaturkan canang dan segehan di rumah, sesuai kebiasaan setempat.',
  },
  'hari-bhatari-sri': {
    nama: 'Hari Bhatari Sri',
    jenis: 'Rahinan',
    makna:
      'Jatuh setiap 35 hari, saat Sukra (Jumat) bertemu Umanis. Hari untuk mensyukuri padi dan pangan sebagai anugerah Bhatari Sri. Yang jatuh pada wuku Warigadean disebut Pujawali Bhatari Sri.',
    umum: 'Canang atau banten dihaturkan di lumbung atau tempat menyimpan beras, sesuai kebiasaan setempat.',
  },
  'pemujaan-bhatara-brahma': {
    nama: 'Pemujaan Bhatara Brahma',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Anggara Paing wuku Medangkungan. Hari memuja Tuhan dalam manifestasi-Nya sebagai Bhatara Brahma. Sebagian kalender mencantumkan hari ini, sebagian lagi Soma Paing wuku Warigadean.',
    umum: 'Umat bersembahyang di merajan atau merajan kawitan, sesuai kebiasaan setempat.',
  },
  'soma-umanis-tolu': {
    nama: 'Soma Umanis Tolu',
    jenis: 'Rahinan',
    makna:
      'Jatuh pada Soma Umanis wuku Tolu, setiap 210 hari. Hari pemujaan Bhatara-Bhatari yang berstana di merajan keluarga.',
    umum: 'Umat menghaturkan canang atau banten di sanggah atau merajan, sesuai kebiasaan setempat.',
  },
  'melasti': {
    nama: 'Melasti',
    jenis: 'Rahinan',
    makna:
      'Upacara penyucian menjelang Nyepi, disebut juga Melis. Di sini dicantumkan tiga hari sebelum Nyepi, tetapi harinya bisa berbeda menurut desa adat.',
    umum: 'Pratima dan sarana suci pura diarak ke laut, danau, atau mata air untuk disucikan. Ikuti jadwal desa adat masing-masing.',
  },
  'nangluk-merana': {
    nama: 'Nangluk Merana',
    jenis: 'Rahinan',
    makna:
      'Upacara memohon agar terhindar dari hama, penyakit, dan bencana, serta menjaga keseimbangan alam. Umumnya digelar sekitar Tilem Kanem, saat pergantian musim.',
    umum: 'Banten dihaturkan di pantai, sawah, atau perempatan desa. Waktu dan tata caranya mengikuti desa adat masing-masing.',
  },
  libur: {
    nama: 'Libur nasional',
    jenis: 'Libur',
    makna: 'Hari libur nasional atau cuti bersama yang ditetapkan pemerintah lewat SKB 3 Menteri.',
    bukanKamus: true,
  },  'libur-tahun-baru': {
    nama: 'Tahun Baru Masehi',
    jenis: 'Libur',
    makna:
      "Hari pertama tahun dalam kalender Masehi yang dipakai sehari-hari. Libur nasional setiap 1 Januari.",
    bukanKamus: true,
  },
  'libur-imlek': {
    nama: 'Tahun Baru Imlek',
    jenis: 'Libur',
    makna:
      "Tahun Baru dalam penanggalan Tionghoa (Kongzili), dirayakan umat Khonghucu dan masyarakat Tionghoa. Tanggalnya mengikuti peredaran bulan, sehingga berpindah setiap tahun.",
    bukanKamus: true,
  },
  'libur-isra-mikraj': {
    nama: 'Isra Mikraj',
    jenis: 'Libur',
    makna:
      "Memperingati perjalanan malam Nabi Muhammad saw. dari Masjidilharam ke Masjidilaqsa, lalu naik ke Sidratulmuntaha, saat umat Islam menerima perintah salat lima waktu. Jatuh pada 27 Rajab kalender Hijriah.",
    bukanKamus: true,
  },
  'libur-idulfitri': {
    nama: 'Idulfitri',
    jenis: 'Libur',
    makna:
      "Hari raya umat Islam sesudah sebulan berpuasa di bulan Ramadan, pada 1 Syawal kalender Hijriah. Tanggal pastinya ditetapkan pemerintah lewat sidang isbat, sehingga bisa bergeser sehari.",
    bukanKamus: true,
  },
  'libur-iduladha': {
    nama: 'Iduladha',
    jenis: 'Libur',
    makna:
      "Hari raya kurban umat Islam pada 10 Zulhijah, bersamaan dengan puncak ibadah haji. Umat yang mampu menyembelih hewan kurban dan membagikan dagingnya.",
    bukanKamus: true,
  },
  'libur-muharam': {
    nama: 'Tahun Baru Islam',
    jenis: 'Libur',
    makna:
      "Tahun Baru Hijriah, 1 Muharam, yang dihitung sejak hijrah Nabi Muhammad saw. dari Mekah ke Madinah.",
    bukanKamus: true,
  },
  'libur-maulid': {
    nama: 'Maulid Nabi Muhammad saw.',
    jenis: 'Libur',
    makna:
      "Memperingati kelahiran Nabi Muhammad saw., pada 12 Rabiulawal kalender Hijriah.",
    bukanKamus: true,
  },
  'libur-wafat-yesus': {
    nama: 'Wafat Yesus Kristus',
    jenis: 'Libur',
    makna:
      "Jumat Agung, memperingati wafatnya Yesus Kristus di kayu salib. Jatuh pada hari Jumat sebelum Paskah.",
    bukanKamus: true,
  },
  'libur-paskah': {
    nama: 'Paskah',
    jenis: 'Libur',
    makna:
      "Memperingati kebangkitan Yesus Kristus, hari raya terpenting umat Kristiani. Jatuh pada hari Minggu, tanggalnya berpindah setiap tahun mengikuti peredaran bulan.",
    bukanKamus: true,
  },
  'libur-kenaikan': {
    nama: 'Kenaikan Yesus Kristus',
    jenis: 'Libur',
    makna:
      "Memperingati naiknya Yesus Kristus ke surga, 40 hari sesudah Paskah, selalu pada hari Kamis.",
    bukanKamus: true,
  },
  'libur-natal': {
    nama: 'Natal',
    jenis: 'Libur',
    makna:
      "Memperingati kelahiran Yesus Kristus. Libur nasional setiap 25 Desember.",
    bukanKamus: true,
  },
  'libur-waisak': {
    nama: 'Waisak',
    jenis: 'Libur',
    makna:
      "Hari suci umat Buddha yang memperingati kelahiran Pangeran Siddharta, pencapaian Penerangan Sempurna, dan wafatnya Buddha Gautama. Jatuh pada purnama bulan Waisak.",
    bukanKamus: true,
  },
  'libur-buruh': {
    nama: 'Hari Buruh Internasional',
    jenis: 'Libur',
    makna:
      "Hari untuk menghargai perjuangan dan hak para pekerja. Libur nasional setiap 1 Mei.",
    bukanKamus: true,
  },
  'libur-pancasila': {
    nama: 'Hari Lahir Pancasila',
    jenis: 'Libur',
    makna:
      "Memperingati pidato Bung Karno pada 1 Juni 1945 di sidang BPUPKI, yang pertama kali memperkenalkan Pancasila sebagai dasar negara.",
    bukanKamus: true,
  },
  'libur-proklamasi': {
    nama: 'Hari Kemerdekaan RI',
    jenis: 'Libur',
    makna:
      "Memperingati pembacaan Proklamasi Kemerdekaan Indonesia oleh Soekarno dan Mohammad Hatta pada 17 Agustus 1945.",
    bukanKamus: true,
  },
};

/** Keterangan di lembar libur: libur nasional dan cuti bersama. */
export const KET_LIBUR =
  "Libur nasional ditetapkan pemerintah setiap tahun lewat SKB 3 Menteri. Kantor pemerintah, sekolah, dan bank umumnya tutup.";
export const KET_CUTI =
  "Cuti bersama ditetapkan pemerintah di sekitar hari libur nasional supaya libur lebih panjang. Kantor pemerintah ikut libur; bagi karyawan swasta mengikuti kebijakan tempat kerja dan bisa mengurangi jatah cuti tahunan.";

/** Kunci penjelasan untuk nama libur nasional/cuti bersama dari data SKB (src/mesin/data/libur.ts). */
export function kunciLibur(nama: string): string {
  const n = nama.toLowerCase();
  const pola: [RegExp, string][] = [
    [/nyepi/, 'nyepi'],
    [/imlek/, 'libur-imlek'],
    [/tahun baru islam|muharam/, 'libur-muharam'],
    [/tahun baru .*masehi/, 'libur-tahun-baru'],
    [/isra/, 'libur-isra-mikraj'],
    [/idulfitri/, 'libur-idulfitri'],
    [/iduladha/, 'libur-iduladha'],
    [/maulid/, 'libur-maulid'],
    [/wafat yesus|jumat agung/, 'libur-wafat-yesus'],
    [/kebangkitan|paskah/, 'libur-paskah'],
    [/kenaikan yesus/, 'libur-kenaikan'],
    [/kelahiran yesus|natal/, 'libur-natal'],
    [/waisak/, 'libur-waisak'],
    [/buruh/, 'libur-buruh'],
    [/pancasila/, 'libur-pancasila'],
    [/proklamasi|kemerdekaan/, 'libur-proklamasi'],
  ];
  return pola.find(([r]) => r.test(n))?.[1] ?? 'libur';
}

/** Kunci penjelasan untuk nama rahinan/libur seperti yang dihasilkan mesin. */
export function kunciPenjelasan(nama: string, libur?: boolean): string {
  const n = nama.toLowerCase();
  if (n.includes('nyepi')) return 'nyepi';
  if (libur) return kunciLibur(nama);
  if (n.startsWith('purnama')) return 'purnama';
  if (n.startsWith('tilem')) return 'tilem';
  if (n.startsWith('buda kliwon')) return 'buda-kliwon';
  if (n.startsWith('kajeng kliwon')) return n.endsWith('pamelastali') ? 'kajeng-kliwon-pamelastali' : 'kajeng-kliwon';
  if (n.startsWith('buda cemeng')) return n.endsWith('klawu') ? 'buda-cemeng-klawu' : 'buda-cemeng';
  if (n.startsWith('anggara kasih')) return 'anggara-kasih';
  if (n.startsWith('tumpek')) {
    const k = 'tumpek-' + n.split(' ')[1];
    return k in PENJELASAN ? k : 'tumpek';
  }
  const k = n.replace(/\s+/g, '-');
  return k in PENJELASAN ? k : 'libur';
}

/** Entri Kamus rahinan, urut A–Z. */
export function daftarKamus(): { kunci: string; p: Penjelasan }[] {
  return Object.entries(PENJELASAN)
    .filter(([, p]) => !p.bukanKamus)
    .map(([kunci, p]) => ({ kunci, p }))
    .sort((a, b) => a.p.nama.localeCompare(b.p.nama));
}

/** Apakah nama rahinan dari mesin termasuk entri kamus `kunci` (untuk mencari tanggal berikutnya). */
export function cocokKamus(kunci: string, nama: string): boolean {
  const n = nama.toLowerCase();
  if (kunci === 'tumpek') return n.startsWith('tumpek');
  if (kunci === 'buda-cemeng') return n.startsWith('buda cemeng');
  if (kunci === 'kajeng-kliwon') return n.startsWith('kajeng kliwon');
  if (kunci === 'anggara-kasih') return n.startsWith('anggara kasih');
  return kunciPenjelasan(nama) === kunci;
}
