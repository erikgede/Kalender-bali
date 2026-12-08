import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Share, Text, TextInput, View } from 'react-native';
import { LayarFitur } from '@/komponen/LayarFitur';
import { BarisChip, Catatan, Chip, IsianTanggal, IsianTeks, JudulBagian, Kelompok, Segmen, Tombol } from '@/komponen/ui';
import { hitungHari, type Tanggal } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

const BAGIAN = ['Wewaran', 'Wuku', 'Rahinan', 'Purnama / Tilem', 'Sasih', 'Lainnya'];

/**
 * Saran & Laporan. Nomor WhatsApp resmi belum dipasang (dicabut sampai peluncuran),
 * jadi laporan dikirim lewat lembar Bagikan bawaan HP (bisa pilih WhatsApp).
 */
export default function Saran() {
  const { hariIni } = useKalender();
  const t = useTema();
  const eja = useEja();
  const [mode, setMode] = useState<'Laporkan tanggal' | 'Usulkan fitur'>('Laporkan tanggal');
  const [tgl, setTgl] = useState<Tanggal | null>(hariIni);
  const [bagian, setBagian] = useState('Wewaran');
  const [isi, setIsi] = useState('');
  const [nama, setNama] = useState('');
  const [status, setStatus] = useState('');
  const h = tgl ? hitungHari(tgl) : null;
  const diAplikasi = h
    ? eja(
        `${h.wewaran[6]} ${h.wewaran[4]} ${h.wewaran[2]}, wuku ${h.wuku} · ${h.rahinan.length ? h.rahinan.map((r) => r.nama).join(', ') : 'tanpa rahinan'}`,
      )
    : '';

  const teks =
    mode === 'Laporkan tanggal'
      ? `Laporan Kalender Bali\nTanggal: ${tgl ? `${tgl.hari}/${tgl.bulan}/${tgl.tahun}` : '-'}\nDi aplikasi: ${diAplikasi}\nBagian keliru: ${bagian}\nSeharusnya: ${isi || '-'}\nNama: ${nama || '-'}`
      : `Usulan fitur Kalender Bali\n${isi || '-'}\nNama: ${nama || '-'}`;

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
      <Segmen pilihan={['Laporkan tanggal', 'Usulkan fitur'] as const} nilai={mode} ubah={setMode} />
      <Catatan>
        {mode === 'Laporkan tanggal'
          ? tr('Pilih tanggal, tandai bagian yang keliru, tulis yang benar, lalu kirim lewat WhatsApp atau aplikasi lain.')
          : tr('Tulis fitur yang Anda inginkan, lalu kirim lewat WhatsApp atau aplikasi lain.')}
      </Catatan>
      {mode === 'Laporkan tanggal' && (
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
      <JudulBagian>{mode === 'Laporkan tanggal' ? 'Seharusnya' : 'Usulan'}</JudulBagian>
      <TextInput
        value={isi}
        onChangeText={setIsi}
        multiline
        placeholder={
          mode === 'Laporkan tanggal'
            ? tr('mis. Tanggal ini seharusnya Purnama Kadasa')
            : tr('mis. Pengingat odalan lewat WhatsApp')
        }
        placeholderTextColor={t.w.abuGelap}
        style={kotak}
        accessibilityLabel={mode === 'Laporkan tanggal' ? tr('Seharusnya') : tr('Usulan')}
      />
      <View style={{ height: 10 }} />
      <Kelompok>
        <IsianTeks label="Nama" nilai={nama} ubah={setNama} contoh="opsional" akhir />
      </Kelompok>
      <View style={{ height: 14 }} />
      <Tombol
        utama
        teks="Kirim lewat WhatsApp / aplikasi lain"
        onPress={() =>
          Share.share({ message: teks })
            .then(() => setStatus(tr('Terima kasih! Laporan siap dikirim.')))
            .catch(() => setStatus(tr('Tidak bisa membuka lembar Bagikan di perangkat ini.')))
        }
      />
      <View style={{ height: 10 }} />
      <Tombol
        teks={mode === 'Laporkan tanggal' ? 'Salin teks laporan' : 'Salin teks usulan'}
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
