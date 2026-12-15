import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, JudulBagian, Kelompok } from '@/komponen/ui';

const ISI: [string, [string, string][]][] = [
  ['Ganti hari', [
    ['Geser jari ke kiri', 'Hari berikutnya, sama dengan ›'],
    ['Geser jari ke kanan', 'Hari sebelumnya, sama dengan ‹'],
    ['Ketuk ‹ atau ›', 'Di kiri dan kanan ring'],
    ['Kembali ke hari ini', 'Tombol kuning atau tab Kalender'],
  ]],
  ['Mode ring', [
    ['Ketuk ring', 'Ganti 3 ring dan 10 ring'],
    ['Mode tersimpan', 'Mode terakhir tetap dipakai saat kembali ke kalender'],
    ['HP dimiringkan', 'Ring di kiri; kartu rahinan, menu dan dock di kanan'],
  ]],
  ['Mode bulan', [
    ['Tab Kalender', 'Ganti mode ring dan bulan; ikonnya ikut mode'],
    ['Ketuk tab Kalender di ring', 'Kalender sebulan, kolom = wuku'],
    ['Geser atau ‹ ›', 'Bulan sebelumnya atau berikutnya'],
    ['Ketuk tanggal', 'Lihat wewaran dan rahinan; "Lihat ring" membukanya di beranda'],
  ]],
  ['Lainnya', [
    ['Kartu rahinan', 'Ketuk untuk melihat semua rahinan hari itu'],
    ['Tombol +', 'Tambah pengingat, otonan, atau piodalan'],
    ['Cari dan Pengaturan', 'Terbuka sebagai panel di atas dock; ketuk lagi untuk menutup'],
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
