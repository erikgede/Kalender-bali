import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Tanggal } from '@/mesin';
import { JudulBagian, Kelompok } from './ui';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export function kelompokkanPerBulan<T>(daftar: T[], tgl: (x: T) => Tanggal) {
  const grup: { judul: string; isi: T[] }[] = [];
  for (const x of daftar) {
    const t = tgl(x);
    const judul = `${BULAN[t.bulan - 1]} ${t.tahun}`;
    const akhir = grup[grup.length - 1];
    if (akhir && akhir.judul === judul) akhir.isi.push(x);
    else grup.push({ judul, isi: [x] });
  }
  return grup;
}

/** Daftar yang dikelompokkan per bulan, tiap bulan dalam satu kartu. */
export function KelompokBulan<T>({ grup, render }: { grup: { judul: string; isi: T[] }[]; render: (x: T, akhir: boolean) => ReactNode }) {
  return (
    <View>
      {grup.map((g) => (
        <View key={g.judul}>
          <JudulBagian>{g.judul}</JudulBagian>
          <Kelompok>{g.isi.map((x, i) => render(x, i === g.isi.length - 1))}</Kelompok>
        </View>
      ))}
    </View>
  );
}
