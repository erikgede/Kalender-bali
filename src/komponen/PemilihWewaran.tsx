import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Keyboard, Pressable, Text, View } from 'react-native';
import {
  PANCAWARA,
  SAPTAWARA,
  WUKU,
  hariDalamMinggu,
  hitungHari,
  indeksCocok,
  keKunci,
  nomorHari,
  samaTanggal,
  tanggalBerikutnya,
  tanggalDalamTahun,
  type PilihanWewaran,
  type Tanggal,
} from '@/mesin';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { kunciItem, usePremium } from '@/state/premium';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { BarisTanggal } from './BarisTanggal';
import { Chip, IsianTeks, JudulBagian, Kelompok, Tombol } from './ui';
import { KolomRoller, WadahRoller } from './RollerWewaran';
import { Muncul } from './Muncul';
import { namaBulan, namaHari, tr } from '@/bahasa';
import { LAMA_SELESAI, TandaSelesai } from '@/komponen/TandaSelesai';

export const PILIHAN_KOSONG: PilihanWewaran = {
  sapta: null,
  panca: null,
  wuku: null,
};
type Kolom = keyof PilihanWewaran;

/**
 * Pilih wewaran kelahiran (Saptawara, Pancawara, Wuku) untuk orang yang tidak tahu tanggal lahirnya.
 * Tiga roller berjajar; baris "—" = tidak tahu. Boleh hanya sebagian; pilihan yang tidak cocok tampil samar.
 * Memilih yang samar tetap boleh: pilihan lain yang bertentangan dikosongkan.
 */
