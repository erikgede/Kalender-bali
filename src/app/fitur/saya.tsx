import { Fragment, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BarisDihapus } from '@/komponen/BarisDihapus';
import { BarisTanggal } from '@/komponen/BarisTanggal';
import { DaftarSeret, type ButirSeret } from '@/komponen/DaftarSeret';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Muncul } from '@/komponen/Muncul';
import { TahanHapus } from '@/komponen/TahanHapus';
import { useBunyi } from '@/suara';
import { useGetar } from '@/getar';
import { Baris, JudulBagian, Kelompok } from '@/komponen/ui';
import { hitungHari, tanggalBerikutnya } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik, type ItemMilik } from '@/state/milik';
import { MeterSlot } from '@/state/premium';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

export default function MilikSaya() {
  const { daftar, hapus, kembalikan, urutkan } = useMilik();
  const { hariIni, bukaFitur } = useKalender();
  const t = useTema();
  const eja = useEja();
  const [buka, setBuka] = useState<string[]>([]);
  // Hapus harus ditahan (pemilik 29 Des), dan tetap bisa diurungkan di tempat yang sama selama layar ini terbuka.
  const [dihapus, setDihapus] = useState<{ item: ItemMilik; posisi: number } | null>(null);
  const namaItem = (x: ItemMilik) => `${x.jenis === 'otonan' ? tr('Otonan') : tr('Piodalan')} ${x.nama}`;
  const gaya = {
    kepala: { flexDirection: 'row' as const, alignItems: 'center' as const, paddingHorizontal: 14 },
    ketuk: { flex: 1, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, minHeight: 50 },
    judul: { flex: 1, color: t.w.fg, fontSize: t.fs(16), fontWeight: '600' as const },
    panah: { color: t.w.abuGelap, fontSize: 22 },
  };
  // Umpan balik (pemilik 28 Des): hapus = getar + klik + baris menciut; urungkan = getar + genta + baris masuk lagi.
  const getar = useGetar();
  const bunyi = useBunyi();
  const tinggi = useRef<Record<string, number>>({});
  const [kembaliId, setKembaliId] = useState<string | null>(null);
  const hapusItem = (item: ItemMilik, posisi: number) => {
    getar('hapus');
    bunyi('klik');
    setKembaliId(null);
    setDihapus({ item, posisi });
    setBuka((b) => b.filter((i) => i !== item.id));
    hapus(item.id);
  };
  const barisUrungkan = (d: { item: ItemMilik; posisi: number }): ButirSeret => ({
    id: `hapus-${d.item.id}`,
    nama: namaItem(d.item),
    bisaSeret: false,
    isi: () => (
      <BarisDihapus
        nama={namaItem(d.item)}
        tinggiAwal={tinggi.current[d.item.id] ?? 0}
        akhir
        urungkan={() => {
          getar('ketuk');
          bunyi('selesai');
          setKembaliId(d.item.id);
          kembalikan(d.item, d.posisi);
          setDihapus(null);
        }}
      />
    ),
  });
  const butir: ButirSeret[] = daftar.map((x) => {
    const terbuka = buka.includes(x.id);
    const judul = namaItem(x);
    const Bungkus = x.id === kembaliId ? Muncul : Fragment;
    const tgl = terbuka ? tanggalBerikutnya(hariIni, x.indeks, 3) : [];
    const h = terbuka ? hitungHari(tgl[0]) : null;
    return {
      id: x.id,
      nama: judul,
      bisaSeret: true,
      isi: (pegangan) => (
        <Bungkus>
          <View onLayout={(e) => (tinggi.current[x.id] = e.nativeEvent.layout.height)}>
            {/* Dilipat: hanya nama/pura. Ketuk untuk melihat 3 tanggal berikutnya dan tombol Hapus; pegangan kanan = seret urutan. */}
            <View style={gaya.kepala}>
              <Pressable
                onPress={() => setBuka((b) => (terbuka ? b.filter((i) => i !== x.id) : [...b, x.id]))}
                accessibilityRole="button"
                accessibilityState={{ expanded: terbuka }}
                style={({ pressed }) => [gaya.ketuk, pressed && { opacity: 0.6 }]}
              >
                <Text style={gaya.judul} numberOfLines={1}>
                  {judul}
                </Text>
                <Text style={[gaya.panah, terbuka && { transform: [{ rotate: '90deg' }] }]}>›</Text>
              </Pressable>
              {pegangan}
            </View>
            {terbuka && h && (
              <View style={{ paddingHorizontal: 10, paddingBottom: 10, gap: 8 }}>
                <Kelompok style={{ backgroundColor: t.w.bg }}>
                  {tgl.map((tg, i) => (
                    <BarisTanggal
                      key={i}
                      tanggal={tg}
                      judul={eja(`${h.wewaran[6]} ${h.wewaran[4]} ${h.wuku}`)}
                      sub={x.lahir ? `Lahir ${x.lahir.split('-').reverse().join('/')}` : undefined}
                      akhir={i === 2}
                    />
                  ))}
                </Kelompok>
                <TahanHapus nama={x.nama} hapus={() => hapusItem(x, daftar.indexOf(x))} />
              </View>
            )}
          </View>
        </Bungkus>
      ),
    };
  });
  // Baris "dihapus · Urungkan" ikut dalam urutan, jadi menyeret baris lain tidak menghilangkan kesempatan mengurungkan.
  if (dihapus) butir.splice(Math.min(dihapus.posisi, butir.length), 0, barisUrungkan(dihapus));
  const simpanUrutan = (id: string[]) => {
    const posisi = id.findIndex((x) => x.startsWith('hapus-'));
    if (dihapus && posisi >= 0) setDihapus({ ...dihapus, posisi });
    urutkan(id.filter((x) => !x.startsWith('hapus-')));
  };
  return (
    <LayarFitur judul="Otonan dan odalan saya" sub="Yang disimpan lewat tombol +">
      <MeterSlot />
      <View style={{ height: 10 }} />
      {daftar.length === 0 && !dihapus ? (
        <Text style={{ color: t.w.abu, fontSize: t.fs(14), textAlign: 'center', marginVertical: 18 }}>
          {tr('Belum ada data. Tambahkan otonan atau piodalan di bawah ini.')}
        </Text>
      ) : (
        // Tanpa potongan tepi: baris yang diangkat (105%) sedikit lebih lebar dari kotaknya.
        <Kelompok style={{ overflow: 'visible' }}>
          <DaftarSeret butir={butir} urutkan={simpanUrutan} />
        </Kelompok>
      )}
      <JudulBagian>Tambah</JudulBagian>
      <Kelompok>
        <Baris judul="Tambah otonan" sub="Dari tanggal lahir atau wewaran" chevron onPress={() => bukaFitur('/fitur/otonan', null)} />
        <Baris
          judul="Tambah piodalan pura"
          sub="Ikut wuku, tiap 210 hari"
          chevron
          akhir
          onPress={() => bukaFitur('/fitur/piodalan', null)}
        />
      </Kelompok>
    </LayarFitur>
  );
}
