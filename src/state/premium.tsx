import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import { BATAS, MONETISASI_AKTIF } from '@/monetisasi/atur';
import { cekPremium, pantauPembelian } from '@/monetisasi/beli';
import { siapkanIklan, tontonIklan } from '@/monetisasi/iklan';
import { CATATAN_KOSONG, catatCari, catatanHariIni, cekCari, type CatatanCari } from '@/monetisasi/kuota';
import { keKunci, type Tanggal } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

/**
 * Kuota gratis + iklan berhadiah + status bebas iklan.
 * Bila MONETISASI_AKTIF mati (default, web, iOS): semua tanpa batas dan modul iklan/pembelian tidak dimuat.
 */
type Alasan = 'cari' | 'otonan' | 'odalan';

interface Nilai {
  aktif: boolean;
  premium: boolean;
  setPremium: (b: boolean) => void;
  /** Gerbang: tampilkan tawaran iklan berhadiah. true = boleh lanjut. */
  minta: (a: Alasan) => Promise<boolean>;
  catatan: CatatanCari;
  setCatatan: (c: CatatanCari) => void;
}

const Ctx = createContext<Nilai | null>(null);
const K_PREMIUM = 'kb-premium';
const K_CARI = 'kb-kuota-cari';

const hariLokal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function PenyediaPremium({ children }: { children: ReactNode }) {
  const [premium, setPremiumState] = useState(false);
  const [catatan, setCatatanState] = useState<CatatanCari>(CATATAN_KOSONG);
  const [gerbang, setGerbang] = useState<{ alasan: Alasan; selesai: (b: boolean) => void } | null>(null);

  const setPremium = useCallback((b: boolean) => {
    setPremiumState(b);
    AsyncStorage.setItem(K_PREMIUM, b ? '1' : '0').catch(() => {});
  }, []);
  const setCatatan = useCallback((c: CatatanCari) => {
    setCatatanState(c);
    AsyncStorage.setItem(K_CARI, JSON.stringify(c)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!MONETISASI_AKTIF) return;
    AsyncStorage.multiGet([K_PREMIUM, K_CARI])
      .then(([[, p], [, c]]) => {
        if (p === '1') setPremiumState(true);
        if (c) setCatatanState(JSON.parse(c));
      })
      .catch(() => {});
    // Status asli dari Play (menimpa yang tersimpan bila bisa dicek).
    cekPremium().then((p) => p !== null && setPremium(p));
    const lepas = pantauPembelian(
      (p) => setPremium(p),
      () => {},
    );
    return lepas;
  }, [setPremium]);

  // Persetujuan iklan (UMP) diminta sekali di awal, hanya untuk yang belum bebas iklan.
  useEffect(() => {
    if (MONETISASI_AKTIF && !premium) {
      const w = setTimeout(() => siapkanIklan(), 3000);
      return () => clearTimeout(w);
    }
  }, [premium]);

  const minta = useCallback(
    (alasan: Alasan) => new Promise<boolean>((selesai) => setGerbang({ alasan, selesai })),
    [],
  );

  const nilai = useMemo<Nilai>(
    () => ({ aktif: MONETISASI_AKTIF, premium, setPremium, minta, catatan, setCatatan }),
    [premium, setPremium, minta, catatan, setCatatan],
  );
  return (
    <Ctx.Provider value={nilai}>
      {children}
      {gerbang && (
        <GerbangIklan
          alasan={gerbang.alasan}
          tutup={(b) => {
            gerbang.selesai(b);
            setGerbang(null);
          }}
        />
      )}
    </Ctx.Provider>
  );
}

export function usePremium() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePremium harus di dalam PenyediaPremium');
  return v;
}

/** Masih gratis tanpa iklan (aktif & belum premium = ada batas). */
export function useTanpaBatas() {
  const { aktif, premium } = usePremium();
  return !aktif || premium;
}

/**
 * Pencarian otonan dari tanggal lahir: 6 tanggal berbeda per hari gratis,
 * berikutnya hasil dikunci sampai iklan singkat ditonton.
 */
export function useGerbangCari(lahir: Tanggal | null) {
  const { catatan, setCatatan, minta } = usePremium();
  const bebas = useTanpaBatas();
  const kunci = lahir ? keKunci(lahir) : null;
  const [terkunci, setTerkunci] = useState(false);
  const ref = useRef(catatan);
  ref.current = catatan;
  useEffect(() => {
    if (!kunci || bebas) return setTerkunci(false);
    const c = catatanHariIni(ref.current, hariLokal());
    const h = cekCari(c, kunci, BATAS.cariPerHari);
    if (h === 'gratis') setCatatan(catatCari(c, kunci));
    setTerkunci(h === 'perluIklan');
  }, [kunci, bebas, setCatatan]);
  const buka = useCallback(async () => {
    if (!kunci || !(await minta('cari'))) return;
    setCatatan(catatCari(catatanHariIni(ref.current, hariLokal()), kunci));
    setTerkunci(false);
  }, [kunci, minta, setCatatan]);
  return { terkunci, buka };
}

