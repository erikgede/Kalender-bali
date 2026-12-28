import Constants from 'expo-constants';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { LayarFitur } from '@/komponen/LayarFitur';
import { Catatan, JudulBagian, Kelompok, Tombol } from '@/komponen/ui';
import { bagikanFile, pilihFile } from '@/data/berkas';
import {
  bacaCadangan,
  buatCadangan,
  gabungMilik,
  namaFileCadangan,
  ringkasCadangan,
  type FileCadangan,
  type HasilBaca,
} from '@/data/cadangan';
import { useKalender } from '@/state/kalender';
import { useMilik } from '@/state/milik';
import { usePengaturan } from '@/state/pengaturan';
import { SANDYA_TAMPIL } from '@/toko';
import { useTema } from '@/tema';
import { namaBulanPendek, tr } from '@/bahasa';

const PESAN_GAGAL: Record<Exclude<HasilBaca, { ok: true }>['alasan'], string> = {
  kosong: 'File ini kosong.',
  besar: 'File ini terlalu besar untuk sebuah cadangan Kalender Bali.',
  'bukan-json': 'File ini bukan cadangan Kalender Bali.',
  'bukan-cadangan': 'File ini bukan cadangan Kalender Bali.',
  'versi-baru': 'Cadangan ini dibuat oleh versi aplikasi yang lebih baru. Perbarui aplikasi lalu coba lagi.',
};

function tglPendek(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return `${d.getDate()} ${namaBulanPendek(d.getMonth())} ${d.getFullYear()}`;
}

/**
 * Ekspor & impor data (Pengaturan › Data). Tanpa akun dan tanpa server:
 * ekspor = satu file JSON lewat lembar Bagikan (web: unduh), impor = pilih file, cek, ringkasan, lalu gabung/ganti.
 */
