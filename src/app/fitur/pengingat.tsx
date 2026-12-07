import { useMemo } from 'react';
import { BarisTanggal } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, Catatan, JudulBagian, Kelompok, Saklar, Segmen } from '@/komponen/ui';
import { dariNomorHari, hitungHari, nomorHari, tanggalBerikutnya, type Rahinan } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { SEMUA_PENGINGAT, useEja, usePengaturan, type JenisPengingat } from '@/state/pengaturan';

function cocok(r: Rahinan, on: JenisPengingat[]) {
  const n = r.nama;
  return (
    (on.includes('Kajeng Kliwon') && n === 'Kajeng Kliwon') ||
    (on.includes('Purnama') && n.startsWith('Purnama')) ||
    (on.includes('Tilem') && n.startsWith('Tilem')) ||
    (on.includes('Tumpek') && n.startsWith('Tumpek')) ||
    (on.includes('Buda Cemeng') && n.startsWith('Buda Cemeng')) ||
    (on.includes('Anggara Kasih') && n.startsWith('Anggara Kasih')) ||
    (on.includes('Hari raya besar') && r.jenis === 'hari-raya')
  );
}

export default function Pengingat() {
  const p = usePengaturan();
  const { hariIni } = useKalender();
  const { daftar } = useMilik();
  const eja = useEja();

  const berikut = useMemo(() => {
    const n0 = nomorHari(hariIni);
    const hasil: { n: number; nama: string }[] = [];
    for (let n = n0; n < n0 + 90 && hasil.length < 6; n++) {
      const h = hitungHari(dariNomorHari(n));
      let nama = h.rahinan.filter((r) => cocok(r, p.pengingat)).map((r) => r.nama);
      if (p.pengingat.includes('Otonan dan odalan saya'))
        for (const x of daftar)
          if (nomorHari(tanggalBerikutnya(hariIni, x.indeks, 1)[0]) === n) nama = [...nama, `${x.jenis === 'otonan' ? 'Otonan' : 'Piodalan'} ${x.nama}`];
      if (nama.length) hasil.push({ n, nama: nama.join(' · ') });
    }
    return hasil;
  }, [hariIni, p.pengingat, daftar]);

  const ket =
    p.waktuPengingat === 'Hari H 06.00'
      ? 'Diingatkan hari itu 06.00'
      : p.waktuPengingat === 'Keduanya'
        ? 'Diingatkan H-1 18.00 dan hari itu 06.00'
        : 'Diingatkan sehari sebelumnya 18.00';

  return (
    <LayarFitur judul="Pengingat rahinan" sub="Pilih rahinan yang ingin diingatkan">
      <Catatan>
        Pilihan ini sudah disimpan. Notifikasi di HP akan aktif setelah aplikasi dipasang dari Play Store/App Store (versi uji ini belum bisa mengirim notifikasi).
      </Catatan>
      <JudulBagian>Ingatkan saya untuk</JudulBagian>
      <Kelompok>
        {SEMUA_PENGINGAT.map((j, i) => (
          <Baris
            key={j}
            judul={eja(j)}
            akhir={i === SEMUA_PENGINGAT.length - 1}
            kanan={
              <Saklar
                label={j}
                nyala={p.pengingat.includes(j)}
                ubah={(b) => p.ubah({ pengingat: b ? [...p.pengingat, j] : p.pengingat.filter((x) => x !== j) })}
              />
            }
          />
        ))}
      </Kelompok>
      <JudulBagian>Waktu</JudulBagian>
      <Segmen pilihan={['H-1 18.00', 'Hari H 06.00', 'Keduanya'] as const} nilai={p.waktuPengingat} ubah={(waktuPengingat) => p.ubah({ waktuPengingat })} />
      <JudulBagian>Pengingat berikutnya</JudulBagian>
      <Kelompok>
        {berikut.map((x, i) => (
          <BarisTanggal key={x.n} tanggal={dariNomorHari(x.n)} judul={eja(x.nama)} sub={ket} akhir={i === berikut.length - 1} />
        ))}
      </Kelompok>
    </LayarFitur>
  );
}
