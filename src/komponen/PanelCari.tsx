import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { PANCAWARA, SAPTAWARA, WUKU, cariRahinan, hitungHari, indeksDari, keKunci, tanggalBerikutnya, type Tanggal } from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { KartuLihat, useSlotOrang } from '@/state/premium';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { BarisTanggal } from './BarisTanggal';
import { BarisChip, Catatan, Chip, IsianTanggal, JudulBagian, Kelompok, Lembar } from './ui';
import { tr } from '@/bahasa';

type Tab = 'Tanggal' | 'Rahinan' | 'Wewaran' | 'Otonan';
const SARAN_RAHINAN = ['Galungan', 'Kuningan', 'Saraswati', 'Pagerwesi', 'Kajeng Kliwon', 'Tumpek', 'Purnama', 'Tilem', 'Nyepi'];

/** Panel Cari: tanggal, rahinan, wewaran ke tanggal, otonan. */
export function PanelCari({ tutup }: { tutup: () => void }) {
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
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {tab === 'Tanggal' && <CariTanggal />}
        {tab === 'Rahinan' && <CariRahinan />}
        {tab === 'Wewaran' && <CariWewaran />}
        {tab === 'Otonan' && <CariOtonan />}
      </ScrollView>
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
  const [q, setQ] = useState('Galungan');
  const hasil = useMemo(() => cariRahinan(q.replace(/Keliwon/gi, 'Kliwon'), hariIni, 6), [q, hariIni]);
  return (
    <>
      <JudulBagian>Nama rahinan</JudulBagian>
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
          paddingHorizontal: 14,
          paddingVertical: 12,
          fontSize: Math.max(16, t.fs(16)),
          marginBottom: 10,
        }}
      />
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

function CariWewaran() {
  const { hariIni } = useKalender();
  const t = useTema();
  const eja = useEja();
  const [sapta, setSapta] = useState(3);
  const [wuku, setWuku] = useState(25);
  const indeks = indeksDari(sapta, wuku);
  const panca = PANCAWARA[(indeks + 1) % 5];
  const hasil = useMemo(() => tanggalBerikutnya(hariIni, indeks, 3), [hariIni, indeks]);
  return (
    <>
      <JudulBagian>Saptawara</JudulBagian>
      <BarisChip gulir>
        {SAPTAWARA.map((x, i) => (
          <Chip key={x} teks={x} aktif={sapta === i} onPress={() => setSapta(i)} />
        ))}
      </BarisChip>
      <JudulBagian>Wuku</JudulBagian>
      <BarisChip gulir>
        {WUKU.map((x, i) => (
          <Chip key={x} teks={`${i + 1}. ${x}`} aktif={wuku === i} onPress={() => setWuku(i)} />
        ))}
      </BarisChip>
      <Text style={{ color: t.w.abu, fontSize: t.fs(13), marginTop: 10, marginLeft: 4 }}>
        {tr('Pancawara mengikuti otomatis:')}{' '}
        <Text style={{ color: t.w.fg, fontWeight: '700' }}>{eja(`${SAPTAWARA[sapta]} ${panca} ${WUKU[wuku]}`)}</Text>
      </Text>
      <JudulBagian>Tanggal berikutnya (tiap 210 hari)</JudulBagian>
      <Kelompok>
        {hasil.map((tg, i) => (
          <BarisTanggal
            key={i}
            tanggal={tg}
            judul={eja(`${SAPTAWARA[sapta]} ${panca} ${WUKU[wuku]}`)}
            sub={`Urip ${hitungHari(tg).pawukon.urip}`}
            akhir={i === hasil.length - 1}
          />
        ))}
      </Kelompok>
    </>
  );
}

function CariOtonan() {
  const { hariIni, bukaFitur } = useKalender();
  const { daftar } = useMilik();
  const t = useTema();
  const eja = useEja();
  const [lahir, setLahir] = useState<Tanggal | null>(null);
  const h = lahir ? hitungHari(lahir) : null;
  const { terbuka, lihat } = useSlotOrang(lahir ? keKunci(lahir) : null);
  const nama = h ? eja(`${h.wewaran[6]} ${h.wewaran[4]} ${h.wuku}`) : '';
  return (
    <>
      <JudulBagian>Tanggal lahir</JudulBagian>
      <Kelompok>
        <IsianTanggal label="Tanggal lahir" nilai={lahir} ubah={setLahir} akhir />
      </Kelompok>
      {h && !terbuka ? (
        <KartuLihat lihat={lihat} />
      ) : h ? (
        <>
          <Text style={{ color: t.w.abu, fontSize: t.fs(13), marginTop: 10, marginLeft: 4 }}>
            {tr('Otonan:')} <Text style={{ color: t.w.fg, fontWeight: '700' }}>{nama}</Text>
          </Text>
          <JudulBagian>Otonan berikutnya</JudulBagian>
          <Kelompok>
            {tanggalBerikutnya(hariIni, h.pawukon.indeks, 3).map((tg, i) => (
              <BarisTanggal key={i} tanggal={tg} judul="Otonan" sub={nama} akhir={i === 2} />
            ))}
          </Kelompok>
        </>
      ) : (
        <Text style={{ color: t.w.abu, fontSize: t.fs(13), marginTop: 10, marginLeft: 4 }}>
          {tr('Isi tanggal lahir untuk melihat otonan.')}
        </Text>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <JudulBagian>Otonan dan odalan saya</JudulBagian>
        <Pressable onPress={() => bukaFitur('/fitur/saya', 'cari')} hitSlop={8} style={{ marginTop: 12 }}>
          <Text style={{ color: t.w.amber, fontSize: t.fs(14) }}>{tr('+ Tambah')}</Text>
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
