import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BarisTanggal } from '@/komponen/BarisTanggal';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, JudulBagian, Kelompok } from '@/komponen/ui';
import { hitungHari, tanggalBerikutnya } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik, type ItemMilik } from '@/state/milik';
import { MeterSlot } from '@/state/premium';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

export default function MilikSaya() {
  const { daftar, hapus, kembalikan } = useMilik();
  const { hariIni, bukaFitur } = useKalender();
  const t = useTema();
  const eja = useEja();
  const [buka, setBuka] = useState<string[]>([]);
  // Hapus tidak menanyakan dulu, tapi bisa diurungkan di tempat yang sama selama layar ini terbuka.
  const [dihapus, setDihapus] = useState<{ item: ItemMilik; posisi: number } | null>(null);
  const namaItem = (x: ItemMilik) => `${x.jenis === 'otonan' ? tr('Otonan') : tr('Piodalan')} ${x.nama}`;
  const gaya = {
    garis: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.w.garis3 },
    kepala: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, paddingHorizontal: 14, minHeight: 50 },
    judul: { flex: 1, color: t.w.fg, fontSize: t.fs(16), fontWeight: '600' as const },
    panah: { color: t.w.abuGelap, fontSize: 22 },
  };
  const barisUrungkan = (akhir: boolean) =>
    dihapus && (
      <View style={[gaya.kepala, !akhir && gaya.garis]} accessibilityLiveRegion="polite">
        <Text style={{ flex: 1, color: t.w.abu, fontSize: t.fs(14) }} numberOfLines={2}>
          {tr('{nama} dihapus', { nama: namaItem(dihapus.item) })}
        </Text>
        <Pressable
          onPress={() => {
            kembalikan(dihapus.item, dihapus.posisi);
            setDihapus(null);
          }}
          style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 }}
          accessibilityRole="button"
          accessibilityLabel={`${tr('Urungkan')}: ${namaItem(dihapus.item)}`}
        >
          <Text style={{ color: t.w.aksenTeks, fontSize: t.fs(15), fontWeight: '600' }}>{tr('Urungkan')}</Text>
        </Pressable>
      </View>
    );
  return (
    <LayarFitur judul="Otonan dan odalan saya" sub="Yang disimpan lewat tombol +">
      <MeterSlot />
      <View style={{ height: 10 }} />
      {daftar.length === 0 && !dihapus ? (
        <Text style={{ color: t.w.abu, fontSize: t.fs(14), textAlign: 'center', marginVertical: 18 }}>
          {tr('Belum ada data. Tambahkan otonan atau piodalan di bawah ini.')}
        </Text>
      ) : (
        <Kelompok>
          {daftar.map((x, n) => {
            const terbuka = buka.includes(x.id);
            const akhir = n === daftar.length - 1 && !(dihapus && dihapus.posisi >= daftar.length);
            const judul = namaItem(x);
            const tgl = terbuka ? tanggalBerikutnya(hariIni, x.indeks, 3) : [];
            const h = terbuka ? hitungHari(tgl[0]) : null;
            return (
              <Fragment key={x.id}>
              {dihapus?.posisi === n && barisUrungkan(false)}
              <View style={!akhir && gaya.garis}>
                {/* Dilipat: hanya nama/pura. Ketuk untuk melihat 3 tanggal berikutnya dan tombol Hapus. */}
                <Pressable
                  onPress={() => setBuka((b) => (terbuka ? b.filter((i) => i !== x.id) : [...b, x.id]))}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: terbuka }}
                  style={({ pressed }) => [gaya.kepala, pressed && { opacity: 0.6 }]}
                >
                  <Text style={gaya.judul} numberOfLines={1}>
                    {judul}
                  </Text>
                  <Text style={[gaya.panah, terbuka && { transform: [{ rotate: '90deg' }] }]}>›</Text>
                </Pressable>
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
                    <Pressable
                      onPress={() => {
                        setDihapus({ item: x, posisi: n });
                        hapus(x.id);
                      }}
                      hitSlop={8}
                      style={{ alignSelf: 'flex-end', paddingHorizontal: 4 }}
                      accessibilityRole="button"
                      accessibilityLabel={`${tr('Hapus')} ${x.nama}`}
                    >
                      <Text style={{ color: t.w.tilem, fontSize: t.fs(14) }}>{tr('Hapus')}</Text>
                    </Pressable>
                  </View>
                )}
              </View>
              </Fragment>
            );
          })}
          {dihapus && dihapus.posisi >= daftar.length && barisUrungkan(true)}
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
