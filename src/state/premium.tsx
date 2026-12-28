import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Animated, Easing, Modal, Pressable, Text, View } from 'react-native';
import { MONETISASI_AKTIF, SLOT_GRATIS } from '@/monetisasi/atur';
import { cekPremium, pantauPembelian } from '@/monetisasi/beli';
import { tontonIklan } from '@/monetisasi/iklan';
import {
  SLOT_KOSONG,
  kunciLahir,
  kunciPura,
  pakaiSlot,
  sisaSlot,
  slotAwal,
  sudahDipakai,
  tambahSlot,
  totalSlot,
  type Slot,
} from '@/monetisasi/kuota';
import { useKalender } from '@/state/kalender';
import { useMilik, type ItemMilik } from '@/state/milik';
import { useTema } from '@/tema';
import { SEMUA_ORIENTASI } from '@/tata-letak';
import { tr } from '@/bahasa';
import { KUNCI_SIMPAN } from './simpanan';

/**
 * Slot keluarga (6 gratis sejak pasang, +1 per iklan berhadiah) dan status bebas iklan.
 * Bila MONETISASI_AKTIF mati (default, web, iOS): semua tanpa batas dan modul iklan/pembelian tidak dimuat.
 */
type Alasan = 'orang' | 'pura' | 'slot';

interface Nilai {
  aktif: boolean;
  premium: boolean;
  setPremium: (b: boolean) => void;
  slot: Slot;
  /** Pakai slot untuk kunci ini (gratis bila sudah pernah / masih ada sisa; kalau penuh tawarkan iklan). true = boleh. */
  pakai: (kunci: string, alasan: Exclude<Alasan, 'slot'>) => Promise<boolean>;
  /** Buka 1 slot baru lewat iklan (tombol di meter slot). */
  bukaSlotBaru: () => Promise<void>;
  /** Sambungkan Google Play (status bebas iklan, pembelian). Dipanggil layar Bebas iklan. */
  sambungPlay: () => void;
}

const Ctx = createContext<Nilai | null>(null);
/** Warna slot hadiah iklan = emas palet (#C5A15B). */
const EMAS = '#C5A15B';
const K_PREMIUM = KUNCI_SIMPAN.premium;
const K_SLOT = KUNCI_SIMPAN.slot;

/** Kunci slot otonan tanpa tanggal lahir (dari wewaran): satu orang = indeks pawukon + nama. */
export function kunciWewaran(indeks: number, nama: string): string {
  return `wewaran:${indeks}:${nama.trim().toLowerCase()}`;
}

/** Kunci slot untuk data yang sudah tersimpan (dipakai saat migrasi dan meter slot). */
export function kunciItem(x: ItemMilik): string {
  if (x.jenis === 'odalan') return kunciPura(x.indeks, x.nama);
  return x.lahir ? kunciLahir(x.lahir) : kunciWewaran(x.indeks, x.nama);
}

