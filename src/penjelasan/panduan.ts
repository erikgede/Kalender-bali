/**
 * Isi "Panduan dan kamus" (menu ☰ > Panduan): 10 wewaran, wuku, ingkel, sasih & penanggal, glosarium.
 * Isi sengaja netral dan umum (akan dicek pakar wariga), karena kebiasaan tiap desa bisa berbeda.
 * Teks Indonesia (`pengantar`, `judul`, `isi`, judul bagian) adalah kunci terjemahan; padanan English di src/bahasa/en.ts.
 * `nama` dan `detail` berisi istilah Bali: tidak diterjemahkan, hanya ikut pilihan ejaan (Kliwon/Keliwon).
 */
import { BHATARA, INGKEL, WUKU } from '../mesin/pawukon';

export interface BarisPanduan {
  /** Istilah Bali (tidak diterjemahkan). */
  nama: string;
  /** Daftar nama/nilai Bali, tampil kuning (tidak diterjemahkan). */
  detail?: string;
  /** Nama rahinan terkait, tampil putih (tidak diterjemahkan). */
  rahinan?: string;
  /** Penjelasan (diterjemahkan). */
  isi?: string;
}

export interface BagianPanduan {
  judul: string;
  baris: BarisPanduan[];
}

export interface TopikPanduan {
  kunci: string;
  judul: string;
  sub: string;
  pengantar: string[];
  bagian: BagianPanduan[];
}

/** Rahinan pawukon yang jatuh di wuku tertentu (indeks wuku 0 = Sinta). */
const RAHINAN_WUKU: Record<number, string> = {
  0: 'Banyu Pinaruh · Soma Ribek · Sabuh Mas · Pagerwesi',
  1: 'Tumpek Landep',
  6: 'Tumpek Wariga (Uduh, Bubuh, Pengarah)',
  9: 'Sugihan Jawa · Sugihan Bali',
  10: 'Penyekeban · Penampahan Galungan · Galungan',
  11: 'Kuningan',
  16: 'Tumpek Krulut',
  21: 'Tumpek Kandang',
  26: 'Tumpek Wayang',
  27: 'Buda Cemeng Klawu',
  29: 'Saraswati',
};

const WUKU_PER_INGKEL = INGKEL.map((_, k) => WUKU.filter((_, i) => i % 6 === k).join(' · '));

