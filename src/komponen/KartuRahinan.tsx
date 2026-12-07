import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { hitungHari, tambahHari, type HariBali, type Tanggal } from '@/mesin';
import { useGaya, useTema, type Tema } from '@/tema';
import { useEja } from '@/state/pengaturan';
import { IkonLonceng } from './Ikon';

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function labelTanggal(h: HariBali) {
  const d = new Date(Date.UTC(h.tanggal.tahun, h.tanggal.bulan - 1, h.tanggal.hari));
  return `${HARI[d.getUTCDay()]}, ${h.tanggal.hari} ${BLN[h.tanggal.bulan - 1]}`;
}

interface Props {
  hari: HariBali;
  geser: number;
  /** Lompat ke tanggal rahinan berikutnya (k hari dari tanggal yang sedang dilihat). */
  lompat: (k: number) => void;
}

/** Kartu rahinan di bawah ring: rahinan hari itu, atau rahinan berikutnya dalam 60 hari. */
export function KartuRahinan({ hari, geser, lompat }: Props) {
  const [buka, setBuka] = useState(false);
  const t = useTema();
  const w = t.w;
  const gaya = useGaya(buatGaya);
  const eja = useEja();
  const { judul, kapan, isi, k } = useMemo(() => {
    if (hari.rahinan.length)
      return {
        judul: geser === 0 ? 'Rahinan hari ini' : `Rahinan ${labelTanggal(hari)}`,
        kapan: geser === 0 ? 'Hari ini' : labelTanggal(hari),
        isi: hari.rahinan.map((r) => ({ nama: r.nama, sub: `${hari.wewaran[6]} ${hari.wewaran[4]}, wuku ${hari.wuku}`, perkiraan: r.perkiraan })),
        k: 0,
      };
    for (let k = 1; k <= 60; k++) {
      const x = hitungHari(tambahHari(hari.tanggal as Tanggal, k));
      if (x.rahinan.length)
        return {
          judul: 'Rahinan berikutnya',
          kapan: k === 1 ? 'Besok' : `${k} hari lagi`,
          isi: x.rahinan.map((r) => ({ nama: r.nama, sub: `${labelTanggal(x)} · ${x.wewaran[6]} ${x.wewaran[4]}`, perkiraan: r.perkiraan })),
          k,
        };
    }
    return { judul: '', kapan: '', isi: [], k: 0 };
  }, [hari, geser]);

  if (!isi.length) return null;
  const tampil = buka ? isi : isi.slice(0, 1);

  return (
    <Pressable
      onPress={() => (isi.length > 1 ? setBuka((b) => !b) : k ? lompat(k) : undefined)}
      accessibilityRole="button"
      accessibilityLabel={`${judul}: ${isi.map((x) => x.nama).join(', ')}`}
      style={({ pressed }) => [gaya.kartu, pressed && { opacity: 0.85 }]}
    >
      <View style={gaya.kepala}>
        <View style={gaya.lencana}>
          <IkonLonceng warna={w.gelapTeks} />
        </View>
        <Text style={gaya.label}>RAHINAN</Text>
        <Text style={gaya.kapan}>{kapan}</Text>
      </View>
      {tampil.map((x, i) => (
        <View key={x.nama} style={i > 0 && gaya.pemisah}>
          <Text style={gaya.judul}>
            {eja(x.nama)}
            {x.perkiraan ? <Text style={gaya.perkiraan}>  perkiraan</Text> : null}
          </Text>
          <Text style={gaya.sub}>{eja(x.sub)}</Text>
        </View>
      ))}
      {isi.length > 1 && !buka && <Text style={gaya.lainnya}>+{isi.length - 1} lainnya</Text>}
    </Pressable>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
  kartu: {
    marginHorizontal: 16,
    padding: 14,
    paddingBottom: 12,
    borderRadius: 16,
    backgroundColor: w.kartu,
    borderWidth: 1,
    borderColor: w.garis2,
    gap: 4,
  },
  kepala: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  lencana: {
    width: 20,
    height: 20,
    borderRadius: 6,
    backgroundColor: w.amber,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: t.fs(11.5), letterSpacing: 0.7, color: w.abu },
  kapan: { marginLeft: 'auto', fontSize: t.fs(12), color: w.abu },
  judul: { fontSize: t.fs(17), fontWeight: '700', color: w.fg },
  perkiraan: { fontSize: 11, fontWeight: '500', color: w.amber },
  sub: { fontSize: t.fs(13), color: w.abu, marginTop: 2 },
  pemisah: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: w.garis3, paddingTop: 8, marginTop: 6 },
  lainnya: { position: 'absolute', right: 14, bottom: 12, fontSize: t.fs(12), color: w.amber },
});
};