export function PenyediaPremium({ children }: { children: ReactNode }) {
  const [premium, setPremiumState] = useState(false);
  const [slot, setSlotState] = useState<Slot>(SLOT_KOSONG);
  const ref = useRef(slot);
  ref.current = slot;
  const [gerbang, setGerbang] = useState<{ alasan: Alasan; selesai: (b: boolean) => void } | null>(null);
  const [hadiah, setHadiah] = useState(0);

  const setPremium = useCallback((b: boolean) => {
    setPremiumState(b);
    AsyncStorage.setItem(K_PREMIUM, b ? '1' : '0').catch(() => {});
  }, []);
  const setSlot = useCallback((s: Slot) => {
    ref.current = s;
    setSlotState(s);
    AsyncStorage.setItem(K_SLOT, JSON.stringify(s)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!MONETISASI_AKTIF) return;
    AsyncStorage.multiGet([K_PREMIUM, K_SLOT, KUNCI_SIMPAN.milik])
      .then(([[, p], [, s], [, m]]) => {
        if (p === '1') setPremiumState(true);
        if (s) setSlotState((ref.current = JSON.parse(s)));
        // Pertama kali aktif (update dari versi tanpa iklan): data lama dihitung, tidak ada yang hilang.
        else setSlot(slotAwal((m ? (JSON.parse(m) as ItemMilik[]) : []).map(kunciItem), SLOT_GRATIS));
      })
      .catch(() => {});
    // Sengaja TIDAK menyentuh modul native iklan/pembayaran saat app dibuka (APK 0.1.7 sempat langsung
    // berhenti). Google Play baru disambung saat layar Bebas iklan dibuka (sambungPlay), iklan saat diminta.
  }, [setSlot]);

  const lepasPlay = useRef<(() => void) | null>(null);
  useEffect(() => () => lepasPlay.current?.(), []);
  const sambungPlay = useCallback(() => {
    if (!MONETISASI_AKTIF || lepasPlay.current) return;
    lepasPlay.current = pantauPembelian(
      (p) => setPremium(p),
      () => {},
    );
    cekPremium()
      .then((p) => p !== null && setPremium(p))
      .catch(() => {});
  }, [setPremium]);

  const minta = useCallback(
    (alasan: Alasan) => new Promise<boolean>((selesai) => setGerbang({ alasan, selesai })),
    [],
  );

  const pakai = useCallback(
    async (kunci: string, alasan: Exclude<Alasan, 'slot'>) => {
      const s = ref.current;
      if (!MONETISASI_AKTIF || premium) {
        if (MONETISASI_AKTIF) setSlot(pakaiSlot(s, kunci));
        return true;
      }
      if (sudahDipakai(s, kunci)) return true;
      if (sisaSlot(s, SLOT_GRATIS) > 0) {
        setSlot(pakaiSlot(s, kunci));
        return true;
      }
      if (!(await minta(alasan))) return false;
      setSlot(pakaiSlot(tambahSlot(ref.current), kunci));
      setHadiah((n) => n + 1);
      return true;
    },
    [premium, minta, setSlot],
  );

  const bukaSlotBaru = useCallback(async () => {
    if (!(await minta('slot'))) return;
    setSlot(tambahSlot(ref.current));
    setHadiah((n) => n + 1);
  }, [minta, setSlot]);

  const nilai = useMemo<Nilai>(
    () => ({ aktif: MONETISASI_AKTIF, premium, setPremium, slot, pakai, bukaSlotBaru, sambungPlay }),
    [premium, setPremium, slot, pakai, bukaSlotBaru, sambungPlay],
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
      {hadiah > 0 && <Hadiah key={hadiah} selesai={() => setHadiah(0)} />}
    </Ctx.Provider>
  );
}

export function usePremium() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePremium harus di dalam PenyediaPremium');
  return v;
}

/** Tanpa batas: monetisasi mati atau sudah bebas iklan. */
export function useTanpaBatas() {
  const { aktif, premium } = usePremium();
  return !aktif || premium;
}

/**
 * Otonan seseorang (dari tanggal lahir): hasil baru tampil setelah tombol "Lihat otonan" ditekan,
 * supaya salah ketik tidak menghabiskan slot. Orang yang sama terbuka selamanya.
 */
export function useSlotOrang(lahir: string | null) {
  const { slot, pakai } = usePremium();
  const bebas = useTanpaBatas();
  const kunci = lahir ? kunciLahir(lahir) : null;
  const terbuka = !kunci || bebas || sudahDipakai(slot, kunci);
  const lihat = useCallback(async () => {
    if (kunci) await pakai(kunci, 'orang');
  }, [kunci, pakai]);
  return { terbuka, lihat };
}

/** Kartu pengganti hasil yang belum dibuka. */
export function KartuLihat({ lihat, teks = 'Lihat otonan' }: { lihat: () => void; teks?: string }) {
  const t = useTema();
  const { slot } = usePremium();
  const sisa = sisaSlot(slot, SLOT_GRATIS);
  const total = totalSlot(slot, SLOT_GRATIS);
  return (
    <View style={{ borderWidth: 1, borderColor: t.w.garis3, borderRadius: 16, padding: 14, marginTop: 12, gap: 10 }}>
      <TitikSlot />
      <Pressable
        onPress={lihat}
        accessibilityRole="button"
        style={{ backgroundColor: t.w.amber, borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}
      >
        <Text style={{ color: t.w.gelapTeks, fontSize: t.fs(15), fontWeight: '700' }}>
          {sisa > 0 ? tr(teks) : `▶  ${tr('{teks} (iklan singkat)', { teks: tr(teks) })}`}
        </Text>
      </Pressable>
      <Text style={{ color: t.w.abu, fontSize: t.fs(12.5), textAlign: 'center' }}>
        {sisa > 0
          ? tr('Memakai 1 slot keluarga · sisa {s} dari {n}', { s: sisa, n: total })
          : tr('Slot keluarga penuh. Iklan singkat membuka 1 slot baru.')}
      </Text>
    </View>
  );
}

/** Baris titik kecil: slot terpakai / kosong. */
function TitikSlot() {
  const t = useTema();
  const { slot } = usePremium();
  const total = totalSlot(slot, SLOT_GRATIS);
  const pakai = Math.min(slot.dipakai.length, total);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={{
            width: 9,
            height: 9,
            borderRadius: 5,
            backgroundColor: i < pakai ? (i >= SLOT_GRATIS ? EMAS : t.w.amber) : 'transparent',
            borderWidth: i < pakai ? 0 : 1.5,
            borderColor: t.w.garis3,
          }}
        />
      ))}
    </View>
  );
}