export function PemilihWewaran({
  nilai,
  ubah,
  judul = 'Wewaran yang diketahui',
}: {
  nilai: PilihanWewaran;
  ubah: (p: PilihanWewaran) => void;
  judul?: string;
}) {
  const t = useTema();
  const eja = useEja();
  const cocok = (k: Kolom, v: number) => indeksCocok({ ...nilai, [k]: v }).length > 0;
  // Bila hanya satu hari pawukon yang cocok, tampilkan ketiganya menyala (mis. Pancawara terisi otomatis).
  const calon = indeksCocok(nilai);
  const tunggal = calon.length === 1 ? calon[0] : null;
  const efektif: PilihanWewaran =
    tunggal === null
      ? nilai
      : {
          sapta: tunggal % 7,
          panca: (tunggal + 1) % 5,
          wuku: Math.floor(tunggal / 7),
        };

  // Roller berhenti di v (null = "—"). Bila bertentangan dengan pilihan lain, pilihan lain dikosongkan.
  const atur = (k: Kolom, v: number | null) => {
    let baru = { ...nilai, [k]: v };
    if (v !== null && !indeksCocok(baru).length) {
      // Utamakan wuku yang dikosongkan, lalu pancawara (biasanya ikut otomatis), lalu saptawara.
      for (const lain of ['wuku', 'panca', 'sapta'] as Kolom[]) {
        if (lain === k) continue;
        baru = { ...baru, [lain]: null };
        if (indeksCocok(baru).length) break;
      }
    }
    if (baru.sapta === nilai.sapta && baru.panca === nilai.panca && baru.wuku === nilai.wuku) return;
    ubah(baru);
  };

  const kolom = (urutan: number, k: Kolom, judul: string, nama: readonly string[], lebar: number, nomor?: boolean) => (
    <KolomRoller
      urutan={urutan}
      judul={judul}
      lebar={lebar}
      pilihan={nama.map((x, i) => eja(nomor ? `${i + 1}. ${x}` : x))}
      nilai={efektif[k]}
      ubah={(v) => atur(k, v)}
      redup={(i) => !cocok(k, i)}
    />
  );

  return (
    <>
      <JudulBagian>{judul}</JudulBagian>
      <WadahRoller
        judul={[
          ['Saptawara', 1],
          ['Pancawara', 1],
          ['Wuku', 1.35],
        ]}
      >
        {kolom(0, 'sapta', 'Saptawara', SAPTAWARA, 1)}
        {kolom(1, 'panca', 'Pancawara', PANCAWARA, 1)}
        {kolom(2, 'wuku', 'Wuku', WUKU, 1.35, true)}
      </WadahRoller>
      {/* Redesain 18 Des: wuku yang cocok dijajarkan sebagai chip (ketuk = pilih), bila wuku belum dipilih. */}
      {nilai.wuku === null && calon.length > 1 && calon.length <= 6 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          <Text style={{ color: t.w.abu, fontSize: t.fs(12), alignSelf: 'center', marginLeft: 4 }}>
            {tr('Wuku cocok')}
          </Text>
          {calon.map((i) => (
            <Pressable
              key={i}
              onPress={() => atur('wuku', Math.floor(i / 7))}
              accessibilityRole="button"
              style={({ pressed }) => ({
                borderWidth: 1,
                borderColor: t.w.kuning,
                borderRadius: 99,
                paddingHorizontal: 10,
                paddingVertical: 5,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Text style={{ color: t.w.fg, fontSize: t.fs(12.5), fontWeight: '600' }}>
                {eja(`${Math.floor(i / 7) + 1}. ${WUKU[Math.floor(i / 7)]}`)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      <Text
        style={{
          color: t.w.abu,
          fontSize: t.fs(12.5),
          marginTop: 8,
          marginLeft: 4,
        }}
      >
        {tr('Putar tiap roller. Baris “—” = tidak tahu. Pilihan yang redup tidak cocok, yang bertitik kuning cocok.')}
      </Text>
    </>
  );
}

const namaIndeks = (i: number) => `${SAPTAWARA[i % 7]} ${PANCAWARA[(i + 1) % 5]} ${WUKU[Math.floor(i / 7)]}`;

/**
 * Hasil dari pilihan wewaran:
 * - satu hari pawukon cocok: 3 tanggal berikutnya (+ `bawah`, mis. tombol Simpan);
 * - wuku belum dipilih (2–6 kemungkinan): tiap kemungkinan dengan tanggal terdekat, ketuk untuk memilih wukunya;
 * - lainnya: petunjuk apa yang perlu dipilih.
 */
export function HasilWewaran(props: PropsHasil) {
  // Hasil baru masuk dengan gerak ease-out setiap kali kemungkinan berubah.
  return (
    <Muncul key={indeksCocok(props.nilai).join(',')}>
      <IsiHasilWewaran {...props} />
    </Muncul>
  );
}

interface PropsHasil {
  nilai: PilihanWewaran;
  ubah: (p: PilihanWewaran) => void;
  /** Judul baris tanggal; bawaan = nama wewaran. */
  judul?: string;
  bawah?: (indeks: number) => ReactNode;
}

function IsiHasilWewaran({
  nilai,
  ubah,
  judul,
  bawah,
}: PropsHasil) {
  const { hariIni } = useKalender();
  const t = useTema();
  const eja = useEja();
  const calon = useMemo(() => indeksCocok(nilai), [nilai]);
  const petunjuk = (s: string) => (
    <Text
      style={{
        color: t.w.abu,
        fontSize: t.fs(14),
        textAlign: 'center',
        marginVertical: 18,
      }}
    >
      {tr(s)}
    </Text>
  );
  if (calon.length === 1) {
    const nama = eja(namaIndeks(calon[0]));
    return (
      <View
        style={{
          borderWidth: 1,
          borderColor: t.w.amber,
          borderRadius: 14,
          padding: 12,
          marginTop: 14,
          gap: 8,
        }}
      >
        <Text style={{ color: t.w.abu, fontSize: t.fs(12.5) }}>{tr('Tanggal berikutnya (tiap 210 hari)')}</Text>
        <Text style={{ color: t.w.fg, fontSize: t.fs(18), fontWeight: '700' }}>{nama}</Text>
        <Kelompok>
          {tanggalBerikutnya(hariIni, calon[0], 3).map((tg, i) => (
            <BarisTanggal
              key={i}
              tanggal={tg}
              judul={judul ?? nama}
              sub={`Urip ${hitungHari(tg).pawukon.urip}`}
              akhir={i === 2}
            />
          ))}
        </Kelompok>
        {bawah?.(calon[0])}
      </View>
    );
  }
  if (!calon.length) return petunjuk('Kombinasi ini tidak ada. Ubah salah satu pilihan.');
  if (nilai.wuku === null && calon.length <= 6) {
    // Tahu Saptawara + Pancawara saja: 6 kemungkinan dalam satu pawukon, diurutkan dari yang terdekat.
    const n0 = nomorHari(hariIni);
    const daftar = calon
      .map((i) => ({ i, tg: tanggalBerikutnya(hariIni, i, 1)[0] }))
      .sort((a, b) => nomorHari(a.tg) - nomorHari(b.tg) || a.i - b.i);
    return (
      <>
        <JudulBagian>Wuku belum dipilih</JudulBagian>
        <Text
          style={{
            color: t.w.abu,
            fontSize: t.fs(13),
            marginBottom: 8,
            marginLeft: 4,
          }}
        >
          {tr('Ada {n} kemungkinan tiap 210 hari. Ketuk wuku yang benar:', {
            n: daftar.length,
          })}
        </Text>
        <Kelompok>
          {daftar.map(({ i, tg }, k) => (
            <BarisTanggal
              key={i}
              tanggal={tg}
              judul={eja(namaIndeks(i))}
              sub={`${tr('Wuku')} ${Math.floor(i / 7) + 1}`}
              akhir={k === daftar.length - 1}
              onPress={() =>
                ubah({
                  sapta: i % 7,
                  panca: (i + 1) % 5,
                  wuku: Math.floor(i / 7),
                })
              }
              kanan={nomorHari(tg) === n0 ? tr('hari ini') : undefined}
            />
          ))}
        </Kelompok>
      </>
    );
  }
  if (nilai.sapta === null && nilai.panca === null && nilai.wuku === null) return petunjuk('Pilih wewaran kelahiran.');
  return petunjuk('Pilih juga Saptawara dan Pancawara, atau Wuku.');
}

/**
 * Otonan untuk yang tidak tahu tanggal lahir: nama + wewaran kelahiran, lalu simpan ke Otonan saya.
 * Bila tahun lahir diisi, tampil tanggal lahir Masehi yang cocok (1–2 per tahun bila wuku diketahui).
 */
const DAFTAR_TAHUN = Array.from({ length: new Date().getFullYear() - 1900 + 1 }, (_, i) => new Date().getFullYear() - i);

export function OtonanDariWewaran({ selesai, awal }: { selesai?: () => void; awal?: PilihanWewaran }) {
  const { tambah } = useMilik();
  const { pakai } = usePremium();
  const t = useTema();
  const eja = useEja();
  const [nama, setNama] = useState('');
  const [pilihan, setPilihan] = useState<PilihanWewaran>(awal ?? PILIHAN_KOSONG);
  // Tahun lahir lewat roller (pemilik 18 Des): terbaru di atas; '—' = tidak tahu.
  const [tahunIdx, setTahunIdx] = useState<number | null>(null);
  const [lahir, setLahir] = useState<Tanggal | null>(null);
  const [tersimpan, setTersimpan] = useState(false);
  useEffect(() => {
    if (!tersimpan || !selesai) return;
    const w = setTimeout(selesai, LAMA_SELESAI);
    return () => clearTimeout(w);
  }, [tersimpan, selesai]);
  const ubah = (p: PilihanWewaran) => {
    setPilihan(p);
    setTersimpan(false);
  };
  const calon = useMemo(() => indeksCocok(pilihan), [pilihan]);
  const tahun = tahunIdx === null ? null : DAFTAR_TAHUN[tahunIdx];
  // Wewaran baru saja lengkap (satu kemungkinan) dan tahun belum dipilih: roller tahun berputar sendiri sebentar.
  const [pamer, setPamer] = useState(0);
  const [pamerKe, setPamerKe] = useState(0);
  const lengkapSebelum = useRef(calon.length === 1);
  useEffect(() => {
    const lengkap = calon.length === 1;
    if (lengkap && !lengkapSebelum.current && tahunIdx === null) {
      // Berhenti di tahun acak (usia 15–60 tahun), pengguna menggeser sendiri ke tahun yang tepat.
      setPamerKe(Math.min(DAFTAR_TAHUN.length - 1, 15 + Math.floor(Math.random() * 46)));
      setPamer((n) => n + 1);
    }
    lengkapSebelum.current = lengkap;
  }, [calon]);
  const tahunSah = tahun !== null;
  // Tiap baris roller: tahun + tanggal yang cocok dengan wewaran (wewaran berulang tiap 210 hari, jadi tiap tahun
  // ada 1–2 tanggal bila wewaran lengkap; bila belum lengkap cukup jumlahnya).
  const barisTahun = useMemo(() => {
    if (calon.length < 1 || calon.length > 6) return DAFTAR_TAHUN.map(String);
    return DAFTAR_TAHUN.map((th) => {
      const tg = tanggalDalamTahun(th, calon);
      if (calon.length > 1) return `${th} · ${tr('{n} tanggal', { n: tg.length })}`;
      return `${th} · ${tg.map((x) => `${x.hari} ${namaBulan(x.bulan - 1).slice(0, 3)}`).join(', ')}`;
    });
  }, [calon]);
  const kemungkinan = useMemo(
    () => (tahunSah && calon.length >= 1 && calon.length <= 6 ? tanggalDalamTahun(tahun!, calon) : []),
    [tahunSah, tahun, calon],
  );
  // Tanggal lahir terpilih hanya berlaku selama masih termasuk kemungkinan.
  const lahirSah = lahir && kemungkinan.some((x) => samaTanggal(x, lahir)) ? lahir : null;
  return (
    <>
      <TandaSelesai tampil={tersimpan} teks="Otonan tersimpan" />
      <View style={{ height: 14 }} />
      <Kelompok>
        <IsianTeks
          label="Nama"
          nilai={nama}
          ubah={(s) => {
            setNama(s);
            setTersimpan(false);
          }}
          contoh="mis. Putu"
          akhir
        />
      </Kelompok>
      <PemilihWewaran nilai={pilihan} ubah={ubah} />
      <JudulBagian>Tahun lahir (opsional)</JudulBagian>
      <WadahRoller judul={[[calon.length >= 1 && calon.length <= 6 ? 'Tahun · tanggal yang cocok' : 'Tahun', 1]]}>
        <KolomRoller
          judul="Tahun lahir"
          urutan={3}
          pilihan={barisTahun}
          nilai={tahunIdx}
          ubah={(v) => {
            setTahunIdx(v);
            setTersimpan(false);
          }}
          redup={() => false}
          pamer={pamer}
          pamerKe={pamerKe}
        />
      </WadahRoller>
      {kemungkinan.length ? (
        <>
          <JudulBagian>Kemungkinan tanggal lahir</JudulBagian>
          <Text style={{ color: t.w.abu, fontSize: t.fs(13), marginBottom: 8, marginLeft: 4 }}>
            {kemungkinan.length === 1
              ? tr('Ketuk untuk memakai tanggal ini.')
              : tr('Ada {n} tanggal di tahun {th}. Ketuk yang benar:', { n: kemungkinan.length, th: tahun! })}
          </Text>
          <Kelompok>
            {kemungkinan.map((tg, k) => {
              const h = hitungHari(tg);
              const dipilih = !!lahirSah && samaTanggal(tg, lahirSah);
              return (
                <BarisTanggal
                  key={keKunci(tg)}
                  tanggal={tg}
                  judul={eja(`${h.wewaran[6]} ${h.wewaran[4]} ${h.wuku}`)}
                  sub={`${namaHari(hariDalamMinggu(tg))}, ${tg.hari} ${namaBulan(tg.bulan - 1)} ${tg.tahun}`}
                  kanan={dipilih ? '✓' : ''}
                  sorot={dipilih}
                  akhir={k === kemungkinan.length - 1}
                  onPress={() => {
                    setLahir(tg);
                    setTersimpan(false);
                    setPilihan({ sapta: h.pawukon.saptawara, panca: h.pawukon.pancawara, wuku: h.pawukon.wuku });
                  }}
                />
              );
            })}
          </Kelompok>
        </>
      ) : null}
      {kemungkinan.length > 1 && calon.length > 1 ? null : (
        <HasilWewaran
          nilai={pilihan}
          ubah={ubah}
          judul={nama.trim() ? `Otonan ${nama.trim()}` : 'Otonan'}
          bawah={(indeks) => (
            <Tombol
              utama
              teks={tersimpan ? 'Tersimpan ✓' : 'Simpan ke Otonan saya'}
              onPress={async () => {
                if (tersimpan) return;
                Keyboard.dismiss();
                const item = {
                  jenis: 'otonan' as const,
                  nama: nama.trim() || 'tanpa nama',
                  indeks,
                  ...(lahirSah ? { lahir: keKunci(lahirSah) } : {}),
                };
                // Monetisasi aktif: 1 orang = 1 slot keluarga (tanpa batas di rilis 1 Jan).
                if (!(await pakai(kunciItem({ ...item, id: '' }), 'orang'))) return;
                tambah(item);
                setTersimpan(true);
              }}
            />
          )}
        />
      )}
    </>
  );
}

/** Pilihan "Saya tahu: Tanggal lahir / Wewaran lahir". */
export function PilihDasarOtonan({ wewaran, ubah }: { wewaran: boolean; ubah: (w: boolean) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
      <View style={{ flex: 1 }}>
        <Chip penuh teks="Tanggal lahir" aktif={!wewaran} onPress={() => ubah(false)} />
      </View>
      <View style={{ flex: 1 }}>
        <Chip penuh teks="Wewaran lahir" aktif={wewaran} onPress={() => ubah(true)} />
      </View>
    </View>
  );
}

/** Query layar Otonan/Piodalan untuk satu hari pawukon (dipakai tombol simpan di panel Cari). */
export const queryWewaran = (indeks: number) => `s=${indeks % 7}&p=${(indeks + 1) % 5}&w=${Math.floor(indeks / 7)}`;

/** Kebalikan queryWewaran; null bila parameter tidak lengkap atau di luar batas. */
export function pilihanDariQuery(q: { s?: string; p?: string; w?: string }): PilihanWewaran | null {
  const [s, p, w] = [q.s, q.p, q.w].map((x) => (x !== undefined && /^\d+$/.test(x) ? Number(x) : NaN));
  if (!(s < 7 && p < 5 && w < 30)) return null;
  return { sapta: s, panca: p, wuku: w };
}
