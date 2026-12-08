import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  const bawah = useSafeAreaInsets().bottom;
  const { judul, kapan, isi, k } = useMemo(() => {
    if (hari.rahinan.length)
      return {
        judul: geser === 0 ? 'Rahinan hari ini' : `Rahinan ${labelTanggal(hari)}`,
        kapan: geser === 0 ? 'Hari ini' : labelTanggal(hari),
        isi: hari.rahinan.map((r) => ({
          nama: r.nama,
          sub: `${hari.wewaran[6]} ${hari.wewaran[4]}, wuku ${hari.wuku}`,
          perkiraan: r.perkiraan,
        })),
        k: 0,
      };
    for (let k = 1; k <= 60; k++) {
      const x = hitungHari(tambahHari(hari.tanggal as Tanggal, k));
      if (x.rahinan.length)
        return {
          judul: 'Rahinan berikutnya',
          kapan: k === 1 ? 'Besok' : `${k} hari lagi`,
          isi: x.rahinan.map((r) => ({
            nama: r.nama,
            sub: `${labelTanggal(x)} · ${x.wewaran[6]} ${x.wewaran[4]}`,
            perkiraan: r.perkiraan,
          })),
          k,
        };
    }
    return { judul: '', kapan: '', isi: [], k: 0 };
  }, [hari, geser]);

  if (!isi.length) return null;
  const n = isi.length;

  const kartu = (x: (typeof isi)[number], bayang?: boolean) => (
    <View style={[gaya.kartu, bayang && gaya.bayang]}>
      <View style={gaya.kepala}>
        <View style={gaya.lencana}>
          <IkonLonceng warna={w.gelapTeks} />
        </View>
        <Text style={gaya.label}>RAHINAN</Text>
        <Text style={gaya.kapan}>{kapan}</Text>
      </View>
      <Text style={gaya.judul}>
        {eja(x.nama)}
        {x.perkiraan ? <Text style={gaya.perkiraan}> perkiraan</Text> : null}
      </Text>
      <Text style={gaya.sub}>{eja(x.sub)}</Text>
    </View>
  );

  return (
    <>
      <Pressable
        onPress={() => (n > 1 ? setBuka(true) : k ? lompat(k) : undefined)}
        accessibilityRole="button"
        accessibilityLabel={n > 1 ? `${judul}, ${n} rahinan, ketuk untuk membuka` : `${judul}: ${isi[0].nama}`}
        style={({ pressed }) => [gaya.tumpuk, { paddingBottom: n > 2 ? 18 : n > 1 ? 10 : 0 }, pressed && { opacity: 0.85 }]}
      >
        {n > 2 && <View style={[gaya.lapis, { left: 22, right: 22, bottom: 0, opacity: 0.6 }]} />}
        {n > 1 && <View style={[gaya.lapis, { left: 11, right: 11, bottom: n > 2 ? 9 : 0, opacity: 0.85 }]} />}
        {kartu(isi[0], true)}
        {n > 1 && <Text style={[gaya.lainnya, { bottom: n > 2 ? 30 : 22 }]}>+{n - 1} lainnya</Text>}
      </Pressable>
      {/* Daftar rahinan = lapisan melayang di atas dock; tata letak di belakangnya tidak bergeser. */}
      <Modal visible={buka} transparent animationType={t.gerak ? 'fade' : 'none'} onRequestClose={() => setBuka(false)}>
        <Pressable style={gaya.redup} onPress={() => setBuka(false)} accessibilityLabel="Tutup daftar rahinan" />
        <View style={[gaya.dialog, { bottom: bawah + 104 }]} accessibilityViewIsModal>
          <View style={gaya.dialogKepala}>
            <Text style={gaya.dialogJudul}>{judul}</Text>
            <Pressable onPress={() => setBuka(false)} style={gaya.ciutkan} accessibilityRole="button">
              <Text style={gaya.ciutkanTeks}>Ciutkan</Text>
            </Pressable>
          </View>
          <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ gap: 8 }}>
            {isi.map((x) => (
              <Pressable
                key={x.nama}
                accessibilityRole="button"
                onPress={() => {
                  setBuka(false);
                  if (k) lompat(k);
                }}
              >
                {kartu(x)}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    tumpuk: {
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
      paddingHorizontal: 16,
    },
    lapis: {
      position: 'absolute',
      height: 24,
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
      backgroundColor: w.garis2,
      borderWidth: 1,
      borderColor: w.garis3,
      marginHorizontal: 16,
    },
    bayang: {
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 9,
      shadowOffset: { width: 0, height: 6 },
    },
    kartu: {
      paddingHorizontal: 14,
      paddingTop: 11,
      paddingBottom: 12,
      borderRadius: 18,
      backgroundColor: w.kartu,
      borderWidth: 1,
      borderColor: w.garis2,
    },
    kepala: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 2,
    },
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
    judul: { fontSize: t.fs(15), fontWeight: '600', color: w.fg, marginTop: 1 },
    perkiraan: { fontSize: 11, fontWeight: '500', color: w.amber },
    sub: { fontSize: t.fs(13), color: w.abu, marginTop: 1 },
    lainnya: {
      position: 'absolute',
      right: 28,
      fontSize: t.fs(11),
      color: w.amber,
    },
    redup: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
    },
    dialog: {
      position: 'absolute',
      left: 12,
      right: 12,
      maxWidth: 560,
      alignSelf: 'center',
      marginHorizontal: 'auto',
      padding: 10,
      paddingTop: 12,
      borderRadius: 24,
      backgroundColor: w.bg,
      borderWidth: 1,
      borderColor: w.garis3,
    },
    dialogKepala: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 6,
      paddingBottom: 6,
    },
    dialogJudul: { color: w.fg2, fontSize: t.fs(13), fontWeight: '600' },
    ciutkan: {
      height: 28,
      paddingHorizontal: 12,
      borderRadius: 99,
      backgroundColor: w.garis2,
      justifyContent: 'center',
    },
    ciutkanTeks: { color: w.fg, fontSize: t.fs(12.5) },
  });
};
