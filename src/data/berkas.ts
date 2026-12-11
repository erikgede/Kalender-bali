import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/**
 * Simpan teks sebagai file lalu buka lembar Bagikan bawaan HP, supaya bisa disimpan ke
 * Google Drive, iCloud Drive / Files, WhatsApp, email, dll.
 */
export async function bagikanFile(nama: string, teks: string, judul: string): Promise<'dibagikan' | 'tidak-bisa'> {
  const f = new File(Paths.cache, nama);
  f.create({ overwrite: true });
  await f.write(teks);
  if (!(await Sharing.isAvailableAsync())) return 'tidak-bisa';
  await Sharing.shareAsync(f.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: judul });
  return 'dibagikan';
}

/** Pilih file cadangan dan baca isinya. null = dibatalkan. */
export async function pilihFile(): Promise<FileTerpilih | null> {
  // Sebagian HP/aplikasi berkas tidak mengenali .json sebagai application/json, jadi izinkan semua lalu validasi isinya.
  const h = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true, multiple: false });
  if (h.canceled || !h.assets?.length) return null;
  const a = h.assets[0];
  if (a.size && a.size > 1_000_000) return { nama: a.name, teks: '', besar: true };
  const teks = await new File(a.uri).text();
  return { nama: a.name, teks };
}

export interface FileTerpilih {
  nama: string;
  teks: string;
  /** File terlalu besar untuk sebuah cadangan; isinya tidak dibaca. */
  besar?: boolean;
}
