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
      'Jatuh setiap 15 hari, saat triwara Kajeng bertemu pancawara Kliwon. Diyakini sebagai hari ketika kekuatan niskala sedang kuat, sehingga umat memohon perlindungan.',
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
      'Disebut juga Tumpek Bubuh atau Tumpek Pengatag. Hari untuk mensyukuri tumbuh-tumbuhan, 25 hari sebelum Galungan.',
    umum: 'Pohon dan tanaman diberi banten, termasuk bubur (bubuh), dengan harapan berbuah lebat menjelang Galungan.',
  },
  'tumpek-wayang': {
    nama: 'Tumpek Wayang',
    jenis: 'Rahinan',
    makna:
      'Tumpek untuk wayang dan seni pertunjukan. Anak yang lahir pada wuku Wayang umumnya diupacarai sapuh leger.',
    umum: 'Wayang dan perlengkapannya diberi banten.',
  },
  libur: {
    nama: 'Libur nasional',
    jenis: 'Libur',
    makna: 'Hari libur nasional atau cuti bersama yang ditetapkan pemerintah lewat SKB 3 Menteri.',
    bukanKamus: true,
  },
};

/** Kunci penjelasan untuk nama rahinan/libur seperti yang dihasilkan mesin. */
export function kunciPenjelasan(nama: string, libur?: boolean): string {
  const n = nama.toLowerCase();
  if (n.includes('nyepi')) return 'nyepi';
  if (libur) return 'libur';
  if (n.startsWith('purnama')) return 'purnama';
  if (n.startsWith('tilem')) return 'tilem';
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
  if (kunci === 'anggara-kasih') return n.startsWith('anggara kasih');
  return kunciPenjelasan(nama) === kunci;
}
