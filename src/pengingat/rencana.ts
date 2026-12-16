/**
 * Notifikasi pengingat rahinan, otonan/piodalan, dan libur nasional (murni, tanpa modul native, supaya bisa dites).
 *
 * iOS hanya menyimpan 64 notifikasi terjadwal per aplikasi (termasuk alarm Tri Sandya), jadi yang dijadwalkan
 * hanya jendela ke depan (maks `maks` notifikasi, maks `hariKeDepan` hari). Jendela ini dihitung ulang setiap
 * aplikasi dibuka dan setiap pengaturan atau daftar otonan berubah. Semua acara pada satu tanggal digabung
 * jadi satu notifikasi per jam pengingat.
 */
import { namaBulan, namaHari, tr } from '../bahasa';
import { tanggalBerikutnya } from '../mesin/cari';
import { hitungHari } from '../mesin/hari';
import type { Rahinan } from '../mesin/rahinan';
import { dariNomorHari, hariDalamMinggu, keKunci, nomorHari, type Tanggal } from '../mesin/tanggal';
import type { JenisPengingat, Pengaturan } from '../state/pengaturan-dasar';
import type { ItemMilik } from '../state/milik';

export type KategoriPengingat = 'rahinan' | 'otonan' | 'libur';

export interface AcaraPengingat {
  kategori: KategoriPengingat;
  nama: string;
  /** Libur: 'Libur nasional' | 'Cuti bersama'. */
  label?: string;
}

export interface RencanaPengingat {
  /** Penanda tetap, mis. '2026-12-17@18:00'. */
  id: string;
  /** Tanggal acara (bukan tanggal notifikasi). */
  tanggal: Tanggal;
  /** Waktu notifikasi (jam lokal HP). */
  waktu: Date;
  besok: boolean;
  acara: AcaraPengingat[];
  judul: string;
  isi: string;
}

export type PengaturanPengingat = Pick<Pengaturan, 'notifikasi' | 'notifOtonan' | 'notifLibur' | 'pengingat' | 'waktuPengingat'>;

/** Batas iOS 64, dikurangi alarm Tri Sandya (maks 3) dan cadangan. */
export const MAKS_PENGINGAT = 48;
export const HARI_KE_DEPAN = 120;

export function cocokRahinan(r: Rahinan, on: JenisPengingat[]): boolean {
  const n = r.nama;
  return (
    (on.includes('Kajeng Kliwon') && n === 'Kajeng Kliwon') ||
    (on.includes('Purnama') && n.startsWith('Purnama')) ||
    (on.includes('Tilem') && n.startsWith('Tilem')) ||
    (on.includes('Tumpek') && n.startsWith('Tumpek')) ||
    (on.includes('Buda Cemeng') && n.startsWith('Buda Cemeng')) ||
    (on.includes('Anggara Kasih') && n.startsWith('Anggara Kasih')) ||
    (on.includes('Hari raya besar') && r.jenis === 'hari-raya')
  );
}

export function adaKategoriNyala(p: PengaturanPengingat): boolean {
  return (p.notifikasi && p.pengingat.length > 0) || p.notifOtonan || p.notifLibur;
}

/** Acara yang diingatkan pada satu tanggal, sesuai sakelar kategori. */
export function acaraPada(
  t: Tanggal,
  p: PengaturanPengingat,
  milik: ItemMilik[],
  eja: (s: string) => string = (s) => s,
): AcaraPengingat[] {
  const h = hitungHari(t);
  const out: AcaraPengingat[] = [];
  if (p.notifikasi)
    for (const r of h.rahinan) if (cocokRahinan(r, p.pengingat)) out.push({ kategori: 'rahinan', nama: eja(r.nama) });
  if (p.notifOtonan)
    for (const x of milik)
      if (nomorHari(tanggalBerikutnya(t, x.indeks, 1)[0]) === nomorHari(t))
        out.push({ kategori: 'otonan', nama: `${tr(x.jenis === 'otonan' ? 'Otonan' : 'Piodalan')} ${x.nama}` });
  if (p.notifLibur) {
    const sudah = new Set<string>();
    // Libur nasional menang atas cuti bersama bila namanya sama pada hari yang sama.
    for (const l of [...h.libur].sort((a, b) => Number(a.cutiBersama) - Number(b.cutiBersama))) {
      if (sudah.has(l.nama)) continue;
      sudah.add(l.nama);
      out.push({ kategori: 'libur', nama: tr(l.nama), label: l.cutiBersama ? 'Cuti bersama' : 'Libur nasional' });
    }
  }
  return out;
}

/** 'Kamis, 17 Desember 2026' */
export function teksTanggal(t: Tanggal): string {
  return `${namaHari(hariDalamMinggu(t))}, ${t.hari} ${namaBulan(t.bulan - 1)} ${t.tahun}`;
}

export function teksNotifikasi(t: Tanggal, besok: boolean, acara: AcaraPengingat[]): { judul: string; isi: string } {
  const nama = acara.map((a) => a.nama).join(' · ');
  const judul = tr(besok ? 'Besok: {nama}' : 'Hari ini: {nama}', { nama });
  const label = acara.find((a) => a.kategori === 'libur' && a.label === 'Libur nasional')?.label ?? acara.find((a) => a.label)?.label;
  const isi = label ? `${teksTanggal(t)} · ${tr(label)}` : teksTanggal(t);
  return { judul, isi };
}

function jamWaktu(w: Pengaturan['waktuPengingat']): { geser: number; jam: number; besok: boolean }[] {
  const h1 = { geser: -1, jam: 18, besok: true };
  const hh = { geser: 0, jam: 6, besok: false };
  return w === 'Hari H 06.00' ? [hh] : w === 'Keduanya' ? [h1, hh] : [h1];
}

/**
 * Daftar notifikasi yang akan dijadwalkan mulai `sekarang` (jam lokal HP), terurut menurut waktu.
 * Notifikasi yang waktunya sudah lewat dilewati (mis. H-1 18.00 saat sekarang sudah 19.00).
 */
export function rencanaPengingat(
  sekarang: Date,
  p: PengaturanPengingat,
  milik: ItemMilik[],
  eja?: (s: string) => string,
  maks = MAKS_PENGINGAT,
  hariKeDepan = HARI_KE_DEPAN,
): RencanaPengingat[] {
  if (!adaKategoriNyala(p)) return [];
  const n0 = nomorHari({ tahun: sekarang.getFullYear(), bulan: sekarang.getMonth() + 1, hari: sekarang.getDate() });
  const slot = jamWaktu(p.waktuPengingat);
  const hasil: RencanaPengingat[] = [];
  // Mulai dari hari ini (pengingat hari H) sampai hariKeDepan; acara besok punya pengingat H-1 hari ini.
  for (let n = n0; n <= n0 + hariKeDepan && hasil.length < maks; n++) {
    const t = dariNomorHari(n);
    const acara = acaraPada(t, p, milik, eja);
    if (!acara.length) continue;
    for (const s of slot) {
      const tn = dariNomorHari(n + s.geser);
      const waktu = new Date(tn.tahun, tn.bulan - 1, tn.hari, s.jam, 0, 0, 0);
      if (waktu.getTime() <= sekarang.getTime()) continue;
      if (hasil.length >= maks) break;
      const { judul, isi } = teksNotifikasi(t, s.besok, acara);
      hasil.push({ id: `${keKunci(tn)}@${String(s.jam).padStart(2, '0')}:00`, tanggal: t, waktu, besok: s.besok, acara, judul, isi });
    }
  }
  return hasil.sort((a, b) => a.waktu.getTime() - b.waktu.getTime());
}