/**
 * Meter "Slot keluarga" di Otonan dan odalan saya: lingkaran berinisial untuk yang tersimpan,
 * titik untuk yang dilihat tanpa disimpan, putus-putus untuk yang kosong, emas = slot dari iklan.
 */
export function MeterSlot() {
  const t = useTema();
  const { slot, bukaSlotBaru, premium, aktif } = usePremium();
  const { daftar } = useMilik();
  const { bukaFitur } = useKalender();
  if (!aktif || premium) return null;
  const total = totalSlot(slot, SLOT_GRATIS);
  const sisa = sisaSlot(slot, SLOT_GRATIS);
  const peta = new Map(daftar.map((x) => [kunciItem(x), x]));
  const isi = slot.dipakai.slice(0, total);
  const ukuran = 38;
  const lingkaran = (i: number, k?: string) => {
    const x = k ? peta.get(k) : undefined;
    const bonus = i >= SLOT_GRATIS;
    const pura = x?.jenis === 'odalan' || k?.startsWith('pura:');
    const warna = pura ? t.w.tilem : t.w.amber;
    return (
      <View
        key={i}
        style={{
          width: ukuran,
          height: ukuran,
          borderRadius: ukuran / 2,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderStyle: k ? 'solid' : 'dashed',
          borderColor: k ? warna : t.w.garis3,
          backgroundColor: k ? (bonus ? EMAS : t.w.garis2) : 'transparent',
        }}
      >
        <Text style={{ color: k ? (bonus ? t.w.gelapTeks : t.w.fg) : t.w.garis3, fontWeight: '700', fontSize: t.fs(14) }}>
          {k ? (x ? x.nama.trim().charAt(0).toUpperCase() || '•' : '•') : '+'}
        </Text>
      </View>
    );
  };
  return (
    <View style={{ gap: 10, marginTop: 10 }}>
      <View style={{ backgroundColor: t.w.kartu, borderRadius: 16, padding: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={{ color: t.w.fg, fontSize: t.fs(15), fontWeight: '700' }}>{tr('Slot keluarga')}</Text>
          <Text style={{ color: t.w.aksenTeks, fontSize: t.fs(15), fontWeight: '700' }}>
            {Math.min(slot.dipakai.length, total)} / {total}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 12 }}>
          {Array.from({ length: total }, (_, i) => lingkaran(i, isi[i]))}
        </View>
        <Text style={{ color: t.w.abu, fontSize: t.fs(12.5), lineHeight: t.fs(18) }}>
          {sisa > 0
            ? tr('Masih {n} slot. Tiap orang atau pura memakai 1 slot, membuka orang yang sama lagi gratis.', { n: sisa })
            : tr('Semua slot terpakai. Tonton iklan singkat untuk membuka slot baru.')}
        </Text>
      </View>
      {sisa === 0 && (
        <Pressable
          onPress={bukaSlotBaru}
          accessibilityRole="button"
          style={{
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: t.w.amber,
            borderRadius: 16,
            padding: 14,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: t.w.amber, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: t.w.gelapTeks, fontSize: 15 }}>▶</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.w.aksenTeks, fontSize: t.fs(15), fontWeight: '700' }}>{tr('Buka slot ke-{n}', { n: total + 1 })}</Text>
            <Text style={{ color: t.w.abu, fontSize: t.fs(12.5), marginTop: 2 }}>{tr('Tonton iklan singkat, slotnya milik Anda selamanya')}</Text>
          </View>
        </Pressable>
      )}
      <Pressable onPress={() => bukaFitur('/fitur/premium', null)} hitSlop={6} accessibilityRole="button">
        <Text style={{ color: t.w.aksenTeks, fontSize: t.fs(13), textAlign: 'center' }}>{tr('Bebas iklan, slot tanpa batas ›')}</Text>
      </Pressable>
    </View>
  );
}

const PESAN: Record<Alasan, string> = {
  orang: 'Tonton satu iklan singkat untuk membuka 1 slot baru dan melihat otonan ini.',
  pura: 'Tonton satu iklan singkat untuk membuka 1 slot baru dan menyimpan pura ini.',
  slot: 'Tonton satu iklan singkat untuk membuka 1 slot baru. Slotnya milik Anda selamanya.',
};

