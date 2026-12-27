import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { cariRahinan, hitungHari, keKunci, tanggalBerikutnya, type PilihanWewaran, type Tanggal } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { KartuLihat, useSlotOrang } from '@/state/premium';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { BarisTanggal, PilihDiTempat } from './BarisTanggal';
import { HasilWewaran, OtonanDariWewaran, PemilihWewaran, PilihDasarOtonan, queryWewaran } from './PemilihWewaran';
import { BarisChip, Catatan, Chip, IsianTanggal, JudulBagian, Kelompok, Lembar, Tombol } from './ui';
import { TombolX } from './TombolX';
import { GulirPudar } from './TepiPudar';
import { tr } from '@/bahasa';

type Tab = 'Tanggal' | 'Rahinan' | 'Wewaran' | 'Otonan';
const SARAN_RAHINAN = [
  'Galungan',
  'Kuningan',
  'Saraswati',
  'Pagerwesi',
  'Kajeng Kliwon',
  'Tumpek',
  'Purnama',
  'Tilem',
  'Nyepi',
];

/** Panel Cari: tanggal, rahinan, wewaran ke tanggal, otonan. */
export function PanelCari({ tutup }: { tutup: () => void }) {
  const t = useTema();
  const [tab, setTab] = useState<Tab>('Rahinan');
  return (
    <Lembar judul="Cari" tutup={tutup} mengambang>
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
        {(['Tanggal', 'Rahinan', 'Wewaran', 'Otonan'] as const).map((x) => (
          <View key={x} style={{ flex: 1 }}>
            <Chip penuh teks={x} aktif={tab === x} onPress={() => setTab(x)} />
          </View>
        ))}
      </View>
      <PilihDiTempat>
      <GulirPudar warna={t.w.bg} keyboardShouldPersistTaps="handled">
        {tab === 'Tanggal' && <CariTanggal />}
        {tab === 'Rahinan' && <CariRahinan />}
        {tab === 'Wewaran' && <CariWewaran />}
        {tab === 'Otonan' && <CariOtonan />}
      </GulirPudar>
      </PilihDiTempat>
    </Lembar>
  );
}

function CariTanggal() {
  const { hariIni } = useKalender();
  const eja = useEja();
  const [tgl, setTgl] = useState<Tanggal | null>(hariIni);
  const h = tgl ? hitungHari(tgl) : null;
  return (
    <>
      <JudulBagian>Lompat ke tanggal</JudulBagian>
      <Kelompok>
        <IsianTanggal label="Tanggal" nilai={tgl} ubah={setTgl} akhir />
      </Kelompok>
      {h && (
        <>
          <JudulBagian>Hasil</JudulBagian>
          <Kelompok>
            <BarisTanggal
              tanggal={h.tanggal}
              judul={eja(`${h.wewaran[6]} ${h.wewaran[4]} ${h.wuku}`)}
              sub={`Urip ${h.pawukon.urip}${h.rahinan.length ? ' · ' + eja(h.rahinan.map((r) => r.nama).join(', ')) : ''}`}
              akhir
            />
          </Kelompok>
        </>
      )}
    </>
  );
}

function CariRahinan() {
  const { hariIni } = useKalender();
  const t = useTema();
  const eja = useEja();
  const [q, setQ] = useState('');
  const hasil = useMemo(() => cariRahinan(q.replace(/Keliwon/gi, 'Kliwon'), hariIni, 6), [q, hariIni]);
  return (
    <>
      <JudulBagian>Nama rahinan</JudulBagian>
      <View style={{ justifyContent: 'center', marginBottom: 10 }}>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={tr('mis. Galungan')}
        placeholderTextColor={t.w.abuGelap}
        accessibilityLabel={tr('Nama rahinan')}
        style={{
          backgroundColor: t.w.kartu,
          color: t.w.fg,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: t.w.garis3,
          paddingLeft: 14,
          paddingRight: 48,
          paddingVertical: 12,
          fontSize: Math.max(16, t.fs(16)),
        }}
      />
      {q ? <TombolX label="Kosongkan pencarian" ukuran={26} onPress={() => setQ('')} style={{ position: 'absolute', right: 10 }} /> : null}
      </View>
      <BarisChip>
        {SARAN_RAHINAN.map((x) => (
          <Chip key={x} teks={eja(x)} aktif={q === x} onPress={() => setQ(x)} />
        ))}
      </BarisChip>
      <JudulBagian>Tanggal berikutnya</JudulBagian>
      {hasil.length ? (
        <Kelompok>
          {hasil.map(({ hari, nama }, i) => (
            <BarisTanggal
              key={`${nama}${i}`}
              tanggal={hari.tanggal}
              judul={eja(nama)}
              sub={eja(`${hari.wewaran[6]} ${hari.wewaran[4]} ${hari.wuku}`)}
              akhir={i === hasil.length - 1}
            />
          ))}
        </Kelompok>
      ) : (
        <Text style={{ color: t.w.abu, fontSize: t.fs(14), marginLeft: 4 }}>
          {q.trim() ? tr('Tidak ditemukan dalam 3 tahun ke depan.') : tr('Ketik nama rahinan.')}
        </Text>
      )}
    </>
  );
}

