import { useMemo } from 'react';
import { View } from 'react-native';
import { namaBulanPendek, namaHariPendek, tr } from '@/bahasa';
import { BarisTanggal } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, Catatan, JudulBagian, Kelompok, Saklar, Segmen } from '@/komponen/ui';
import { pengingatTersedia } from '@/pengingat/jadwal';
import { SakelarKategori } from '@/pengingat/Kategori';
import { rencanaPengingat } from '@/pengingat/rencana';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { PENGINGAT_RAHINAN, useEja, usePengaturan } from '@/state/pengaturan';

/** 'Rab 16 Des, 18.00' */
function kapanBunyi(d: Date) {
  return `${namaHariPendek(d.getDay())} ${d.getDate()} ${namaBulanPendek(d.getMonth())}, ${String(d.getHours()).padStart(2, '0')}.00`;
}

export default function Pengingat() {
  const p = usePengaturan();
  const { hariIni, bukaFitur } = useKalender();
  const { daftar } = useMilik();
  const eja = useEja();

  // Pratinjau memakai perencana yang sama dengan penjadwal notifikasi, jadi yang tampil = yang akan muncul.
  const berikut = useMemo(
    () => rencanaPengingat(new Date(), p, daftar, eja, 6),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hariIni, p.notifikasi, p.notifOtonan, p.notifLibur, p.pengingat, p.waktuPengingat, p.bahasa, daftar, eja],
  );

  return (
    <LayarFitur judul="Pengingat" sub="Rahinan, otonan, dan libur nasional">
      {!pengingatTersedia && (
        <Catatan>Notifikasi hanya berjalan di aplikasi Android dan iPhone. Di versi web ini pilihan hanya disimpan.</Catatan>
      )}
      <JudulBagian>Kategori</JudulBagian>
      <Kelompok>
        <SakelarKategori akhir />
      </Kelompok>
      {pengingatTersedia && (
        <Kelompok style={{ marginTop: 10 }}>
          <Baris judul="Agar pengingat tidak telat" sub="Izin notifikasi dan baterai HP" chevron akhir onPress={() => bukaFitur('/fitur/tepat-waktu', null)} />
        </Kelompok>
      )}

      <JudulBagian>Rahinan yang diingatkan</JudulBagian>
      <View style={{ opacity: p.notifikasi ? 1 : 0.4 }} pointerEvents={p.notifikasi ? 'auto' : 'none'}>
        <Kelompok>
          {PENGINGAT_RAHINAN.map((j, i) => (
            <Baris
              key={j}
              judul={eja(j)}
              akhir={i === PENGINGAT_RAHINAN.length - 1}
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
      </View>

      <JudulBagian>Waktu</JudulBagian>
      <Segmen pilihan={['H-1 18.00', 'Hari H 06.00', 'Keduanya'] as const} nilai={p.waktuPengingat} ubah={(waktuPengingat) => p.ubah({ waktuPengingat })} />

      <JudulBagian>Pengingat berikutnya</JudulBagian>
      {berikut.length ? (
        <Kelompok>
          {berikut.map((x, i) => (
            <BarisTanggal
              key={x.id}
              tanggal={x.tanggal}
              judul={x.acara.map((a) => a.nama).join(' · ')}
              sub={tr('Notifikasi {kapan}', { kapan: kapanBunyi(x.waktu) })}
              akhir={i === berikut.length - 1}
            />
          ))}
        </Kelompok>
      ) : (
        <Catatan>Semua kategori mati atau belum ada yang dipilih.</Catatan>
      )}
      {pengingatTersedia && (
        <Catatan>
          Pengingat disiapkan untuk beberapa bulan ke depan dan diperbarui setiap kali Kalender Bali dibuka. Ketuk notifikasi untuk membuka tanggalnya.
        </Catatan>
      )}
    </LayarFitur>
  );
}
