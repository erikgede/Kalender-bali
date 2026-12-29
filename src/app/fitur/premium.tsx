import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, Catatan, JudulBagian, Kelompok } from '@/komponen/ui';
import { SLOT_GRATIS } from '@/monetisasi/atur';
import { ambilHarga, beli, kelolaLangganan, pulihkan, type Harga } from '@/monetisasi/beli';
import { bukaPilihanPrivasi, perluPilihanPrivasi } from '@/monetisasi/iklan';
import { usePremium } from '@/state/premium';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

const MANFAAT = ['Slot otonan dan pura tanpa batas', 'Tanpa iklan sama sekali', 'Mendukung pengembang lokal Bali'];

/** Bebas iklan: beli sekali (utama, "Pilihan terbaik") atau langganan bulanan, pulihkan pembelian, pilihan privasi iklan. */
export default function Premium() {
  const t = useTema();
  const { aktif, premium, setPremium, sambungPlay } = usePremium();
  const [harga, setHarga] = useState<Harga>({});
  const [pilih, setPilih] = useState<'sekali' | 'bulanan'>('sekali');
  const [status, setStatus] = useState('');
  const [privasi, setPrivasi] = useState(false);
  useEffect(() => {
    sambungPlay();
    ambilHarga().then(setHarga).catch(() => {});
    perluPilihanPrivasi().then(setPrivasi).catch(() => {});
  }, [sambungPlay]);
  const paket = (j: 'sekali' | 'bulanan', judul: string, nilai: string | undefined, ket: string) => {
    const aktifP = pilih === j;
    return (
      <Pressable
        onPress={() => setPilih(j)}
        accessibilityRole="radio"
        accessibilityState={{ selected: aktifP }}
        style={{
          borderWidth: 1.5,
          borderColor: aktifP ? t.w.amber : t.w.garis3,
          backgroundColor: aktifP ? `${t.w.amber}14` : 'transparent',
          borderRadius: 16,
          padding: 14,
          marginTop: j === 'sekali' ? 14 : 10,
        }}
      >
        {j === 'sekali' && (
          <View style={{ position: 'absolute', top: -10, right: 12, backgroundColor: t.w.amber, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 }}>
            <Text style={{ color: t.w.gelapTeks, fontSize: 11, fontWeight: '700' }}>{tr('PILIHAN TERBAIK')}</Text>
          </View>
        )}
        <Text style={{ color: t.w.fg, fontSize: t.fs(15), fontWeight: '600' }}>{tr(judul)}</Text>
        <Text style={{ color: t.w.fg, fontSize: t.fs(21), fontWeight: '700', marginTop: 4 }}>
          {nilai ?? '…'} <Text style={{ color: t.w.abu, fontSize: t.fs(13), fontWeight: '400' }}>{tr(ket)}</Text>
        </Text>
      </Pressable>
    );
  };
  return (
    <LayarFitur judul="Bebas iklan" sub="Semua fitur tetap gratis">
      {premium ? (
        <View style={{ backgroundColor: t.w.kartu, borderRadius: 14, padding: 16, marginTop: 12 }}>
          <Text style={{ color: t.w.fg, fontSize: t.fs(15), lineHeight: t.fs(23) }}>
            {tr('Terima kasih! Aplikasi Anda sudah bebas iklan dan slot keluarga tanpa batas.')}
          </Text>
        </View>
      ) : (
        <>
          <Text style={{ color: t.w.abu, fontSize: t.fs(13.5), lineHeight: t.fs(20), marginTop: 12 }}>
            {tr('Gratis {n} slot keluarga sejak aplikasi dipasang. Setelah itu tiap iklan singkat membuka 1 slot baru.', { n: SLOT_GRATIS })}
          </Text>
          <View style={{ marginTop: 10, gap: 6 }}>
            {MANFAAT.map((m) => (
              <Text key={m} style={{ color: t.w.fg, fontSize: t.fs(14.5) }}>
                <Text style={{ color: t.w.aksenTeks, fontWeight: '700' }}>✓ </Text>
                {tr(m)}
              </Text>
            ))}
          </View>
          {aktif && (
            <>
              {paket('sekali', 'Beli sekali, selamanya', harga.sekali, 'sekali bayar')}
              {paket('bulanan', 'Langganan bulanan', harga.bulanan, '/ bulan, bisa berhenti kapan saja')}
              <Pressable
                onPress={() => {
                  setStatus('');
                  beli(pilih).catch((e: Error) => setStatus(tr(e.message)));
                }}
                accessibilityRole="button"
                style={{ backgroundColor: t.w.amber, borderRadius: 14, paddingVertical: 13, alignItems: 'center', marginTop: 14 }}
              >
                <Text style={{ color: t.w.gelapTeks, fontSize: t.fs(15), fontWeight: '700' }}>{tr('Lanjut ke Google Play')}</Text>
              </Pressable>
              <Text style={{ color: t.w.abu, fontSize: t.fs(12), textAlign: 'center', marginTop: 10, lineHeight: t.fs(17) }}>
                {tr('Pembayaran lewat Google Play: e-wallet, pulsa, kartu, atau minimarket (tergantung negara).')}
              </Text>
            </>
          )}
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
