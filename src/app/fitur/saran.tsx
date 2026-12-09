import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { useState } from 'react';
import { Linking, Platform, Share, Text, TextInput, View } from 'react-native';
import { LayarFitur } from '@/komponen/LayarFitur';
import { BarisChip, Catatan, Chip, IsianTanggal, IsianTeks, JudulBagian, Kelompok, Segmen, Tombol } from '@/komponen/ui';
import { hitungHari, type Tanggal } from '@/mesin';
import { FORM_LAPORAN, JENIS, linkLaporan, perangkatDariUA } from '@/laporan/form';
import { useKalender } from '@/state/kalender';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

const BAGIAN = ['Wewaran', 'Wuku', 'Rahinan', 'Purnama / Tilem', 'Sasih', 'Lainnya'];
const LAYAR = ['Beranda', 'Mode bulan', 'Cari', 'Pengaturan', 'Menu ☰', 'Lainnya'];
const MODE = ['Tanggal keliru', 'Ada masalah', 'Usulan fitur'] as const;
type Mode = (typeof MODE)[number];

function perangkat(): string {
  const versi = `Kalender Bali v${Constants.expoConfig?.version ?? '?'}`;
  if (Platform.OS === 'web') {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    return `${perangkatDariUA(ua)} · web · ${versi}`;
  }
  return `${Platform.OS === 'ios' ? 'iOS' : 'Android'} ${Platform.Version} · ${versi}`;
}

/**
 * Saran & Laporan. Bila Google Form sudah dipasang (src/laporan/form.ts), tombol utama
 * membuka form yang sudah terisi otomatis; pelapor tinggal menekan Kirim.
 * Bila belum, laporan dikirim lewat lembar Bagikan bawaan HP (bisa pilih WhatsApp).
 */