export const TOPIK_PANDUAN: TopikPanduan[] = [
  {
    kunci: 'wewaran',
    judul: '10 Wewaran',
    sub: 'Siklus 1 sampai 10 hari dan isinya',
    pengantar: [
      'Wewaran adalah siklus nama hari dalam kalender Bali. Ada sepuluh, dari Ekawara (siklus 1 hari) sampai Dasawara (siklus 10 hari). Semuanya berjalan bersamaan, jadi setiap hari punya sepuluh nama wara sekaligus.',
      'Pertemuan beberapa wara menentukan rahinan, otonan, dan baik-buruknya hari. Contohnya Kajeng Kliwon (Triwara Kajeng bertemu Pancawara Kliwon) dan Tumpek (Saptawara Saniscara bertemu Pancawara Kliwon).',
    ],
    bagian: [
      {
        judul: 'Sepuluh wara',
        baris: [
          {
            nama: '1. Ekawara',
            detail: 'Luang',
            isi: 'Hanya satu nama. Hari disebut Luang bila urip hari ganjil; bila genap, ekawara kosong.',
          },
          {
            nama: '2. Dwiwara',
            detail: 'Menga · Pepet',
            isi: 'Menga (terbuka) bila urip hari genap, Pepet (tertutup) bila urip hari ganjil.',
          },
          {
            nama: '3. Triwara',
            detail: 'Pasah · Beteng · Kajeng',
            isi: 'Siklus 3 hari, dulu dipakai sebagai hari pasar. Kajeng menjadi bagian dari Kajeng Kliwon yang datang setiap 15 hari.',
          },
          {
            nama: '4. Caturwara',
            detail: 'Sri · Laba · Jaya · Mandala',
            isi: 'Siklus 4 hari. Supaya pas dengan 210 hari, Jaya berlangsung tiga hari berturut-turut di wuku Dungulan (Jaya Tiga).',
          },
          {
            nama: '5. Pancawara',
            detail: 'Umanis · Paing · Pon · Wage · Kliwon',
            isi: 'Siklus 5 hari, sepadan dengan pasaran Jawa (Legi, Pahing, Pon, Wage, Kliwon). Bersama Saptawara, Pancawara membentuk otonan dan urip hari.',
          },
          {
            nama: '6. Sadwara',
            detail: 'Tungleh · Aryang · Urukung · Paniron · Was · Maulu',
            isi: 'Siklus 6 hari, disebut juga paringkelan. Dipakai dalam perhitungan dewasa ayu (hari baik).',
          },
          {
            nama: '7. Saptawara',
            detail: 'Redite · Soma · Anggara · Buda · Wraspati · Sukra · Saniscara',
            isi: 'Siklus 7 hari, sama dengan hari dalam seminggu: Redite = Minggu, Soma = Senin, Anggara = Selasa, Buda = Rabu, Wraspati = Kamis, Sukra = Jumat, Saniscara = Sabtu.',
          },
          {
            nama: '8. Astawara',
            detail: 'Sri · Indra · Guru · Yama · Ludra · Brahma · Kala · Uma',
            isi: 'Siklus 8 hari. Supaya pas dengan 210 hari, Kala berlangsung tiga hari berturut-turut di wuku Dungulan (Kala Tiga).',
          },
          {
            nama: '9. Sangawara',
            detail: 'Dangu · Jangur · Gigis · Nohan · Ogan · Erangan · Urungan · Tulus · Dadi',
            isi: 'Siklus 9 hari. Supaya pas dengan 210 hari, empat hari pertama wuku Sinta semuanya Dangu (Dangu Pat).',
          },
          {
            nama: '10. Dasawara',
            detail: 'Pandita · Pati · Suka · Duka · Sri · Manuh · Manusa · Raja · Dewa · Raksasa',
            isi: 'Siklus 10 hari, ditentukan dari urip hari.',
          },
        ],
      },
      {
        judul: 'Urip (neptu)',
        baris: [
          {
            nama: 'Saptawara',
            detail: 'Redite 5 · Soma 4 · Anggara 3 · Buda 7 · Wraspati 8 · Sukra 6 · Saniscara 9',
          },
          { nama: 'Pancawara', detail: 'Umanis 5 · Paing 9 · Pon 7 · Wage 4 · Kliwon 8' },
          {
            nama: 'Urip hari',
            isi: 'Urip Saptawara ditambah urip Pancawara. Contoh: Anggara (3) Kliwon (8) = 11.',
          },
        ],
      },
    ],
  },
  {
    kunci: 'wuku',
    judul: 'Wuku',
    sub: '30 wuku, siklus pawukon 210 hari',
    pengantar: [
      'Wuku adalah "minggu" dalam kalender pawukon. Satu wuku berisi 7 hari, dari Redite (Minggu) sampai Saniscara (Sabtu), dan ada 30 wuku. Jadi satu putaran pawukon = 30 × 7 = 210 hari.',
      'Wuku berganti setiap Redite. Otonan, piodalan, Galungan, Kuningan, Tumpek, dan banyak rahinan lain berulang mengikuti putaran 210 hari ini. Menurut cerita rakyat, nama-nama wuku berasal dari kisah Prabu Watugunung.',
      'Setiap wuku punya bhatara (dewa pelindung) dan ingkel sendiri.',
    ],
    bagian: [
      {
        judul: 'Tiga puluh wuku',
        baris: WUKU.map((nama, i) => ({
          nama: `${i + 1}. ${nama}`,
          detail: `Bhatara ${BHATARA[i]} · Ingkel ${INGKEL[i % 6]}`,
          rahinan: RAHINAN_WUKU[i],
        })),
      },
    ],
  },
  {
    kunci: 'ingkel',
    judul: 'Ingkel',
    sub: '6 ingkel, berganti setiap wuku',
    pengantar: [
      'Ingkel adalah pantangan yang berganti setiap wuku dan berulang setiap 6 wuku. Selama satu wuku, ingkel menandai golongan makhluk atau benda yang sebaiknya tidak dijadikan sasaran kegiatan, misalnya saat memilih dewasa ayu.',
      'Contoh: saat Ingkel Taru, kurang baik menebang pohon; saat Ingkel Mina, kurang baik menangkap ikan. Ingkel tampil di kolom wuku pada mode bulan.',
    ],
    bagian: [
      {
        judul: 'Enam ingkel',
        baris: [
          { nama: 'Wong', isi: 'Manusia.', detail: WUKU_PER_INGKEL[0] },
          { nama: 'Sato', isi: 'Hewan berkaki empat.', detail: WUKU_PER_INGKEL[1] },
          { nama: 'Mina', isi: 'Ikan dan hewan air.', detail: WUKU_PER_INGKEL[2] },
          { nama: 'Manuk', isi: 'Burung dan unggas.', detail: WUKU_PER_INGKEL[3] },
          { nama: 'Taru', isi: 'Pohon dan kayu.', detail: WUKU_PER_INGKEL[4] },
          { nama: 'Buku', isi: 'Tumbuhan beruas, seperti bambu dan tebu.', detail: WUKU_PER_INGKEL[5] },
        ],
      },
    ],
  },
  {
    kunci: 'sasih',
    judul: 'Sasih dan Penanggal',
    sub: 'Bulan Bali, purnama, dan tilem',
    pengantar: [
      'Sasih adalah bulan dalam kalender Saka Bali, mengikuti peredaran bulan. Satu sasih sekitar 29 sampai 30 hari, dimulai sehari sesudah Tilem dan berakhir pada Tilem berikutnya.',
      'Paruh pertama disebut penanggal (bulan makin terang) dan paruh kedua pangelong (bulan makin gelap). Tahun Saka berganti sehari sesudah Tilem Kasanga, yaitu Hari Suci Nyepi.',
    ],
    bagian: [
      {
        judul: 'Istilah sasih',
        baris: [
          { nama: 'Penanggal', isi: 'Hari ke-1 sampai 15 sesudah Tilem, saat bulan makin terang. Penanggal 15 adalah Purnama.' },
          { nama: 'Pangelong', isi: 'Hari ke-1 sampai 15 sesudah Purnama, saat bulan makin gelap. Pangelong 15 adalah Tilem.' },
          { nama: 'Purnama', isi: 'Bulan penuh, akhir paruh penanggal. Hari suci untuk persembahyangan.' },
          { nama: 'Tilem', isi: 'Bulan mati (gelap), akhir sasih. Hari suci untuk penyucian diri.' },
          {
            nama: 'Ngunaratri',
            isi: 'Satu sasih sedikit kurang dari 30 hari, jadi sesekali satu hari memuat dua penanggal sekaligus. Aplikasi menulis keduanya, misalnya Penanggal 6/7, seperti kalender cetak.',
          },
          {
            nama: 'Nampih',
            isi: 'Sasih sisipan. Dua belas sasih sekitar 11 hari lebih pendek dari setahun Masehi, jadi kira-kira tiap 3 tahun disisipkan satu sasih nampih (misalnya Nampih Desta) agar sasih tetap sejalan dengan musim.',
          },
          {
            nama: 'Tahun Saka',
            isi: 'Dimulai pada Nyepi, sehari sesudah Tilem Kasanga. Sesudah Nyepi, tahun Saka = tahun Masehi dikurangi 78.',
          },
        ],
      },
      {
        judul: 'Dua belas sasih (perkiraan bulan Masehi)',
        baris: [
          { nama: '1. Kasa', isi: 'Juni sampai Juli' },
          { nama: '2. Karo', isi: 'Juli sampai Agustus' },
          { nama: '3. Katiga', isi: 'Agustus sampai September' },
          { nama: '4. Kapat', isi: 'September sampai Oktober' },
          { nama: '5. Kalima', isi: 'Oktober sampai November' },
          { nama: '6. Kanem', isi: 'November sampai Desember' },
          { nama: '7. Kapitu', isi: 'Desember sampai Januari' },
          { nama: '8. Kawolu', isi: 'Januari sampai Februari' },
          { nama: '9. Kasanga', isi: 'Februari sampai Maret; Tilem Kasanga jatuh pada hari Pangerupukan' },
          { nama: '10. Kadasa', isi: 'Maret sampai April; dimulai Nyepi' },
          { nama: '11. Desta', isi: 'April sampai Mei' },
          { nama: '12. Sada', isi: 'Mei sampai Juni' },
        ],
      },
    ],
  },
  {
    kunci: 'glosarium',
    judul: 'Glosarium istilah dasar',
    sub: 'Urip, otonan, dewasa ayu, dan lainnya',
    pengantar: ['Istilah yang sering muncul di kalender Bali, urut A sampai Z. Arti nama rahinan ada di Kamus rahinan.'],
    bagian: [
      {
        judul: 'A sampai Z',
        baris: [
          { nama: 'Ala ayu', isi: 'Baik dan buruknya hari untuk suatu kegiatan.' },
          { nama: 'Banten', isi: 'Persembahan atau sesajen dalam upacara.' },
          { nama: 'Bhatara wuku', isi: 'Dewa pelindung tiap wuku.' },
          { nama: 'Canang', isi: 'Banten kecil sehari-hari dari janur, bunga, dan porosan.' },
          { nama: 'Dewasa ayu', isi: 'Hari baik yang dipilih untuk upacara atau kegiatan penting, seperti menikah atau pindah rumah.' },
          { nama: 'Ingkel', isi: 'Pantangan yang berganti setiap wuku, berulang setiap 6 wuku.' },
          { nama: 'Kajeng Kliwon', isi: 'Pertemuan Triwara Kajeng dan Pancawara Kliwon, setiap 15 hari.' },
          { nama: 'Merajan / Sanggah', isi: 'Tempat suci keluarga di lingkungan rumah.' },
          { nama: 'Nampih', isi: 'Sasih sisipan agar kalender tetap sejalan dengan musim.' },
          { nama: 'Ngunaratri', isi: 'Hari yang memuat dua penanggal atau pangelong sekaligus.' },
          { nama: 'Otonan', isi: 'Peringatan hari lahir menurut pawukon, setiap 210 hari, saat Saptawara, Pancawara, dan wuku sama dengan hari lahir.' },
          { nama: 'Pangelong', isi: 'Hari ke-1 sampai 15 sesudah Purnama, saat bulan makin gelap.' },
          { nama: 'Pawukon', isi: 'Sistem kalender 210 hari yang terdiri atas 30 wuku.' },
          { nama: 'Penanggal', isi: 'Hari ke-1 sampai 15 sesudah Tilem, saat bulan makin terang.' },
          { nama: 'Piodalan / Odalan', isi: 'Hari jadi sebuah pura, dirayakan setiap 210 hari (pawukon) atau setiap tahun pada sasih tertentu.' },
          { nama: 'Purnama', isi: 'Bulan penuh.' },
          { nama: 'Rahinan', isi: 'Hari suci untuk persembahyangan, disebut juga rerahinan.' },
          { nama: 'Sasih', isi: 'Bulan dalam kalender Saka Bali, mengikuti peredaran bulan.' },
          { nama: 'Tahun Saka', isi: 'Tahun kalender Bali, dimulai pada Nyepi.' },
          { nama: 'Tilem', isi: 'Bulan mati (gelap).' },
          { nama: 'Tumpek', isi: 'Pertemuan Saniscara (Sabtu) dan Kliwon, setiap 35 hari. Ada enam Tumpek dalam satu pawukon.' },
          { nama: 'Urip', isi: 'Nilai angka tiap wara, disebut juga neptu. Urip hari = urip Saptawara + urip Pancawara.' },
          { nama: 'Wewaran', isi: 'Sepuluh siklus nama hari, dari Ekawara sampai Dasawara.' },
          { nama: 'Wuku', isi: 'Minggu dalam pawukon, 7 hari. Ada 30 wuku.' },
        ],
      },
    ],
  },
];

export function topikPanduan(kunci: string | undefined): TopikPanduan | undefined {
  return TOPIK_PANDUAN.find((t) => t.kunci === kunci);
}

/** Semua teks yang diterjemahkan (untuk tes padanan English). */
export function teksTerjemahPanduan(): string[] {
  const out: string[] = [];
  for (const t of TOPIK_PANDUAN) {
    out.push(t.judul, t.sub, ...t.pengantar);
    for (const b of t.bagian) {
      out.push(b.judul);
      for (const r of b.baris) if (r.isi) out.push(r.isi);
    }
  }
  return out;
}
