import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, Catatan, JudulBagian, Kelompok } from '@/komponen/ui';
import { BATAS } from '@/monetisasi/atur';
import { ambilHarga, beli, kelolaLangganan, pulihkan, type Harga } from '@/monetisasi/beli';
import { bukaPilihanPrivasi, perluPilihanPrivasi } from '@/monetisasi/iklan';
import { usePremium } from '@/state/premium';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

/** Bebas iklan: beli sekali (utama) atau langganan bulanan, pulihkan pembelian, pilihan privasi iklan. */
export default function Premium() {
  const t = useTema();
  const { aktif, premium, setPremium } = usePremium();
  const [harga, setHarga] = useState<Harga>({});
  const [status, setStatus] = useState('');
  const [privasi, setPrivasi] = useState(false);
  useEffect(() => {
    ambilHarga().then(setHarga);
    perluPilihanPrivasi().then(setPrivasi);
  }, []);
  const mulai = (j: 'sekali' | 'bulanan') => {
    setStatus('');
    beli(j).catch((e: Error) => setStatus(tr(e.message)));
  };
  return (
    <LayarFitur judul="Bebas iklan" sub="Semua fitur tetap gratis">
      <View style={{ backgroundColor: t.w.kartu, borderRadius: 14, padding: 16, marginTop: 12 }}>
        <Text style={{ color: t.w.fg, fontSize: t.fs(15), lineHeight: t.fs(23) }}>
          {premium
            ? tr('Terima kasih! Aplikasi Anda sudah bebas iklan. Simpan otonan dan pencarian tanpa batas.')
            : tr(
                'Semua fitur gratis. Gratis tanpa iklan: simpan {s} otonan dan {o} odalan pura, serta {c} pencarian otonan per hari. Lewat dari itu cukup tonton iklan singkat, atau bebas iklan selamanya di bawah ini.',
                { s: BATAS.simpanOtonan, o: BATAS.simpanOdalan, c: BATAS.cariPerHari },
              )}
        </Text>
      </View>
      {!premium && aktif && (
        <>
          <JudulBagian>Pilih paket</JudulBagian>
          <Kelompok>
            <Baris
              judul="Beli sekali, bebas iklan selamanya"
              sub={harga.sekali ?? tr('Harga tampil setelah tersambung ke Google Play')}
              chevron
              onPress={() => mulai('sekali')}
            />
            <Baris
              judul="Langganan bulanan"
              sub={harga.bulanan ? tr('{h} per bulan, bisa berhenti kapan saja', { h: harga.bulanan }) : tr('Bisa berhenti kapan saja')}
              chevron
              akhir
              onPress={() => mulai('bulanan')}
            />
          </Kelompok>
        </>
      )}
      {aktif && (
        <>
          <JudulBagian>Lainnya</JudulBagian>
          <Kelompok>
            <Baris
              judul="Pulihkan pembelian"
              sub="HP baru atau aplikasi dipasang ulang"
              chevron
              akhir={!premium && !privasi}
              onPress={async () => {
                setStatus(tr('Memeriksa…'));
                const p = await pulihkan();
                if (p === null) setStatus(tr('Tidak bisa tersambung ke Google Play. Coba lagi nanti.'));
                else {
                  setPremium(p);
                  setStatus(p ? tr('Pembelian dipulihkan.') : tr('Belum ada pembelian di akun Google ini.'));
                }
              }}
            />
            {premium && <Baris judul="Kelola langganan" chevron akhir={!privasi} onPress={kelolaLangganan} />}
            {privasi && <Baris judul="Pilihan privasi iklan" chevron akhir onPress={bukaPilihanPrivasi} />}
          </Kelompok>
        </>
      )}
      {status ? <Catatan>{status}</Catatan> : null}
      {!aktif && <Catatan>Iklan dan paket bebas iklan hanya ada di aplikasi Android.</Catatan>}
    </LayarFitur>
  );
}
