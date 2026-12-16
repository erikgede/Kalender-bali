import { useKalender } from '@/state/kalender';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useGetar } from '@/getar';
import { usePengaturan } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';
import { SEMUA_SESI, type PengaturanSandya } from '@/sandya/rencana';
import { Baris, JudulBagian, Kelompok, Lembar, Saklar, Segmen } from './ui';
import { VERSI } from '@/versi';
import { SakelarKategori } from '@/pengingat/Kategori';

function ringkasSandya(s: PengaturanSandya) {
  const on = SEMUA_SESI.filter((k) => s[k].nyala).map((k) => s[k].jam);
  return on.length ? on.join(' · ') : 'Mati';
}

/**
 * Tombol "Ulang" petunjuk gerakan. Dulu tanpa tanggapan apa pun saat diketuk (temuan uji 16 Des):
 * kini berubah jadi centang kuning "✓ Siap" yang memantul sebentar, lalu kembali jadi "Ulang".
 */
function TombolUlang({ ulang }: { ulang: () => void }) {
  const t = useTema();
  const getar = useGetar();
  const [siap, setSiap] = useState(false);
  const pantul = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!siap) return;
    const w = setTimeout(() => setSiap(false), 2200);
    return () => clearTimeout(w);
  }, [siap]);
  const tekan = () => {
    ulang();
    setSiap(true);
    getar('ketuk');
    if (!t.gerak) return;
    pantul.setValue(0.6);
    Animated.spring(pantul, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
  };
  return (
    <Pressable
      onPress={tekan}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={tr(siap ? 'Petunjuk akan tampil lagi' : 'Ulang')}
      accessibilityLiveRegion="polite"
    >
      {siap ? (
        <Animated.View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 14,
            backgroundColor: t.w.amber,
            transform: [{ scale: pantul }],
          }}
        >
          <View>
            <Text style={{ color: t.w.gelapTeks, fontSize: t.fs(14), fontWeight: '800' }}>✓</Text>
          </View>
          <Text style={{ color: t.w.gelapTeks, fontSize: t.fs(14), fontWeight: '700' }}>{tr('Siap')}</Text>
        </Animated.View>
      ) : (
        <Text style={{ color: t.w.amber, fontSize: t.fs(15), fontWeight: '600', paddingVertical: 4 }}>{tr('Ulang')}</Text>
      )}
    </Pressable>
  );
}

