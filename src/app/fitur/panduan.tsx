import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Baris, JudulBagian, Kelompok } from '@/komponen/ui';
import { TOPIK_PANDUAN, topikPanduan, type BarisPanduan, type TopikPanduan } from '@/penjelasan/panduan';
import { useKalender } from '@/state/kalender';
import { useEja } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';

const BACA = [
  ['3 ring', 'Dalam merah = Triwara, tengah ivory (hitam di mode terang) = Pancawara, luar kuning = Saptawara'],
  ['Mode bubble', 'Bulatan tengah = hari dan tanggal. Di sekelilingnya 14 bulatan: 10 wewaran bernomor 1–10, Sasih dan penanggal, Ingkel, Wuku dan bhatara, Tahun Saka'],
  ['Bulatan besar di mode bubble', 'Merah = Triwara, ivory = Pancawara, kuning = Saptawara; garis putus kuning = Wuku dan Tahun Saka'],
  ['Titik kuning di bawah tanggal', 'Satu titik per rahinan, paling banyak 3; lebih dari 3 ditandai +'],
  ['Titik merah di bawah tanggal', 'Libur nasional atau cuti bersama'],
  ['Bulatan putih di pojok kanan atas tanggal', 'Purnama (bulan penuh)'],
  ['Bulatan merah di pojok kanan atas tanggal', 'Tilem (bulan mati)'],
  ['Wuku di bawah ring', 'Wuku yang berjalan (30 wuku x 7 hari = 210 hari)'],
  ['Pil di bawah ring', 'Penanggal atau pangelong dan Tahun Saka'],
  ['Simbol di kartu rahinan', 'Ongkara = rahinan, pajegan = hari raya, bulatan putih = Purnama, bulatan merah = Tilem, kalender merah = libur nasional, bintang = hari raya agama lain'],
];

/**
 * Panduan dan kamus (menu ☰ > Panduan): daftar topik, lalu tiap topik di layar sendiri (?bagian=wewaran, dst.).
 * Isi di src/penjelasan/panduan.ts.
 */
export default function Panduan() {
  const { bagian } = useLocalSearchParams<{ bagian?: string }>();
  const topik = topikPanduan(bagian);
  return topik ? <IsiTopik topik={topik} /> : <DaftarTopik />;
}

function DaftarTopik() {
  const { bukaFitur } = useKalender();
  return (
    <LayarFitur judul="Panduan dan kamus" sub="Wewaran, wuku, ingkel, sasih, dan istilah dasar">
      <JudulBagian>Pengetahuan dasar</JudulBagian>
      <Kelompok>
        {TOPIK_PANDUAN.map((t) => (
          <Baris
            key={t.kunci}
            judul={t.judul}
            sub={t.sub}
            chevron
            onPress={() => bukaFitur(`/fitur/panduan?bagian=${t.kunci}` as never, null)}
          />
        ))}
        <Baris
          judul="Kamus rahinan"
          sub="Arti singkat rahinan, A–Z"
          chevron
          akhir
          onPress={() => bukaFitur('/fitur/kamus', null)}
        />
      </Kelompok>
      <JudulBagian>Membaca beranda</JudulBagian>
      <Kelompok>
        {BACA.map(([j, s], i) => (
          <Baris key={j} judul={j} sub={s} akhir={i === BACA.length - 1} />
        ))}
      </Kelompok>
    </LayarFitur>
  );
}

function IsiTopik({ topik }: { topik: TopikPanduan }) {
  const { w, fs } = useTema();
  return (
    <LayarFitur judul={topik.judul} sub={topik.sub}>
      <View style={{ gap: 8, marginTop: 4 }}>
        {topik.pengantar.map((p) => (
          <Text key={p} style={{ color: w.fg2, fontSize: fs(14.5), lineHeight: fs(21) }}>
            {tr(p)}
          </Text>
        ))}
      </View>
      {topik.bagian.map((b) => (
        <View key={b.judul}>
          <JudulBagian>{b.judul}</JudulBagian>
          <Kelompok>
            {b.baris.map((r, i) => (
              <BarisIsi key={r.nama} r={r} akhir={i === b.baris.length - 1} />
            ))}
          </Kelompok>
        </View>
      ))}
    </LayarFitur>
  );
}

function BarisIsi({ r, akhir }: { r: BarisPanduan; akhir: boolean }) {
  const { w, fs } = useTema();
  const eja = useEja();
  return (
    <View
      accessible
      style={{
        paddingHorizontal: 14,
        paddingVertical: 11,
        gap: 3,
        borderBottomWidth: akhir ? 0 : 0.5,
        borderBottomColor: w.garis3,
      }}
    >
      <Text style={{ color: w.fg, fontSize: fs(15.5), fontWeight: '600' }}>{eja(r.nama)}</Text>
      {r.detail ? (
        <Text style={{ color: w.amber, fontSize: fs(13), lineHeight: fs(18) }}>{eja(r.detail)}</Text>
      ) : null}
      {r.rahinan ? <Text style={{ color: w.fg2, fontSize: fs(13), lineHeight: fs(18) }}>{eja(r.rahinan)}</Text> : null}
      {r.isi ? <Text style={{ color: w.abu, fontSize: fs(13), lineHeight: fs(18.5) }}>{tr(r.isi)}</Text> : null}
    </View>
  );
}