function GerbangIklan({ alasan, tutup }: { alasan: Alasan; tutup: (boleh: boolean) => void }) {
  const t = useTema();
  const { bukaFitur } = useKalender();
  const [muat, setMuat] = useState(false);
  const [info, setInfo] = useState('');
  const tombol = (teks: string, onPress: () => void, utama?: boolean) => (
    <Pressable
      onPress={onPress}
      disabled={muat}
      accessibilityRole="button"
      style={{
        backgroundColor: utama ? t.w.amber : t.w.garis2,
        borderRadius: 14,
        paddingVertical: 13,
        alignItems: 'center',
        opacity: muat && !utama ? 0.5 : 1,
      }}
    >
      {utama && muat ? (
        <ActivityIndicator color={t.w.gelapTeks} />
      ) : (
        <Text style={{ color: utama ? t.w.gelapTeks : t.w.fg, fontSize: t.fs(15), fontWeight: '700' }}>{tr(teks)}</Text>
      )}
    </Pressable>
  );
  return (
    <Modal
      supportedOrientations={[...SEMUA_ORIENTASI]}
      transparent
      animationType="slide"
      onRequestClose={() => {
        if (!muat) tutup(false);
      }}
    >
      <View style={{ flex: 1, backgroundColor: '#000c', justifyContent: 'flex-end' }}>
        <View
          style={{
            backgroundColor: t.w.kartu,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            padding: 20,
            paddingBottom: 30,
            gap: 10,
            width: '100%',
            maxWidth: 520,
            alignSelf: 'center',
          }}
        >
          <TitikSlot />
          <Text style={{ color: t.w.fg, fontSize: t.fs(20), fontWeight: '800', textAlign: 'center', marginTop: 4 }}>
            {tr(alasan === 'slot' ? 'Buka slot baru' : 'Slot keluarga sudah penuh')}
          </Text>
          <Text style={{ color: t.w.abu, fontSize: t.fs(14), lineHeight: t.fs(20), textAlign: 'center', marginBottom: 6 }}>
            {tr(PESAN[alasan])}
          </Text>
          {info ? <Text style={{ color: t.w.minggu, fontSize: t.fs(13), textAlign: 'center' }}>{info}</Text> : null}
          {tombol(
            '▶  Tonton iklan, buka slot',
            async () => {
              setMuat(true);
              setInfo('');
              const h = await tontonIklan().catch(() => 'gagal' as const);
              setMuat(false);
              // Iklan gagal dimuat (tanpa internet / tidak ada iklan): slot tetap diberikan.
              if (h === 'dilewati') setInfo(tr('Iklan ditutup sebelum selesai. Coba lagi.'));
              else tutup(true);
            },
            true,
          )}
          {tombol('Bebas iklan selamanya', () => {
            tutup(false);
            bukaFitur('/fitur/premium', null);
          })}
          <Pressable onPress={() => tutup(false)} disabled={muat} hitSlop={8} style={{ alignItems: 'center', paddingTop: 6 }}>
            <Text style={{ color: t.w.abu, fontSize: t.fs(14) }}>{tr('Nanti saja')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/** Perayaan singkat "+1 slot" (~1,6 dtk), lalu hilang sendiri. */
function Hadiah({ selesai }: { selesai: () => void }) {
  const t = useTema();
  const skala = useRef(new Animated.Value(t.gerak ? 0.3 : 1)).current;
  const pudar = useRef(new Animated.Value(t.gerak ? 0 : 1)).current;
  useEffect(() => {
    if (t.gerak)
      Animated.parallel([
        Animated.spring(skala, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
        Animated.timing(pudar, { toValue: 1, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start();
    const w = setTimeout(() => {
      if (!t.gerak) return selesai();
      Animated.timing(pudar, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => selesai());
    }, 1600);
    return () => clearTimeout(w);
  }, [t.gerak, skala, pudar, selesai]);
  return (
    <Modal transparent animationType="none" onRequestClose={selesai} supportedOrientations={[...SEMUA_ORIENTASI]}>
      <Pressable onPress={selesai} style={{ flex: 1 }}>
        <Animated.View
          style={{ flex: 1, backgroundColor: '#000d', alignItems: 'center', justifyContent: 'center', padding: 28, opacity: pudar }}
        >
          <Animated.View
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: t.w.amber,
              alignItems: 'center',
              justifyContent: 'center',
              transform: [{ scale: skala }],
              shadowColor: t.w.amber,
              shadowOpacity: 0.8,
              shadowRadius: 24,
              elevation: 12,
            }}
          >
            <Text style={{ color: t.w.gelapTeks, fontSize: 32, fontWeight: '800' }}>+1</Text>
          </Animated.View>
          <Text style={{ color: '#F5F1E8', fontSize: t.fs(21), fontWeight: '800', marginTop: 20 }}>{tr('Slot baru terbuka!')}</Text>
          <Text style={{ color: '#8C877B', fontSize: t.fs(14), marginTop: 6, textAlign: 'center' }}>
            {tr('Slot ini milik Anda selamanya.')}
          </Text>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}
