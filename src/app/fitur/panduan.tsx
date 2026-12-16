import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, Catatan, JudulBagian, Kelompok } from '@/komponen/ui';
import { useEja } from '@/state/pengaturan';

const BACA = [
  ['3 ring', 'Dalam merah = Triwara, tengah putih = Pancawara, luar kuning = Saptawara'],
  ['10 ring', 'Ring 1 paling dalam = Ekawara, ring 10 paling luar = Dasawara; nomor label sama dengan urutan ring'],
  ['Titik kuning di bawah tanggal', 'Satu titik per rahinan, paling banyak 3; lebih dari 3 ditandai +'],
  ['Titik merah di bawah tanggal', 'Libur nasional atau cuti bersama'],
  ['Lingkaran putih di atas tanggal', 'Purnama (bulan penuh)'],
  ['Lingkaran merah di atas tanggal', 'Tilem (bulan mati)'],
  ['Wuku di bawah ring', 'Wuku yang berjalan (30 wuku x 7 hari = 210 hari)'],
];
const WARA = [
  ['Ekawara', 'Luwang'],
  ['Dwiwara', 'Menga · Pepet'],
  ['Triwara', 'Pasah · Beteng · Kajeng'],
  ['Caturwara', 'Sri · Laba · Jaya · Mandala'],
  ['Pancawara', 'Umanis 5 · Paing 9 · Pon 7 · Wage 4 · Kliwon 8 (urip)'],
  ['Sadwara', 'Tungleh · Aryang · Urukung · Paniron · Was · Maulu'],
  ['Saptawara', 'Redite 5 · Soma 4 · Anggara 3 · Buda 7 · Wraspati 8 · Sukra 6 · Saniscara 9 (urip)'],
  ['Astawara', 'Sri · Indra · Guru · Yama · Ludra · Brahma · Kala · Uma'],
  ['Sangawara', 'Dangu · Jangur · Gigis · Nohan · Ogan · Erangan · Urungan · Tulus · Dadi'],
  ['Dasawara', 'Pandita · Pati · Suka · Duka · Sri · Manuh · Manusa · Raja · Dewa · Raksasa'],
];

export default function Panduan() {
  const eja = useEja();
  return (
    <LayarFitur judul="Panduan wewaran" sub="Arti wara, wuku, dan cara membaca ring">
      <Catatan>
        Urip hari = urip saptawara + urip pancawara. Ekawara Luwang dan Dwiwara Pepet jatuh pada urip ganjil.
      </Catatan>
      <JudulBagian>Membaca beranda</JudulBagian>
      <Kelompok>
        {BACA.map(([j, s], i) => (
          <Baris key={j} judul={j} sub={s} akhir={i === BACA.length - 1} />
        ))}
      </Kelompok>
      <JudulBagian>Wewaran (eka sampai dasa wara, siklus 1 sampai 10 hari)</JudulBagian>
      <Kelompok>
        {WARA.map(([j, s], i) => (
          <Baris key={j} judul={`${i + 1}. ${j}`} sub={eja(s)} akhir={i === WARA.length - 1} />
        ))}
      </Kelompok>
    </LayarFitur>
  );
}
