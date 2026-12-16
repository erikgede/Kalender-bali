import { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { tr } from '@/bahasa';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, Catatan, JudulBagian, Kelompok, Tombol } from '@/komponen/ui';
import {
  bukaInfoAplikasi,
  bukaPengaturanBaterai,
  izinkanAlarmTepat,
  izinkanNotifikasi,
  kirimUji,
  merekHp,
  statusAlarmTepat,
  statusNotifikasi,
  tepatWaktuTersedia,
  type StatusAlarmTepat,
  type StatusIzin,
} from '@/pengingat/izin';
import { LANGKAH_MEREK, NAMA_MEREK, urutkanMerek, type Merek } from '@/pengingat/tepat-waktu';
import { useGaya, useTema, type Tema } from '@/tema';

/**
 * "Agar pengingat tidak telat": HP Xiaomi/OPPO/vivo/Samsung/Infinix sering menunda atau mematikan
 * notifikasi terjadwal untuk menghemat baterai. Layar ini memeriksa izin dan membuka pengaturan yang tepat.
 */
export default function TepatWaktu() {
  const g = useGaya(buatGaya);
  const merek = merekHp();
  const [notif, setNotif] = useState<StatusIzin | null>(null);
  const [tepat, setTepat] = useState<StatusAlarmTepat | null>(null);
  const [lain, setLain] = useState(false);
  const [uji, setUji] = useState<'kirim' | 'gagal' | null>(null);

  const periksa = useCallback(() => {
    if (!tepatWaktuTersedia) return;
    statusNotifikasi().then(setNotif).catch(() => {});
    statusAlarmTepat().then(setTepat).catch(() => {});
  }, []);

  // Periksa ulang saat kembali dari pengaturan HP.
  useEffect(() => {
    periksa();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && periksa());
    return () => sub.remove();
  }, [periksa]);

  const ujiSekarang = async () => setUji((await kirimUji(60)) ? 'kirim' : 'gagal');

  if (!tepatWaktuTersedia)
    return (
      <LayarFitur judul="Agar pengingat tidak telat" sub="Izin notifikasi dan baterai">
        <Catatan>Pengingat dan alarm Tri Sandya hanya berjalan di aplikasi Android dan iPhone. Buka layar ini di aplikasi untuk memeriksa pengaturan HP Anda.</Catatan>
      </LayarFitur>
    );

  const daftarMerek = merek ? urutkanMerek(merek) : [];

  return (
    <LayarFitur judul="Agar pengingat tidak telat" sub="Izin notifikasi dan baterai">
      <Text style={g.pembuka}>
        {tr(
          Platform.OS === 'android'
            ? 'Banyak HP Android menunda atau mematikan notifikasi untuk menghemat baterai. Periksa tiga hal ini supaya pengingat rahinan dan alarm Tri Sandya datang tepat waktu.'
            : 'Di iPhone cukup izinkan notifikasi. Pastikan juga Fokus atau Jangan Ganggu tidak menyembunyikan notifikasi Kalender Bali.',
        )}
      </Text>

      <JudulBagian>Periksa</JudulBagian>
      <Kelompok>
        <BarisStatus
          judul="Notifikasi"
          sub={notif === 'ya' ? 'Diizinkan' : notif === 'tolak' ? 'Ditolak, izinkan di pengaturan HP' : 'Belum diizinkan'}
          beres={notif === 'ya'}
          aksi={notif === 'ya' ? undefined : 'Izinkan'}
          tekan={() => izinkanNotifikasi().then(periksa)}
          akhir={Platform.OS !== 'android'}
        />
        {Platform.OS === 'android' && tepat !== 'tidak-perlu' && (
          <BarisStatus
            judul="Alarm & pengingat tepat waktu"
            sub={tepat === 'ya' ? 'Diizinkan' : 'Belum diizinkan, notifikasi bisa telat beberapa menit'}
            beres={tepat === 'ya'}
            aksi={tepat === 'ya' ? undefined : 'Izinkan'}
            tekan={() => izinkanAlarmTepat().then(periksa)}
          />
        )}
        {Platform.OS === 'android' && (
          <BarisStatus
            judul="Baterai tanpa batasan"
            sub="Tidak bisa dicek otomatis. Pilih Kalender Bali, lalu Tidak dibatasi / Izinkan"
            beres={null}
            aksi="Buka"
            tekan={bukaPengaturanBaterai}
            akhir
          />
        )}
      </Kelompok>

      {merek && (
        <>
          <JudulBagian>{tr('Langkah untuk HP {merek}', { merek: tr(NAMA_MEREK[merek]) })}</JudulBagian>
          <LangkahMerek m={merek} />
          <View style={{ marginTop: 10 }}>
            <Tombol teks="Buka info aplikasi" onPress={bukaInfoAplikasi} />
          </View>
          <Pressable onPress={() => setLain(!lain)} accessibilityRole="button" style={g.lain} hitSlop={6}>
            <Text style={g.lainTeks}>{tr(lain ? 'Sembunyikan merek lain' : 'Bukan merek ini? Lihat merek lain')}</Text>
          </Pressable>
          {lain &&
            daftarMerek.slice(1).map((m) => (
              <View key={m}>
                <JudulBagian>{NAMA_MEREK[m]}</JudulBagian>
                <LangkahMerek m={m} />
              </View>
            ))}
        </>
      )}

      <JudulBagian>Coba sekarang</JudulBagian>
      <Tombol utama teks="Kirim notifikasi uji 1 menit lagi" onPress={ujiSekarang} />
      {uji === 'kirim' && (
        <Catatan>Kunci HP dan tunggu 1 menit. Kalau notifikasi datang tepat, pengingat Anda aman. Kalau telat atau tidak muncul, ulangi langkah di atas.</Catatan>
      )}
      {uji === 'gagal' && <Catatan>Izinkan notifikasi dulu, lalu coba lagi.</Catatan>}
      {Platform.OS === 'android' && <Catatan>Nama menu bisa sedikit berbeda, tergantung versi Android dan merek HP.</Catatan>}
    </LayarFitur>
  );
}