/** Sebelum menyimpan otonan/odalan ke-7 dst.: tawarkan iklan. true = boleh simpan. */
export function useGerbangSimpan() {
  const { minta } = usePremium();
  const bebas = useTanpaBatas();
  return useCallback(
    async (jenis: 'otonan' | 'odalan', jumlahTersimpan: number) => {
      const batas = jenis === 'otonan' ? BATAS.simpanOtonan : BATAS.simpanOdalan;
      if (bebas || jumlahTersimpan < batas) return true;
      return minta(jenis);
    },
    [bebas, minta],
  );
}

const PESAN: Record<Alasan, string> = {
  cari: 'Pencarian gratis hari ini ({n} kali) sudah habis. Tonton iklan singkat untuk melihat hasil ini.',
  otonan: 'Simpanan gratis {n} otonan sudah terpakai. Tonton iklan singkat untuk menyimpan satu lagi.',
  odalan: 'Simpanan gratis {n} odalan pura sudah terpakai. Tonton iklan singkat untuk menyimpan satu lagi.',
};

function GerbangIklan({ alasan, tutup }: { alasan: Alasan; tutup: (boleh: boolean) => void }) {
  const t = useTema();
  const { bukaFitur } = useKalender();
  const [muat, setMuat] = useState(false);
  const [info, setInfo] = useState('');
  const n = alasan === 'cari' ? BATAS.cariPerHari : alasan === 'otonan' ? BATAS.simpanOtonan : BATAS.simpanOdalan;
  const tombol = (teks: string, onPress: () => void, utama?: boolean) => (
    <Pressable
      onPress={onPress}
      disabled={muat}
      accessibilityRole="button"
      style={{
        backgroundColor: utama ? t.w.amber : t.w.garis2,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
        opacity: muat && !utama ? 0.5 : 1,
      }}
    >
      {utama && muat ? (
        <ActivityIndicator color={t.w.gelapTeks} />
      ) : (
        <Text style={{ color: utama ? t.w.gelapTeks : t.w.fg, fontSize: t.fs(15), fontWeight: '600' }}>{tr(teks)}</Text>
      )}
    </Pressable>
  );
  return (
    <Modal transparent animationType="fade" onRequestClose={() => {
        if (!muat) tutup(false);
      }}>
      <View style={{ flex: 1, backgroundColor: '#000a', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: t.w.kartu, borderRadius: 18, padding: 18, gap: 10, maxWidth: 420, width: '100%', alignSelf: 'center' }}>
          <Text style={{ color: t.w.fg, fontSize: t.fs(17), fontWeight: '700' }}>{tr('Batas gratis tercapai')}</Text>
          <Text style={{ color: t.w.abu, fontSize: t.fs(14), lineHeight: t.fs(20) }}>{tr(PESAN[alasan], { n })}</Text>
          {info ? <Text style={{ color: t.w.tilem, fontSize: t.fs(13) }}>{info}</Text> : null}
          {tombol(
            'Tonton iklan singkat',
            async () => {
              setMuat(true);
              setInfo('');
              const h = await tontonIklan();
              setMuat(false);
              // Iklan gagal dimuat (tanpa internet / tidak ada iklan): fitur tetap dibuka.
              if (h === 'dilewati') setInfo(tr('Iklan ditutup sebelum selesai. Coba lagi.'));
              else tutup(true);
            },
            true,
          )}
          {tombol('Bebas iklan selamanya', () => {
            tutup(false);
            bukaFitur('/fitur/premium', null);
          })}
          {tombol('Batal', () => tutup(false))}
        </View>
      </View>
    </Modal>
  );
}

/** Pengganti hasil pencarian yang terkunci. */
export function HasilTerkunci({ buka }: { buka: () => void }) {
  const t = useTema();
  return (
    <View style={{ borderWidth: 1, borderColor: t.w.garis3, borderRadius: 14, padding: 14, marginTop: 12, gap: 10 }}>
      <Text style={{ color: t.w.abu, fontSize: t.fs(14), lineHeight: t.fs(20) }}>
        {tr('Pencarian gratis hari ini ({n} kali) sudah habis. Besok bisa lagi tanpa iklan.', { n: BATAS.cariPerHari })}
      </Text>
      <Pressable
        onPress={buka}
        accessibilityRole="button"
        style={{ backgroundColor: t.w.amber, borderRadius: 12, paddingVertical: 11, alignItems: 'center' }}
      >
        <Text style={{ color: t.w.gelapTeks, fontSize: t.fs(15), fontWeight: '600' }}>{tr('Lihat hasil')}</Text>
      </Pressable>
    </View>
  );
}