export default function Saran() {
  const { hariIni } = useKalender();
  const t = useTema();
  const eja = useEja();
  const [mode, setMode] = useState<Mode>('Tanggal keliru');
  const [tgl, setTgl] = useState<Tanggal | null>(hariIni);
  const [bagian, setBagian] = useState('Wewaran');
  const [layar, setLayar] = useState('Beranda');
  const [isi, setIsi] = useState('');
  const [nama, setNama] = useState('');
  const [status, setStatus] = useState('');
  const h = tgl ? hitungHari(tgl) : null;
  const diAplikasi = h
    ? eja(
        `${h.wewaran[6]} ${h.wewaran[4]} ${h.wewaran[2]}, wuku ${h.wuku} · ${h.rahinan.length ? h.rahinan.map((r) => r.nama).join(', ') : 'tanpa rahinan'}`,
      )
    : '';

  const tglTeks = tgl ? `${tgl.hari}/${tgl.bulan}/${tgl.tahun}` : '';
  const teks =
    mode === 'Tanggal keliru'
      ? `Laporan Kalender Bali\nTanggal: ${tglTeks || '-'}\nDi aplikasi: ${diAplikasi}\nBagian keliru: ${bagian}\nSeharusnya: ${isi || '-'}\nNama: ${nama || '-'}`
      : mode === 'Ada masalah'
        ? `Masalah aplikasi Kalender Bali\nLayar: ${layar}\nCerita: ${isi || '-'}\nPerangkat: ${perangkat()}\nNama: ${nama || '-'}`
        : `Usulan fitur Kalender Bali\n${isi || '-'}\nNama: ${nama || '-'}`;

  const kirimForm = () => {
    if (!FORM_LAPORAN) return;
    const url = linkLaporan(FORM_LAPORAN, {
      jenis: mode === 'Tanggal keliru' ? JENIS.tanggal : mode === 'Ada masalah' ? JENIS.masalah : JENIS.usulan,
      cerita: isi,
      tanggal: mode === 'Tanggal keliru' ? tglTeks : '',
      bagian: mode === 'Tanggal keliru' ? bagian : mode === 'Ada masalah' ? layar : '',
      diAplikasi: mode === 'Tanggal keliru' ? diAplikasi : '',
      perangkat: perangkat(),
      kontak: nama,
    });
    Linking.openURL(url)
      .then(() => setStatus(tr('Form terbuka. Tekan Kirim di bagian bawah form. Terima kasih!')))
      .catch(() => setStatus(tr('Form tidak bisa dibuka. Coba salin teksnya.')));
  };

  const kotak = {
    backgroundColor: t.w.kartu,
    color: t.w.fg,
    borderRadius: 12,
    padding: 14,
    minHeight: 90,
    fontSize: Math.max(16, t.fs(15)),
    textAlignVertical: 'top' as const,
  };

  return (
    <LayarFitur judul="Saran & Laporan" sub="Usulkan fitur atau laporkan tanggal keliru">
      <Segmen pilihan={MODE} nilai={mode} ubah={setMode} />
      <Catatan>
        {(mode === 'Tanggal keliru'
          ? tr('Pilih tanggal, tandai bagian yang keliru, lalu tulis yang benar.')
          : mode === 'Ada masalah'
            ? tr('Pilih layar tempat masalah terjadi, lalu ceritakan apa yang Anda lakukan dan apa yang terjadi.')
            : tr('Tulis fitur yang Anda inginkan.')) +
          (FORM_LAPORAN
            ? ' ' + tr('Setelah menekan Kirim laporan, form terbuka sudah terisi; tinggal tekan Kirim di form.')
            : ' ' + tr('Lalu kirim lewat WhatsApp atau aplikasi lain.'))}
      </Catatan>
      {mode === 'Ada masalah' && (
        <>
          <JudulBagian>Di layar mana?</JudulBagian>
          <BarisChip>
            {LAYAR.map((b) => (
              <Chip key={b} teks={b} aktif={layar === b} onPress={() => setLayar(b)} />
            ))}
          </BarisChip>
        </>
      )}
      {mode === 'Tanggal keliru' && (
        <>
          <JudulBagian>Tanggal yang dicek</JudulBagian>
          <Kelompok>
            <IsianTanggal label="Tanggal" nilai={tgl} ubah={setTgl} akhir={!h} />
            {h && (
              <View style={{ paddingHorizontal: 14, paddingVertical: 10 }}>
                <Text style={{ color: t.w.abu, fontSize: t.fs(13) }}>
                  <Text style={{ color: t.w.fg, fontWeight: '700' }}>{tr('Di aplikasi:')} </Text>
                  {diAplikasi}
                </Text>
              </View>
            )}
          </Kelompok>
          <JudulBagian>Bagian yang keliru</JudulBagian>
          <BarisChip>
            {BAGIAN.map((b) => (
              <Chip key={b} teks={b} aktif={bagian === b} onPress={() => setBagian(b)} />
            ))}
          </BarisChip>
        </>
      )}
      <JudulBagian>{mode === 'Tanggal keliru' ? 'Seharusnya' : mode === 'Ada masalah' ? 'Ceritakan' : 'Usulan'}</JudulBagian>
      <TextInput
        value={isi}
        onChangeText={setIsi}
        multiline
        placeholder={
          mode === 'Tanggal keliru'
            ? tr('mis. Tanggal ini seharusnya Purnama Kadasa')
            : mode === 'Ada masalah'
              ? tr('mis. Saya geser ke kiri, tapi tanggal tidak berganti')
              : tr('mis. Pengingat odalan lewat WhatsApp')
        }
        placeholderTextColor={t.w.abuGelap}
        style={kotak}
        accessibilityLabel={tr(mode === 'Tanggal keliru' ? 'Seharusnya' : mode === 'Ada masalah' ? 'Ceritakan' : 'Usulan')}
      />
      <View style={{ height: 10 }} />
      <Kelompok>
        <IsianTeks label="Nama / kontak" nilai={nama} ubah={setNama} contoh="opsional" akhir />
      </Kelompok>
      <View style={{ height: 14 }} />
      {FORM_LAPORAN ? (
        <Tombol utama teks="Kirim laporan" onPress={kirimForm} />
      ) : (
        <Tombol
          utama
          teks="Kirim lewat WhatsApp / aplikasi lain"
          onPress={() =>
            Share.share({ message: teks })
              .then(() => setStatus(tr('Terima kasih! Laporan siap dikirim.')))
              .catch(() => setStatus(tr('Tidak bisa membuka lembar Bagikan di perangkat ini.')))
          }
        />
      )}
      <View style={{ height: 10 }} />
      <Tombol
        teks={mode === 'Usulan fitur' ? 'Salin teks usulan' : 'Salin teks laporan'}
        onPress={() =>
          Clipboard.setStringAsync(teks)
            .then(() => setStatus(tr('Teks tersalin. Tempel di WhatsApp atau email.')))
            .catch(() => setStatus(tr('Gagal menyalin teks di perangkat ini.')))
        }
      />
      {status ? <Text style={{ color: t.w.abu, fontSize: t.fs(13), marginTop: 8, textAlign: 'center' }}>{status}</Text> : null}
    </LayarFitur>
  );
}
