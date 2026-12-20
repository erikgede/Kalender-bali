import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, JudulBagian, Kelompok } from '@/komponen/ui';

const ISI: [string, [string, string][]][] = [
  ['Dock (bawah)', [
    ['Simbol kalender: Kembali ke hari ini', 'Paling kiri, berisi tanggal hari ini; samar saat melihat hari ini, bulatan kuning saat tanggal atau bulan lain'],
    ['Kaca pembesar = Cari', 'Cari rahinan, wewaran, otonan dan piodalan'],
    ['Sakelar Ring | Kalender', 'Kenop kiri = mode ring, kanan = mode bulan; ikon mode lain tampil samar'],
    ['Garis geser = Pengaturan', 'Pengingat, tampilan, bahasa dan data'],
    ['Bola samar', 'Peraga gerakan yang tampil beberapa kali pertama; ketuk di mana saja untuk menghentikannya'],
  ]],
  ['Ganti hari', [
    ['Geser jari ke kiri', 'Hari berikutnya, sama dengan ›'],
    ['Geser jari ke kanan', 'Hari sebelumnya, sama dengan ‹'],
    ['Ketuk ‹ atau ›', 'Di kiri dan kanan tanggal'],
    ['Simbol kalender di dock', 'Menyala kuning saat melihat hari atau bulan lain; ketuk untuk kembali ke hari ini'],
  ]],
  ['Mode ring', [
    ['Ketuk ring', 'Detail hari ala kalender cetak; geser kiri/kanan = hari lain; ✕ atau ketuk di mana saja = kembali'],
    ['Mode tersimpan', 'Mode terakhir tetap dipakai saat kembali ke kalender'],
    ['HP dimiringkan', 'Ring di kiri; kartu rahinan, menu dan dock di kanan'],
  ]],
  ['Mode bulan', [
    ['Sakelar Ring | Kalender di dock', 'Ketuk atau geser kenop: kiri = mode ring, kanan = mode bulan'],
    ['Gulir naik atau turun', 'Bulan berikutnya atau sebelumnya, menyambung; berhenti pas di awal bulan'],
    ['Ketuk nama bulan atau tahun', 'Pilih dari 12 bulan atau dari roller tahun'],
    ['Ketuk tanggal', 'Pop-out ala kalender cetak; geser kiri/kanan = hari lain; ✕ atau ketuk di luar = tutup'],
    ['Hitung mundur', 'Dua hari raya besar terdekat; ketuk untuk membuka tanggalnya'],
  ]],
  ['Kartu rahinan', [
    ['Geser kartu ke atas atau ketuk', 'Buka daftar rahinan dan libur berikutnya'],
    ['Ketuk kartu di daftar', 'Penjelasan singkat; saat ditutup kembali ke daftar'],
    ['Geser garis ke bawah', 'Tutup daftar atau penjelasan; bisa juga ketuk area redup, atau ✕ di penjelasan'],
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
