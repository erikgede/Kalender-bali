import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hitungHari, tambahHari, type HariBali, type Tanggal } from '@/mesin';
import { useGaya, useTema, type Tema } from '@/tema';
import { useEja } from '@/state/pengaturan';
import { IkonLonceng } from './Ikon';
import { RuangSponsor } from './RuangSponsor';
import { bahasaAktif, namaBulanPendek, namaHari, tr } from '@/bahasa';

export function labelTanggal(h: HariBali) {
  const d = new Date(Date.UTC(h.tanggal.tahun, h.tanggal.bulan - 1, h.tanggal.hari));
  return bahasaAktif() === 'en'
    ? `${namaHari(d.getUTCDay())}, ${namaBulanPendek(h.tanggal.bulan - 1)} ${h.tanggal.hari}`
    : `${namaHari(d.getUTCDay())}, ${h.tanggal.hari} ${namaBulanPendek(h.tanggal.bulan - 1)}`;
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
  const bhs = bahasaAktif();
  const bawah = useSafeAreaInsets().bottom;
  const { judul, kapan, isi, k } = useMemo(() => {
    if (hari.rahinan.length)
      return {
        judul: geser === 0 ? tr('Rahinan hari ini') : tr('Rahinan {tgl}', { tgl: labelTanggal(hari) }),
        kapan: geser === 0 ? tr('Hari ini') : labelTanggal(hari),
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
          judul: tr('Rahinan berikutnya'),
          kapan: k === 1 ? tr('Besok') : tr('{n} hari lagi', { n: k }),
          isi: x.rahinan.map((r) => ({
            nama: r.nama,
            sub: `${labelTanggal(x)} · ${x.wewaran[6]} ${x.wewaran[4]}`,
            perkiraan: r.perkiraan,
          })),
          k,
        };
    }
    return { judul: '', kapan: '', isi: [], k: 0 };
  }, [hari, geser, bhs]);

  // Rahinan berikutnya sesudah hari di atas (untuk daftar yang dibuka).
  const lanjut = useMemo(() => {
    if (!isi.length) return null;
    for (let j = k + 1; j <= k + 60; j++) {
      const x = hitungHari(tambahHari(hari.tanggal as Tanggal, j));
      if (x.rahinan.length)
        return {
          j,
          kapan: j === 1 ? tr('Besok') : tr('{n} hari lagi', { n: j }),
          isi: x.rahinan.map((r) => ({
            nama: r.nama,
            sub: `${labelTanggal(x)} · ${x.wewaran[6]} ${x.wewaran[4]}`,
            perkiraan: r.perkiraan,
          })),
        };
    }
    return null;
  }, [hari, isi, k, bhs]);

  if (!isi.length) return null;
  const lain = isi.length - 1 + (lanjut?.isi.length ?? 0);

  const kartu = (x: (typeof isi)[number], bayang?: boolean, kapanLain?: string) => (
    <View style={[gaya.kartu, bayang && gaya.bayang]}>
      <View style={gaya.kepala}>
        <View style={gaya.lencana}>
          <IkonLonceng warna={w.gelapTeks} />
        </View>
        <Text style={gaya.label}>{tr('RAHINAN')}</Text>
        <Text style={gaya.kapan}>{kapanLain ?? kapan}</Text>
      </View>
      <Text style={gaya.judul}>
        {eja(x.nama)}
        {x.perkiraan ? <Text style={gaya.perkiraan}> {tr('perkiraan')}</Text> : null}
      </Text>
      <Text style={gaya.sub}>{eja(x.sub)}</Text>
    </View>
  );

  return (
    <>
      <Pressable
        onPress={() => setBuka(true)}
        accessibilityRole="button"
        accessibilityLabel={`${judul}: ${isi[0].nama}. ${tr('Ketuk untuk membuka daftar rahinan')}`}
        style={({ pressed }) => [gaya.tumpuk, { paddingBottom: 18 }, pressed && { opacity: 0.85 }]}
      >
        {/* Selalu 3 lapis: rahinan ini, ruang sponsor, rahinan berikutnya (tampak saat daftar dibuka). */}
        <View style={[gaya.lapis, { left: 22, right: 22, bottom: 0, opacity: 0.6 }]} />
        <View style={[gaya.lapis, { left: 11, right: 11, bottom: 9, opacity: 0.85 }]} />
        {kartu(isi[0], true)}
        {lain > 0 && <Text style={[gaya.lainnya, { bottom: 30 }]}>{tr('+{n} lainnya', { n: lain })}</Text>}
      </Pressable>
      {/* Daftar rahinan = lapisan melayang di atas dock; tata letak di belakangnya tidak bergeser. */}
      <Modal visible={buka} transparent animationType={t.gerak ? 'fade' : 'none'} onRequestClose={() => setBuka(false)}>
        <Pressable style={gaya.redup} onPress={() => setBuka(false)} accessibilityLabel={tr('Tutup daftar rahinan')} />
        <View style={[gaya.dialog, { bottom: bawah + 104 }]} accessibilityViewIsModal>
          <View style={gaya.dialogKepala}>
            <Text style={gaya.dialogJudul}>{judul}</Text>
            <Pressable onPress={() => setBuka(false)} style={gaya.ciutkan} accessibilityRole="button">
              <Text style={gaya.ciutkanTeks}>{tr('Ciutkan')}</Text>
            </Pressable>
          </View>
          <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ gap: 8 }}>
            {isi.map((x, i) => (
              <View key={x.nama} style={{ gap: 8 }}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setBuka(false);
                    if (k) lompat(k);
                  }}
                >
                  {kartu(x)}
                </Pressable>
                {i === 0 && <RuangSponsor />}
              </View>
            ))}
            {lanjut?.isi.map((x) => (
              <Pressable
                key={`l-${x.nama}`}
                accessibilityRole="button"
                onPress={() => {
                  setBuka(false);
                  lompat(lanjut.j);
                }}
              >
                {kartu(x, false, lanjut.kapan)}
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
