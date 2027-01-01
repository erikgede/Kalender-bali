import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { tr } from '@/bahasa';
import { IkonGaris, PATH } from '@/komponen/Ikon';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, Catatan, JudulBagian, Kelompok, Penggeser, Saklar, Segmen, Tombol } from '@/komponen/ui';
import { izinkanAlarmTepat, statusAlarmTepat, type StatusAlarmTepat } from '@/pengingat/izin';
import { jadwalTersedia, mintaIzin } from '@/sandya/jadwal';
import { NAMA_SESI, SEMUA_SESI, geserJam, type PengaturanSandya, type SesiSandya } from '@/sandya/rencana';
import { daftarkanPemutar } from '@/sandya/pemutar-aktif';
import { REKAMAN } from '@/sandya/rekaman';
import { useKalender } from '@/state/kalender';
import { usePengaturan } from '@/state/pengaturan';
import { useGaya, useTema, type Tema } from '@/tema';
import { SANDYA_TAMPIL } from '@/toko';

const mmss = (d: number) => {
  const s = Math.max(0, Math.floor(d));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default function TriSandya() {
  return SANDYA_TAMPIL ? <Pemutar /> : <Redirect href="/" />;
}

/** Pemutar Puja Tri Sandya dan pengaturan alarm pagi/siang/sore. */
function Pemutar() {
  const p = usePengaturan();
  const { bukaFitur } = useKalender();
  const s = p.triSandya;
  const t = useTema();
  const g = useGaya(buatGaya);
  const { putar: putarParam } = useLocalSearchParams<{ putar?: string }>();
  const ubah = (d: Partial<PengaturanSandya>) => p.ubah({ triSandya: { ...s, ...d } });

  const pemutar = useAudioPlayer(REKAMAN, { updateInterval: 250 });
  const st = useAudioPlayerStatus(pemutar);
  const [volume, setVolume] = useState(s.volume);
  const [geser, setGeser] = useState<number | null>(null);
  const [buka, setBuka] = useState<SesiSandya | null>(null);
  const [ditolak, setDitolak] = useState(false);

  // Android 14+: izin alarm tepat mati sejak dipasang, dan tanpa izin itu alarm boleh digeser sistem beberapa menit.
  // Diperiksa ulang saat kembali dari pengaturan HP; jadwalnya dipasang ulang oleh pantauIzin.
  const [tepat, setTepat] = useState<StatusAlarmTepat>('tidak-perlu');
  useEffect(() => {
    const periksa = () => void statusAlarmTepat().then(setTepat);
    periksa();
    const sub = AppState.addEventListener('change', (a) => a === 'active' && periksa());
    return () => sub.remove();
  }, []);
  const bisaTelat = tepat === 'belum' && SEMUA_SESI.some((k) => s[k].nyala);

  const durasi = st.duration || 0;
  const kini = Math.max(0, Math.min(st.currentTime, durasi || st.currentTime));
  const posisi = geser != null ? geser * durasi : kini;

  // Lengkap = 4 menit. Android menghentikan suara latar setelah ~3 menit kecuali pemutar tampil
  // di layar kunci (layanan latar depan "pemutaran media"), jadi selama diputar kontrolnya dipasang di layar kunci.
  const siapkanSuara = () =>
    Platform.OS === 'web'
      ? Promise.resolve()
      : setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
  const mainkan = () => {
    if (Platform.OS === 'web') return pemutar.play();
    // Layar bisa sudah ditutup saat mode suara siap; pemutarnya sudah dilepas.
    siapkanSuara()
      .then(() => pemutar.play())
      .catch(() => {});
  };
  useEffect(() => {
    siapkanSuara();
    return () => {
      // Efek suara app lain (klik roller) kembali boleh bercampur dengan musik pengguna.
      if (Platform.OS !== 'web') setAudioModeAsync({ shouldPlayInBackground: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    try {
      pemutar.setActiveForLockScreen(st.playing, { title: tr('Puja Tri Sandya'), artist: 'Kalender Bali' });
    } catch {
      // Build tanpa layanan pemutaran latar: tetap putar seperti biasa.
    }
  }, [pemutar, st.playing]);
  useEffect(
    () => () => {
      try {
        if (Platform.OS !== 'web') pemutar.setActiveForLockScreen(false);
      } catch {}
    },
    [pemutar],
  );

  useEffect(() => {
    pemutar.volume = volume;
  }, [pemutar, volume]);

  // Selesai: kembali ke awal.
  useEffect(() => {
    if (st.didJustFinish) pemutar.seekTo(0);
  }, [st.didJustFinish, pemutar]);

  // Dibuka dari notifikasi: langsung putar.
  const sudahOtomatis = useRef(false);
  useEffect(() => {
    if (putarParam === '1' && st.isLoaded && !sudahOtomatis.current) {
      sudahOtomatis.current = true;
      pemutar.seekTo(0);
      mainkan();
    }
  }, [putarParam, st.isLoaded, pemutar]);

  // Alarm berbunyi / notifikasi diketuk saat layar ini sudah terbuka: putar dari awal, kecuali memang sedang diputar.
  const putarDariAlarm = useRef(() => {});
  putarDariAlarm.current = () => {
    if (pemutar.playing) return;
    pemutar.seekTo(0);
    mainkan();
  };
  useEffect(() => daftarkanPemutar(() => putarDariAlarm.current()), []);

  const tekanPutar = () => {
    if (st.playing) return pemutar.pause();
    if (durasi && st.currentTime >= durasi - 0.5) pemutar.seekTo(0);
    mainkan();
  };

  const ubahSesi = async (k: SesiSandya, nyala: boolean) => {
    ubah({ [k]: { ...s[k], nyala } });
    if (nyala && jadwalTersedia) setDitolak(!(await mintaIzin()));
  };

  return (
    <LayarFitur judul="Puja Tri Sandya" sub="Alarm pagi, siang, dan sore" tepiHalus>
      <View style={g.pemutar}>
        <View style={g.atas}>
          <Pressable
            onPress={tekanPutar}
            accessibilityRole="button"
            accessibilityLabel={tr(st.playing ? 'Jeda' : 'Putar')}
            disabled={!st.isLoaded}
            style={({ pressed }) => [g.tombolPutar, (pressed || !st.isLoaded) && { opacity: 0.6 }]}
          >
            <Svg width={26} height={26} viewBox="0 0 24 24">
              <Path d={st.playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'} fill={t.w.gelapTeks} />
            </Svg>
          </Pressable>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={g.judulPemutar}>{tr('Puja Tri Sandya')}</Text>
            <Text style={g.subPemutar}>
              {tr('Lengkap')} · {mmss(durasi)}
            </Text>
          </View>
        </View>
        <Penggeser
          label="Posisi"
          nilai={durasi ? posisi / durasi : 0}
          langkah={0.05}
          ubah={setGeser}
          selesai={(v) => {
            setGeser(null);
            if (durasi) pemutar.seekTo(v * durasi);
          }}
        />
        <View style={g.waktu}>
          <Text style={g.waktuTeks}>{mmss(posisi)}</Text>
          <Text style={g.waktuTeks}>{mmss(durasi)}</Text>
        </View>
        <View style={g.volume}>
          <IkonGaris d={PATH.suara} warna={t.w.abu} ukuran={20} />
          <Penggeser label="Volume" nilai={volume} ubah={setVolume} selesai={(v) => ubah({ volume: v })} />
        </View>
      </View>

      <JudulBagian>Alarm</JudulBagian>
      <Kelompok>
        {SEMUA_SESI.map((k, i) => (
          <View key={k}>
            <Baris
              judul={NAMA_SESI[k]}
              akhir={i === SEMUA_SESI.length - 1 && buka !== k}
              kanan={
                <View style={g.kanan}>
                  <Pressable
                    onPress={() => setBuka(buka === k ? null : k)}
                    accessibilityRole="button"
                    accessibilityLabel={tr('Ubah jam {sesi}', { sesi: tr(NAMA_SESI[k]) })}
                    hitSlop={8}
                    style={[g.jam, buka === k && g.jamAktif]}
                  >
                    <Text style={g.jamTeks}>{s[k].jam}</Text>
                  </Pressable>
                  <Saklar label={NAMA_SESI[k]} nyala={s[k].nyala} ubah={(b) => ubahSesi(k, b)} />
                </View>
              }
            />
            {buka === k && (
              <View style={[g.pengatur, i < SEMUA_SESI.length - 1 && g.garis]}>
                <Langkah teks={tr('Jam')} kurang={() => ubah({ [k]: { ...s[k], jam: geserJam(s[k].jam, -60) } })} tambah={() => ubah({ [k]: { ...s[k], jam: geserJam(s[k].jam, 60) } })} />
                <Langkah teks={tr('Menit')} kurang={() => ubah({ [k]: { ...s[k], jam: geserJam(s[k].jam, -5) } })} tambah={() => ubah({ [k]: { ...s[k], jam: geserJam(s[k].jam, 5) } })} />
              </View>
            )}
          </View>
        ))}
      </Kelompok>
      {ditolak && <Catatan>Izin notifikasi ditolak. Nyalakan notifikasi untuk Kalender Bali di pengaturan HP agar alarm berbunyi.</Catatan>}
      {bisaTelat && (
        <View style={g.telat}>
          <Text style={g.telatJudul}>{tr('Alarm bisa telat beberapa menit')}</Text>
          <Text style={g.telatIsi}>{tr('Android belum mengizinkan alarm tepat waktu. Ketuk Izinkan, lalu nyalakan untuk Kalender Bali.')}</Text>
          <Tombol utama teks="Izinkan" onPress={() => void izinkanAlarmTepat()} />
        </View>
      )}
      {jadwalTersedia && (
        <Kelompok style={{ marginTop: 10 }}>
          <Baris judul="Agar alarm tidak telat" sub="Izin notifikasi dan baterai HP" chevron akhir onPress={() => bukaFitur('/fitur/tepat-waktu', null)} />
        </Kelompok>
      )}

      <JudulBagian>Saat alarm berbunyi</JudulBagian>
      {/* Dua keadaan dipisah: pemilik pernah mengira layar terkunci & terbuka sama-sama memutar lengkap (16 Des). */}
      <View style={g.keadaan}>
        <Text style={g.ket}>
          <Text style={g.ketJudul}>{tr('HP terkunci / aplikasi tertutup:')}</Text>{' '}
          {tr('notifikasi membunyikan "Om, Om, Om" sekitar 11 detik. Ketuk notifikasi untuk memutar Puja Tri Sandya lengkap.')}
        </Text>
        <Text style={g.ket}>
          <Text style={g.ketJudul}>{tr('Kalender Bali sedang terbuka:')}</Text>{' '}
          {tr('Puja Tri Sandya lengkap langsung diputar sampai habis.')}
        </Text>
      </View>

      <JudulBagian>Suara notifikasi</JudulBagian>
      <Kelompok>
        <Baris
          judul="Mode senyap"
          sub="Hanya getar dan notifikasi"
          kanan={<Saklar label="Mode senyap" nyala={s.senyap} ubah={(senyap) => ubah({ senyap })} />}
        />
        <Baris
          judul="Kekerasan suara"
          akhir
          kanan={
            s.senyap ? (
              <Text style={g.redup}>{tr('Senyap')}</Text>
            ) : (
              <Segmen ringkas pilihan={['Pelan', 'Normal'] as const} nilai={s.suara} ubah={(suara) => ubah({ suara })} />
            )
          }
        />
      </Kelompok>
      <Catatan>
        {jadwalTersedia
          ? Platform.OS === 'ios'
            ? 'Volume notifikasi mengikuti volume HP. Batas bunyi notifikasi diatur iPhone, bukan oleh Kalender Bali.'
            : 'Volume notifikasi mengikuti volume HP. Batas bunyi notifikasi diatur Android dan iPhone, bukan oleh Kalender Bali.'
          : 'Pilihan ini sudah disimpan. Alarm akan berbunyi setelah aplikasi dipasang dari Play Store/App Store (versi web ini hanya bisa memutar di halaman).'}
      </Catatan>
    </LayarFitur>
  );
}

function Langkah({ teks, kurang, tambah }: { teks: string; kurang: () => void; tambah: () => void }) {
  const g = useGaya(buatGaya);
  return (
    <View style={g.langkah}>
      <Pressable onPress={kurang} accessibilityRole="button" accessibilityLabel={`${teks} −`} style={g.tombolKecil} hitSlop={6}>
        <Text style={g.tombolKecilTeks}>−</Text>
      </Pressable>
      <Text style={g.langkahTeks}>{teks}</Text>
      <Pressable onPress={tambah} accessibilityRole="button" accessibilityLabel={`${teks} +`} style={g.tombolKecil} hitSlop={6}>
        <Text style={g.tombolKecilTeks}>+</Text>
      </Pressable>
    </View>
  );
}

const buatGaya = (t: Tema) => {
  const w = t.w;
  return StyleSheet.create({
    pemutar: { backgroundColor: w.kartu, borderRadius: 16, padding: 16, marginTop: 12, gap: 6 },
    atas: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 6 },
    tombolPutar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: w.amber,
      alignItems: 'center',
      justifyContent: 'center',
    },
    judulPemutar: { color: w.fg, fontSize: t.fs(17), fontWeight: '700' },
    subPemutar: { color: w.abu, fontSize: t.fs(13) },
    waktu: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
    waktuTeks: { color: w.abu, fontSize: t.fs(12), fontVariant: ['tabular-nums'] },
    volume: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
    kanan: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    jam: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: w.garis2 },
    jamAktif: { borderWidth: 1, borderColor: w.amber },
    jamTeks: { color: w.fg, fontSize: t.fs(16), fontWeight: '600', fontVariant: ['tabular-nums'] },
    pengatur: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10, paddingHorizontal: 14 },
    garis: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: w.garis3 },
    langkah: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    langkahTeks: { color: w.fg2, fontSize: t.fs(14), minWidth: 44, textAlign: 'center' },
    tombolKecil: {
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: w.garis3,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tombolKecilTeks: { color: w.aksenTeks, fontSize: 20, fontWeight: '600', lineHeight: 22 },
    telat: { backgroundColor: w.kartu, borderRadius: 16, borderWidth: 1, borderColor: w.amber, padding: 14, marginTop: 10, gap: 8 },
    telatJudul: { color: w.fg, fontSize: t.fs(15), fontWeight: '700' },
    telatIsi: { color: w.fg2, fontSize: t.fs(14), lineHeight: t.fs(20) },
    ket: { color: w.abu, fontSize: t.fs(12.5), marginTop: 6, marginLeft: 4 },
    ketJudul: { color: w.fg, fontWeight: '600' },
    keadaan: { gap: 2 },
    redup: { color: w.abu, fontSize: t.fs(14) },
  });
};