function BarisStatus({
  judul,
  sub,
  beres,
  aksi,
  tekan,
  akhir,
}: {
  judul: string;
  sub: string;
  /** null = tidak bisa diperiksa otomatis. */
  beres?: boolean | null;
  aksi?: string;
  tekan: () => void;
  akhir?: boolean;
}) {
  const g = useGaya(buatGaya);
  return (
    <Baris
      judul={judul}
      sub={sub}
      akhir={akhir}
      kiri={<Text style={[g.tanda, beres ? g.tandaBeres : g.tandaBelum]}>{beres ? '✓' : beres === null ? 'i' : '!'}</Text>}
      kanan={
        aksi ? (
          <Pressable onPress={tekan} accessibilityRole="button" accessibilityLabel={`${tr(aksi)} ${tr(judul)}`} style={g.aksi} hitSlop={6}>
            <Text style={g.aksiTeks}>{tr(aksi)}</Text>
          </Pressable>
        ) : undefined
      }
    />
  );
}

function LangkahMerek({ m }: { m: Merek }) {
  const g = useGaya(buatGaya);
  return (
    <Kelompok>
      {LANGKAH_MEREK[m].map((l, i) => (
        <View key={l} style={[g.langkah, i < LANGKAH_MEREK[m].length - 1 && g.garis]}>
          <Text style={g.nomor}>{i + 1}</Text>
          <Text style={g.langkahTeks}>{tr(l)}</Text>
        </View>
      ))}
    </Kelompok>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    pembuka: { color: w.fg2, fontSize: t.fs(14), lineHeight: t.fs(20), marginTop: 8 },
    tanda: { width: 24, height: 24, borderRadius: 12, textAlign: 'center', lineHeight: 24, fontSize: t.fs(13), fontWeight: '800', overflow: 'hidden' },
    tandaBeres: { backgroundColor: w.amber, color: w.gelapTeks },
    tandaBelum: { backgroundColor: w.garis3, color: w.fg },
    aksi: { borderRadius: 99, borderWidth: 1, borderColor: w.amber, paddingHorizontal: 14, paddingVertical: 6 },
    aksiTeks: { color: w.amber, fontSize: t.fs(14), fontWeight: '600' },
    langkah: { flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingVertical: 11 },
    garis: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: w.garis3 },
    nomor: { color: w.amber, fontSize: t.fs(15), fontWeight: '700', width: 16 },
    langkahTeks: { flex: 1, color: w.fg, fontSize: t.fs(14.5), lineHeight: t.fs(20) },
    lain: { paddingVertical: 12, alignItems: 'center' },
    lainTeks: { color: w.amber, fontSize: t.fs(14) },
  });
};
