import { useKalender } from '@/state/kalender';
import { Pressable, ScrollView, Text } from 'react-native';
import { usePengaturan } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';
import { SEMUA_SESI, type PengaturanSandya } from '@/sandya/rencana';
import { Baris, JudulBagian, Kelompok, Lembar, Saklar, Segmen } from './ui';
import { VERSI } from '@/versi';

function ringkasSandya(s: PengaturanSandya) {
  const on = SEMUA_SESI.filter((k) => s[k].nyala).map((k) => s[k].jam);
  return on.length ? on.join(' · ') : 'Mati';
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
          <Baris
            judul="Notifikasi rahinan"
            kanan={<Saklar label="Notifikasi rahinan" nyala={p.notifikasi} ubah={(notifikasi) => p.ubah({ notifikasi })} />}
          />
          <Baris
            judul="Pengingat per rahinan"
            akhir
            chevron
            kanan={<Text style={{ color: t.w.abu, fontSize: t.fs(14) }}>{tr(p.waktuPengingat)}</Text>}
            onPress={() => bukaFitur('/fitur/pengingat', 'atur')}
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
            kanan={<Segmen ringkas pilihan={['A', 'A+', 'A++'] as const} nilai={p.huruf} ubah={(huruf) => p.ubah({ huruf })} />}
          />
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
              <Pressable onPress={() => p.ubah({ petunjukUlang: Date.now() })} hitSlop={8} accessibilityRole="button">
                <Text style={{ color: t.w.amber, fontSize: t.fs(15), fontWeight: '600' }}>{tr('Ulang')}</Text>
              </Pressable>
            }
          />
        </Kelompok>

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
