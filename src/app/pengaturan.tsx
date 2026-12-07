import { Segera } from '@/komponen/Segera';

export default function Pengaturan() {
  return (
    <Segera
      judul="Pengaturan"
      isi={['Tema gelap / terang', 'Ukuran huruf (A, A+, A++)', 'Tampilan awal 3 atau 10 ring', 'Animasi', 'Petunjuk gestur']}
    />
  );
}