/**
 * Tombol simpan di bawah hasil Cari: buka form Otonan/Piodalan dengan wewaran atau tanggal lahir sudah terisi.
 * Panel Cari tetap terbuka di bawah; sesudah disimpan pengguna kembali ke sini.
 */
function TombolSimpan({ otonan, piodalan }: { otonan: string; piodalan?: string }) {
  const { bukaFitur } = useKalender();
  const t = useTema();
  return (
    <View style={{ gap: 6, marginTop: 2 }}>
      <Text style={{ color: t.w.abu, fontSize: t.fs(12.5) }}>{tr('Simpan sebagai')}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Tombol utama teks="+ Otonan" onPress={() => bukaFitur(`/fitur/otonan?${otonan}` as never, 'cari')} />
        </View>
        {piodalan ? (
          <View style={{ flex: 1 }}>
            <Tombol teks="+ Piodalan pura" onPress={() => bukaFitur(`/fitur/piodalan?${piodalan}` as never, 'cari')} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function CariWewaran() {
  // Bawaan: Buda Kliwon Ugu (Pagerwesi). Pancawara kini bisa dipilih juga; yang tidak cocok tampil samar.
  const [pilihan, setPilihan] = useState<PilihanWewaran>({
    sapta: 3,
    panca: 4,
    wuku: 25,
  });
  return (
    <>
      <PemilihWewaran nilai={pilihan} ubah={setPilihan} />
      <HasilWewaran
        nilai={pilihan}
        ubah={setPilihan}
        bawah={(i) => <TombolSimpan otonan={queryWewaran(i)} piodalan={queryWewaran(i)} />}
      />
    </>
  );
}

function CariOtonan() {
  const { hariIni, bukaFitur } = useKalender();
  const { daftar } = useMilik();
  const t = useTema();
  const eja = useEja();
  const [lahir, setLahir] = useState<Tanggal | null>(null);
  const [dariWewaran, setDariWewaran] = useState(false);
  const h = lahir ? hitungHari(lahir) : null;
  const { terbuka, lihat } = useSlotOrang(lahir ? keKunci(lahir) : null);
  const nama = h ? eja(`${h.wewaran[6]} ${h.wewaran[4]} ${h.wuku}`) : '';
  return (
    <>
      <JudulBagian>Saya tahu</JudulBagian>
      <PilihDasarOtonan wewaran={dariWewaran} ubah={setDariWewaran} />
      {dariWewaran ? (
        <OtonanDariWewaran />
      ) : (
        <>
          <JudulBagian>Tanggal lahir</JudulBagian>
          <Kelompok>
            <IsianTanggal label="Tanggal lahir" nilai={lahir} ubah={setLahir} akhir />
          </Kelompok>
          {h && !terbuka ? (
            <KartuLihat lihat={lihat} />
          ) : h ? (
            <>
              <Text
                style={{
                  color: t.w.abu,
                  fontSize: t.fs(13),
                  marginTop: 10,
                  marginLeft: 4,
                }}
              >
                {tr('Otonan:')} <Text style={{ color: t.w.fg, fontWeight: '700' }}>{nama}</Text>
              </Text>
              <JudulBagian>Otonan berikutnya</JudulBagian>
              <Kelompok>
                {tanggalBerikutnya(hariIni, h.pawukon.indeks, 3).map((tg, i) => (
                  <BarisTanggal key={i} tanggal={tg} judul="Otonan" sub={nama} akhir={i === 2} />
                ))}
              </Kelompok>
              <View style={{ height: 10 }} />
              <TombolSimpan otonan={`lahir=${keKunci(lahir!)}`} />
            </>
          ) : (
            <Text
              style={{
                color: t.w.abu,
                fontSize: t.fs(13),
                marginTop: 10,
                marginLeft: 4,
              }}
            >
              {tr('Isi tanggal lahir untuk melihat otonan.')}
            </Text>
          )}
        </>
      )}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <JudulBagian>Otonan dan odalan saya</JudulBagian>
        <Pressable onPress={() => bukaFitur('/fitur/saya', 'cari')} hitSlop={8} style={{ marginTop: 12 }}>
          <Text style={{ color: t.w.aksenTeks, fontSize: t.fs(14) }}>{tr('+ Tambah')}</Text>
        </Pressable>
      </View>
      {daftar.length ? (
        <Kelompok>
          {daftar.map((x, i) => {
            const tg = tanggalBerikutnya(hariIni, x.indeks, 1)[0];
            const hx = hitungHari(tg);
            return (
              <BarisTanggal
                key={x.id}
                tanggal={tg}
                judul={`${x.jenis === 'otonan' ? 'Otonan' : 'Odalan'} ${x.nama}`}
                sub={eja(`${hx.wewaran[6]} ${hx.wewaran[4]} ${hx.wuku}`)}
                akhir={i === daftar.length - 1}
              />
            );
          })}
        </Kelompok>
      ) : (
        <Catatan>Belum ada yang disimpan. Ketuk + Tambah untuk menyimpan otonan atau piodalan.</Catatan>
      )}
    </>
  );
}