/** Panel Pengaturan mengambang di atas dock. */
export function PanelPengaturan({ tutup }: { tutup: () => void }) {
  const { bukaFitur } = useKalender();
  const p = usePengaturan();
  const t = useTema();
  return (
    <Lembar judul="Pengaturan" tutup={tutup} mengambang>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <JudulBagian>Pengingat</JudulBagian>
        <Kelompok>
          <Baris
            judul="Alarm Tri Sandya"
            sub={ringkasSandya(p.triSandya)}
            chevron
            onPress={() => bukaFitur('/fitur/tri-sandya', 'atur')}
          />
          <SakelarKategori />
          <Baris
            judul="Pilih rahinan & waktu"
            akhir
            chevron
            kanan={<Text style={{ color: t.w.abu, fontSize: t.fs(14) }}>{tr(p.waktuPengingat)}</Text>}
            onPress={() => bukaFitur('/fitur/pengingat', 'atur')}
          />
        </Kelompok>
        {Platform.OS !== 'web' && (
          <Kelompok style={{ marginTop: 10 }}>
            <Baris judul="Agar pengingat tidak telat" chevron akhir onPress={() => bukaFitur('/fitur/tepat-waktu', 'atur')} />
          </Kelompok>
        )}

        <JudulBagian>Kalender</JudulBagian>
        <Kelompok>
          <Baris
            judul="Indikator rahinan"
            sub="Titik kuning di bawah tanggal"
            kanan={
              <Saklar
                label="Indikator rahinan"
                nyala={p.indikatorRahinan}
                ubah={(indikatorRahinan) => p.ubah({ indikatorRahinan })}
              />
            }
          />
          <Baris
            judul="Indikator libur nasional"
            sub="Titik merah, termasuk cuti bersama"
            kanan={
              <Saklar
                label="Indikator libur nasional"
                nyala={p.indikatorLibur}
                ubah={(indikatorLibur) => p.ubah({ indikatorLibur })}
              />
            }
          />
          <Baris
            judul="Ejaan"
            akhir
            kanan={
              <Segmen ringkas pilihan={['Kliwon', 'Keliwon'] as const} nilai={p.ejaan} ubah={(ejaan) => p.ubah({ ejaan })} />
            }
          />
        </Kelompok>

        <JudulBagian>Tampilan</JudulBagian>
        <Kelompok>
          <Baris
            judul="Bahasa"
            kanan={
              <Segmen
                ringkas
                pilihan={['id', 'en'] as const}
                label={(b) => (b === 'id' ? 'Indonesia' : 'English')}
                nilai={p.bahasa}
                ubah={(bahasa) => p.ubah({ bahasa })}
              />
            }
          />
          <Baris
            judul="Tema"
            kanan={<Segmen ringkas pilihan={['Gelap', 'Terang'] as const} nilai={p.tema} ubah={(tema) => p.ubah({ tema })} />}
          />
          <Baris
            judul="Ukuran huruf"
            akhir
            kanan={<Segmen ringkas pilihan={['A', 'A+', 'A++'] as const} nilai={p.huruf} ubah={(huruf) => p.ubah({ huruf })} />}
          />
        </Kelompok>

        <JudulBagian>Gerak, suara & getar</JudulBagian>
        <Kelompok>
          <Baris
            judul="Animasi ring dan jam"
            sub={p.kurangiGerak ? 'Dimatikan oleh pengaturan "Kurangi gerakan" di HP' : undefined}
            kanan={<Saklar label="Animasi ring dan jam" nyala={p.animasi} ubah={(animasi) => p.ubah({ animasi })} />}
          />
          <Baris
            judul="Efek suara"
            sub="Klik roller dan bunyi tersimpan"
            kanan={<Saklar label="Efek suara" nyala={p.efekSuara} ubah={(efekSuara) => p.ubah({ efekSuara })} />}
          />
          <Baris
            judul="Getar halus"
            sub="Roller wewaran dan kartu rahinan"
            kanan={<Saklar label="Getar halus" nyala={p.getarHalus} ubah={(getarHalus) => p.ubah({ getarHalus })} />}
          />
          <Baris
            judul="Tampilkan ulang petunjuk gerakan"
            akhir
            kanan={
              <TombolUlang ulang={() => p.ubah({ petunjukUlang: Date.now() })} />
            }
          />
        </Kelompok>

        <JudulBagian>Data</JudulBagian>
        <Kelompok>
          <Baris
            judul="Ekspor & impor data"
            sub="Pindah HP atau simpan salinan otonan, odalan, dan pengaturan"
            chevron
            akhir
            onPress={() => bukaFitur('/fitur/data', 'atur')}
          />
        </Kelompok>

        <JudulBagian>Info</JudulBagian>
        <Kelompok>
          <Baris
            judul="Kebijakan Privasi"
            sub="Data Anda tetap di HP, tanpa akun dan pelacak"
            chevron
            onPress={() => bukaFitur('/fitur/privasi', 'atur')}
          />
          <Baris
            judul="Tentang aplikasi"
            sub="Kontak dan beri nilai"
            chevron
            akhir
            onPress={() => bukaFitur('/fitur/tentang', 'atur')}
          />
        </Kelompok>
        <Text style={{ marginTop: 14, marginHorizontal: 28, color: t.w.abu, fontSize: t.fs(12) }}>
          Bli Bali · Kalender Bali {tr('Versi')} {VERSI}{process.env.EXPO_PUBLIC_BUILD ? ` · build ${process.env.EXPO_PUBLIC_BUILD}` : ''}
        </Text>
      </ScrollView>
    </Lembar>
  );
}
