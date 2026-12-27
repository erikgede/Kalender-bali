import { createContext, useContext, useState, type ReactNode } from 'react';
import { router, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { hariDalamMinggu, keKunci, nomorHari, type Tanggal } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useGaya, type Tema } from '@/tema';
import { namaBulanPendek, namaHariPendek, tr } from '@/bahasa';

export function kapan(selisih: number) {
  if (selisih === 0) return tr('hari ini');
  if (selisih === 1) return tr('besok');
  if (selisih === -1) return tr('kemarin');
  return selisih > 0 ? tr('{n} hari lagi', { n: selisih }) : tr('{n} hari lalu', { n: -selisih });
}

/** Hook: buka tanggal tertentu di beranda (menutup panel & menu). */
export function useBukaTanggal() {
  const { hariIni, setGeser, setPanel, setMenu, setTambah } = useKalender();
  return (t: Tanggal) => {
    setGeser(nomorHari(t) - nomorHari(hariIni));
    setPanel(null);
    setMenu(false);
    setTambah(false);
    router.navigate('/');
  };
}

/**
 * Di dalam panel Cari: ketuk tanggal = panel TETAP terbuka, baris yang diketuk menyala,
 * dan kalender di belakang ikut pindah ke tanggal itu (terlihat saat panel ditutup).
 */
const KonteksDiTempat = createContext<{ kunci: string | null; pilih: (t: Tanggal) => void } | null>(null);

export function PilihDiTempat({ children }: { children: ReactNode }) {
  const { hariIni, setGeser } = useKalender();
  const path = usePathname();
  const [kunci, setKunci] = useState<string | null>(null);
  const pilih = (t: Tanggal) => {
    setKunci(keKunci(t));
    setGeser(nomorHari(t) - nomorHari(hariIni));
    if (path !== '/') router.navigate('/');
  };
  return <KonteksDiTempat.Provider value={{ kunci, pilih }}>{children}</KonteksDiTempat.Provider>;
}

interface Props {
  tanggal: Tanggal;
  judul: string;
  sub?: string;
  /** Teks kanan; bawaan "x hari lagi". */
  kanan?: string;
  /** Label kecil di bawah angka; bawaan "Bln YY". */
  bawahAngka?: string;
  lencana?: { teks: string; warna: string; isi?: boolean; teksWarna?: string; garis?: string };
  akhir?: boolean;
  sorot?: boolean;
  /** Ganti aksi ketuk (bawaan: buka tanggal di beranda). */
  onPress?: () => void;
}

/** Baris daftar tanggal: angka besar di kiri, judul & keterangan, sisa hari di kanan. Ketuk = buka di beranda. */
export function BarisTanggal({ tanggal, judul, sub, kanan, bawahAngka, lencana, akhir, sorot, onPress }: Props) {
  const gaya = useGaya(buatGaya);
  const { hariIni } = useKalender();
  const buka = useBukaTanggal();
  const diTempat = useContext(KonteksDiTempat);
  const menyala = sorot || (!onPress && !!diTempat && diTempat.kunci === keKunci(tanggal));
  const sisa = nomorHari(tanggal) - nomorHari(hariIni);
  return (
    <Pressable
      onPress={onPress ?? (() => (diTempat ? diTempat.pilih(tanggal) : buka(tanggal)))}
      accessibilityRole="button"
      accessibilityState={{ selected: menyala }}
      accessibilityLabel={`${tanggal.hari} ${namaBulanPendek(tanggal.bulan - 1)} ${tanggal.tahun}, ${tr(judul)}. ${kapan(sisa)}`}
      style={({ pressed }) => [gaya.baris, !akhir && gaya.garis, menyala && gaya.sorot, pressed && { opacity: 0.6 }]}
    >
      <View style={gaya.kolomAngka}>
        <Text style={gaya.angka}>{tanggal.hari}</Text>
        <Text style={gaya.kecil}>{bawahAngka ?? `${namaBulanPendek(tanggal.bulan - 1)} ${String(tanggal.tahun).slice(2)}`}</Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={gaya.judul}>{tr(judul)}</Text>
        {sub ? <Text style={gaya.sub}>{tr(sub)}</Text> : null}
      </View>
      {lencana ? (
        <View
          style={[gaya.lencana, { borderColor: lencana.garis ?? lencana.warna }, lencana.isi && { backgroundColor: lencana.warna }]}
        >
          <Text style={[gaya.lencanaTeks, { color: lencana.teksWarna ?? (lencana.isi ? '#F5F1E8' : lencana.warna) }]}>{tr(lencana.teks)}</Text>
        </View>
      ) : (
        <Text style={gaya.kanan}>{kanan ?? kapan(sisa)}</Text>
      )}
    </Pressable>
  );
}

export function hariPendek(t: Tanggal) {
  return namaHariPendek(hariDalamMinggu(t));
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    baris: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, paddingVertical: 10, minHeight: 56 },
    garis: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: w.garis3 },
    sorot: { backgroundColor: t.terang ? '#EFE3BD' : '#2E2612' },
    kolomAngka: { width: 44, alignItems: 'center' },
    angka: { color: w.fg, fontSize: t.fs(20), fontWeight: '700', fontVariant: ['tabular-nums'] },
    kecil: { color: w.abu, fontSize: t.fs(11) },
    judul: { color: w.fg, fontSize: t.fs(15), fontWeight: '600' },
    sub: { color: w.abu, fontSize: t.fs(12.5) },
    kanan: { color: w.aksenTeks, fontSize: t.fs(12.5) },
    lencana: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
    lencanaTeks: { fontSize: t.fs(11), fontWeight: '600' },
  });
};