export default function DataSaya() {
  const t = useTema();
  const p = usePengaturan();
  const { daftar, ganti } = useMilik();
  const { ring, setRing } = useKalender();
  const [status, setStatus] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [file, setFile] = useState<FileCadangan | null>(null);
  const [yakinGanti, setYakinGanti] = useState(false);
  const web = Platform.OS === 'web';
  const otonan = daftar.filter((x) => x.jenis === 'otonan').length;

  const ekspor = async () => {
    setSibuk(true);
    setStatus('');
    try {
      const f = buatCadangan({ pengaturan: p, milik: daftar, ring }, Constants.expoConfig?.version ?? '');
      const h = await bagikanFile(namaFileCadangan(), JSON.stringify(f, null, 2), tr('Simpan cadangan Kalender Bali'));
      setStatus(
        h === 'tidak-bisa'
          ? tr('Tidak bisa membuka lembar Bagikan di perangkat ini.')
          : web
            ? tr('File cadangan diunduh.')
            : tr('Simpan file ini di Google Drive, iCloud Drive, WhatsApp, atau email.'),
      );
    } catch {
      setStatus(tr('Ekspor gagal. Coba lagi.'));
    } finally {
      setSibuk(false);
    }
  };

  const impor = async () => {
    setSibuk(true);
    setStatus('');
    setFile(null);
    setYakinGanti(false);
    try {
      const f = await pilihFile();
      if (!f) return;
      const h: HasilBaca = f.besar ? { ok: false, alasan: 'besar' } : bacaCadangan(f.teks);
      if (h.ok) setFile(h.file);
      else setStatus(tr(PESAN_GAGAL[h.alasan]));
    } catch {
      setStatus(tr('File tidak bisa dibuka. Coba lagi.'));
    } finally {
      setSibuk(false);
    }
  };

  const gabung = () => {
    if (!file) return;
    const g = gabungMilik(daftar, file.data.milik);
    ganti(g.daftar);
    setFile(null);
    setStatus(
      g.ditambah
        ? tr('Selesai. {n} otonan/odalan ditambahkan; pengaturan di HP ini tidak diubah.', { n: g.ditambah })
        : tr('Selesai. Semua otonan/odalan di file sudah ada di HP ini.'),
    );
  };

  const gantiSemua = () => {
    if (!file) return;
    if (!yakinGanti) return setYakinGanti(true);
    ganti(file.data.milik);
    p.ubah({ ...file.data.pengaturan, petunjukUlang: p.petunjukUlang });
    setRing(file.data.ring);
    setFile(null);
    setYakinGanti(false);
    setStatus(tr('Selesai. Data di HP ini diganti dengan isi file.'));
  };

  const r = file ? ringkasCadangan(file) : null;

  return (
    <LayarFitur judul="Ekspor & impor data" sub="Pindah HP atau simpan salinan, tanpa akun">
      <JudulBagian>Data di HP ini</JudulBagian>
      <Kelompok>
        <View style={{ paddingHorizontal: 14, paddingVertical: 12, gap: 4 }}>
          <Text style={{ color: t.w.fg, fontSize: t.fs(15) }}>
            {tr('{a} otonan · {b} odalan', { a: otonan, b: daftar.length - otonan })}
          </Text>
          <Text style={{ color: t.w.abu, fontSize: t.fs(13) }}>
            {tr(SANDYA_TAMPIL ? 'Beserta pengaturan: tampilan, pengingat, dan alarm Tri Sandya.' : 'Beserta pengaturan tampilan dan pengingat.')}
          </Text>
        </View>
      </Kelompok>

      <JudulBagian>Ekspor</JudulBagian>
      <Tombol utama teks={web ? 'Unduh file cadangan' : 'Ekspor ke file'} nonaktif={sibuk} onPress={ekspor} />
      <Catatan>
        {web
          ? 'Satu file .json. Bisa dibuka lagi di aplikasi Kalender Bali di iPhone, Android, atau web.'
          : Platform.OS === 'ios'
            ? 'Satu file .json lewat lembar Bagikan: simpan ke iCloud Drive, Google Drive, WhatsApp, atau email. Bisa dibuka lagi kapan saja.'
            : 'Satu file .json lewat lembar Bagikan: simpan ke Google Drive, iCloud Drive, WhatsApp, atau email. Bisa dibuka di iPhone maupun Android.'}
      </Catatan>

      <JudulBagian>Impor</JudulBagian>
      <Tombol teks={web ? 'Unggah file cadangan' : 'Pilih file cadangan'} nonaktif={sibuk} onPress={impor} />

      {file && r ? (
        <View style={{ borderWidth: 1, borderColor: t.w.amber, borderRadius: 14, padding: 14, marginTop: 14, gap: 10 }}>
          <Text style={{ color: t.w.fg, fontSize: t.fs(16), fontWeight: '700' }}>
            {r.dibuat ? tr('Cadangan {tgl}', { tgl: tglPendek(r.dibuat) }) : tr('Cadangan Kalender Bali')}
          </Text>
          <Text style={{ color: t.w.fg2, fontSize: t.fs(14) }}>
            {tr('{a} otonan · {b} odalan · pengaturan', { a: r.otonan, b: r.odalan })}
          </Text>
          <Tombol utama teks="Gabungkan" onPress={gabung} />
          <Text style={{ color: t.w.abu, fontSize: t.fs(12.5) }}>
            {tr('Otonan/odalan dari file ditambahkan tanpa duplikat. Pengaturan di HP ini tetap.')}
          </Text>
          <Tombol teks={yakinGanti ? 'Ya, ganti semua' : 'Ganti semua'} onPress={gantiSemua} />
          <Text style={{ color: yakinGanti ? t.w.minggu : t.w.abu, fontSize: t.fs(12.5) }}>
            {yakinGanti
              ? tr('Otonan/odalan dan pengaturan di HP ini akan dihapus dan diganti isi file. Ketuk sekali lagi untuk yakin.')
              : tr('Otonan/odalan dan pengaturan di HP ini diganti dengan isi file.')}
          </Text>
          <Pressable
            onPress={() => {
              setFile(null);
              setYakinGanti(false);
            }}
            hitSlop={8}
            accessibilityRole="button"
            style={{ alignSelf: 'center', padding: 4 }}
          >
            <Text style={{ color: t.w.aksenTeks, fontSize: t.fs(15), fontWeight: '600' }}>{tr('Batal')}</Text>
          </Pressable>
        </View>
      ) : null}

      {status ? <Text style={{ color: t.w.abu, fontSize: t.fs(13), marginTop: 12, textAlign: 'center' }}>{status}</Text> : null}

      {!web && (
        <>
          <JudulBagian>Cadangan otomatis</JudulBagian>
          <Catatan>
            {Platform.OS === 'ios'
              ? 'Bila Cadangan iCloud aktif di iPhone, data aplikasi ini ikut dicadangkan dan kembali saat Anda memulihkan iPhone baru dari iCloud.'
              : 'Bila Cadangan Google aktif di HP, data aplikasi ini ikut dicadangkan ke Google Drive akun Anda dan kembali saat aplikasi dipasang ulang dengan akun yang sama.'}
          </Catatan>
        </>
      )}
    </LayarFitur>
  );
}
