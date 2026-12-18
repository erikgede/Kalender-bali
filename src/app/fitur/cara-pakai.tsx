import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, JudulBagian, Kelompok } from '@/komponen/ui';

const ISI: [string, [string, string][]][] = [
  ['Ganti hari', [
    ['Geser jari ke kiri', 'Hari berikutnya, sama dengan ›'],
    ['Geser jari ke kanan', 'Hari sebelumnya, sama dengan ‹'],
    ['Ketuk ‹ atau ›', 'Di kiri dan kanan tanggal'],
    ['Hari ini', 'Tombol kuning di bawah ring atau di judul mode bulan: kembali ke hari ini'],
  ]],
  ['Mode ring', [
    ['Ketuk ring', 'Detail hari ala kalender cetak; geser kiri/kanan = hari lain; ✕ atau ketuk di mana saja = kembali'],
    ['Mode tersimpan', 'Mode terakhir tetap dipakai saat kembali ke kalender'],
    ['HP dimiringkan', 'Ring di kiri; kartu rahinan, menu dan dock di kanan'],
  ]],
  ['Mode bulan', [
    ['Tab Kalender', 'Ganti mode ring dan bulan; ikonnya ikut mode'],
    ['Gulir naik atau turun', 'Bulan berikutnya atau sebelumnya, menyambung; berhenti pas di awal bulan'],
    ['Ketuk nama bulan atau tahun', 'Pilih dari 12 bulan atau dari roller tahun'],
    ['Ketuk tanggal', 'Pop-out ala kalender cetak; geser kiri/kanan = hari lain; ✕ atau ketuk di luar = tutup'],
    ['Hitung mundur', 'Dua hari raya besar terdekat; ketuk untuk membuka tanggalnya'],
    ['Tombol Hari ini', 'Muncul di samping judul saat melihat bulan lain atau tanggal lain'],
  ]],
  ['Kartu rahinan', [
    ['Geser kartu ke atas atau ketuk', 'Buka daftar rahinan dan libur berikutnya'],
    ['Ketuk kartu di daftar', 'Penjelasan singkat; saat ditutup kembali ke daftar'],
    ['Geser garis ke bawah atau ✕', 'Tutup daftar atau penjelasan'],
  ]],
  ['Lainnya', [
    ['Tombol +', 'Panel turun dari tombol +: pengingat, Tri Sandya, otonan, piodalan; geser ke atas atau ✕ untuk menutup'],
    ['Cari dan Pengaturan', 'Panel di atas tab dengan segitiga ke tab asalnya; tutup dengan geser ke bawah, ✕, ketuk area redup, atau ketuk tab lagi'],
    ['Logo Bli Bali', 'Buka Tentang aplikasi'],
    ['Tombol Kembali', 'Selalu kembali ke layar sebelumnya'],
  ]],
];

export default function CaraPakai() {
  return (
    <LayarFitur judul="Cara pakai" sub="Gerakan dan tombol di aplikasi">
      {ISI.map(([judul, baris]) => (
        <Kelompok key={judul} style={{ marginTop: 0 }}>
          <JudulBagian>{judul}</JudulBagian>
          {baris.map(([j, s], i) => (
            <Baris key={j} judul={j} sub={s} akhir={i === baris.length - 1} />
          ))}
        </Kelompok>
      ))}
    </LayarFitur>
  );
}
