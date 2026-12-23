/**
 * Notifikasi pengingat rahinan, otonan/piodalan, dan libur nasional (murni, tanpa modul native, supaya bisa dites).
 *
 * iOS hanya menyimpan 64 notifikasi terjadwal per aplikasi (termasuk alarm Tri Sandya), jadi yang dijadwalkan
 * hanya jendela ke depan (maks `maks` notifikasi, maks `hariKeDepan` hari). Jendela ini dihitung ulang setiap
 * aplikasi dibuka dan setiap pengaturan atau daftar otonan berubah. Semua acara pada satu tanggal digabung
 * jadi satu notifikasi per jam pengingat.
 */
import { bahasaAktif, namaBulanPendek, namaHari, tr } from '../bahasa';
import { tanggalBerikutnya } from '../mesin/cari';
import { hitungHari } from '../mesin/hari';
import type { Rahinan } from '../mesin/rahinan';
import { dariKunci, dariNomorHari, hariDalamMinggu, keKunci, nomorHari, type Tanggal } from '../mesin/tanggal';
import { KET_CUTI, PENJELASAN, kunciPenjelasan } from '../penjelasan/isi';
import type { JenisPengingat, Pengaturan } from '../state/pengaturan-dasar';
import type { ItemMilik } from '../state/milik';

export type KategoriPengingat = 'rahinan' | 'otonan' | 'libur';

export interface AcaraPengingat {
  kategori: KategoriPengingat;
  nama: string;
  /** Libur: 'Libur nasional' | 'Cuti bersama'. */
  label?: string;
  /** Kalimat rinci di isi notifikasi: yang umumnya dilakukan, atau maknanya. */
  rinci?: string;
  /** Kunci penjelasan, supaya acara yang sama (mis. Nyepi & libur Nyepi) tidak disebut dua kali. */
  kunci?: string;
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
    (on.includes('Kajeng Kliwon') && n.startsWith('Kajeng Kliwon')) ||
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

function acaraRahinan(r: Rahinan, eja: (s: string) => string): AcaraPengingat {
  const kunci = kunciPenjelasan(r.nama);
  const p = PENJELASAN[kunci];
  return { kategori: 'rahinan', nama: eja(r.nama), rinci: eja(tr(p.umum ?? p.makna)), kunci };
}

function rinciMilik(x: ItemMilik, t: Tanggal): string {
  if (x.jenis === 'odalan') return tr('Piodalan datang setiap 210 hari. Umat menghaturkan banten dan bersembahyang di pura, sesuai kebiasaan setempat.');
  const lahir = x.lahir ? dariKunci(x.lahir) : null;
  const ke = lahir ? Math.round((nomorHari(t) - nomorHari(lahir)) / 210) : 0;
  const umum = tr('Otonan datang setiap 210 hari. Keluarga umumnya menyiapkan banten otonan dan bersembahyang di rumah, sesuai kebiasaan setempat.');
  return ke > 0 ? `${tr('Otonan ke-{n}.', { n: ke })} ${umum}` : umum;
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
    for (const r of h.rahinan) if (cocokRahinan(r, p.pengingat)) out.push(acaraRahinan(r, eja));
  if (p.notifOtonan)
    for (const x of milik)
      if (nomorHari(tanggalBerikutnya(t, x.indeks, 1)[0]) === nomorHari(t))
        out.push({ kategori: 'otonan', nama: `${tr(x.jenis === 'otonan' ? 'Otonan' : 'Piodalan')} ${x.nama}`, rinci: rinciMilik(x, t) });
  if (p.notifLibur) {
    const sudah = new Set<string>();
    // Libur nasional menang atas cuti bersama bila namanya sama pada hari yang sama.
    for (const l of [...h.libur].sort((a, b) => Number(a.cutiBersama) - Number(b.cutiBersama))) {
      if (sudah.has(l.nama)) continue;
      sudah.add(l.nama);
      const kunci = kunciPenjelasan(l.nama, true);
      out.push(
        l.cutiBersama
          ? { kategori: 'libur', nama: tr('Cuti bersama {nama}', { nama: tr(l.nama) }), label: 'Cuti bersama', rinci: tr(KET_CUTI) }
          : { kategori: 'libur', nama: tr(l.nama), label: 'Libur nasional', rinci: tr(PENJELASAN[kunci].makna), kunci },
      );
    }
  }
  return out;
}

/** 'Kamis, 17 Des 2026' */
export function teksTanggal(t: Tanggal): string {
  const h = namaHari(hariDalamMinggu(t));
  const b = namaBulanPendek(t.bulan - 1);
  return bahasaAktif() === 'en' ? `${h}, ${b} ${t.hari}, ${t.tahun}` : `${h}, ${t.hari} ${b} ${t.tahun}`;
}

/**
 * Judul = acara utama saja (iOS memotong judul panjang). Isi, baris per baris:
 * 1. 'Juga: …' acara lain pada tanggal itu, termasuk rahinan yang jenisnya tidak dipilih di Pengingat;
 * 2. tanggal, wewaran, wuku (dan 'Libur nasional');
 * 3. yang umumnya dilakukan, untuk acara utama dan otonan/piodalan yang bersamaan.
 */
export function teksNotifikasi(
  t: Tanggal,
  besok: boolean,
  acara: AcaraPengingat[],
  eja: (s: string) => string = (s) => s,
): { judul: string; isi: string } {
  const h = hitungHari(t);
  const utama = acara[0];
  const lain = acara.slice(1).filter((a) => !a.kunci || a.kunci !== utama.kunci);
  const disebut = new Set([utama, ...lain].map((a) => a.nama));
  // Rahinan yang tidak dipilih tetap disebut, asalkan kategori rahinan ikut dalam notifikasi ini.
  const takDipilih = acara.some((a) => a.kategori === 'rahinan')
    ? h.rahinan.map((r) => eja(r.nama)).filter((n) => !disebut.has(n))
    : [];
  const juga = [...lain.map((a) => a.nama), ...takDipilih];
  const baris: string[] = [];
  if (juga.length) baris.push(tr('Juga: {nama}', { nama: juga.join(', ') }));
  const libur = acara.some((a) => a.label === 'Libur nasional') ? ` · ${tr('Libur nasional')}` : '';
  baris.push(`${teksTanggal(t)} · ${eja(`${h.wewaran[6]} ${h.wewaran[4]}`)}, wuku ${h.wuku}${libur}`);
  if (utama.rinci) baris.push(utama.rinci);
  for (const a of lain) if (a.kategori === 'otonan' && a.rinci) baris.push(`${a.nama}: ${a.rinci}`);
  return { judul: tr(besok ? 'Besok: {nama}' : 'Hari ini: {nama}', { nama: utama.nama }), isi: baris.join('\n') };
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
      const { judul, isi } = teksNotifikasi(t, s.besok, acara, eja);
      hasil.push({ id: `${keKunci(tn)}@${String(s.jam).padStart(2, '0')}:00`, tanggal: t, waktu, besok: s.besok, acara, judul, isi });
    }
  }
  return hasil.sort((a, b) => a.waktu.getTime() - b.waktu.getTime());
}
