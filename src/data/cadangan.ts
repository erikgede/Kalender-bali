/**
 * Cadangan data pengguna: satu file JSON berversi yang bisa dipindah antar HP (iPhone ⇄ Android ⇄ web).
 * Murni (tanpa modul native) supaya bisa dites. Membaca file selalu memvalidasi: data rusak/asing dibuang,
 * nilai yang tidak dikenal diganti nilai bawaan.
 */
import type { ItemMilik } from '../state/milik';
import { BAWAAN, SEMUA_PENGINGAT, pindahkanPengaturanLama, type Pengaturan } from '../state/pengaturan-dasar';
import { rapikanSandya } from '../sandya/rencana';

export const FORMAT_CADANGAN = 'kalender-bali-cadangan';
export const VERSI_CADANGAN = 1;
/** Batas wajar ukuran file cadangan (byte); file sebesar ini jelas bukan cadangan kita. */
export const BATAS_UKURAN = 1_000_000;
const BATAS_ITEM = 2000;

export type ModeRing = '3' | '10';

export interface IsiCadangan {
  pengaturan: Pengaturan;
  milik: ItemMilik[];
  ring: ModeRing;
}

export interface FileCadangan {
  format: typeof FORMAT_CADANGAN;
  versi: number;
  /** Waktu ekspor, ISO 8601. */
  dibuat: string;
  aplikasi: string;
  data: IsiCadangan;
}

export function buatCadangan(isi: IsiCadangan, aplikasi: string, sekarang = new Date()): FileCadangan {
  // petunjukUlang hanya penanda lokal, tidak ikut dipindah.
  const { petunjukUlang: _abaikan, ...pengaturan } = isi.pengaturan;
  return {
    format: FORMAT_CADANGAN,
    versi: VERSI_CADANGAN,
    dibuat: sekarang.toISOString(),
    aplikasi,
    data: { pengaturan: { ...pengaturan, petunjukUlang: 0 }, milik: isi.milik, ring: isi.ring },
  };
}

/** Nama file: kalender-bali-cadangan-2026-12-09.json */
export function namaFileCadangan(sekarang = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${FORMAT_CADANGAN}-${sekarang.getFullYear()}-${p(sekarang.getMonth() + 1)}-${p(sekarang.getDate())}.json`;
}

export type HasilBaca =
  | { ok: true; file: FileCadangan }
  | { ok: false; alasan: 'kosong' | 'besar' | 'bukan-json' | 'bukan-cadangan' | 'versi-baru' };

const objek = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const salahSatu = <T extends string>(v: unknown, pilihan: readonly T[], bawaan: T): T =>
  pilihan.includes(v as T) ? (v as T) : bawaan;

/** Pengaturan dari file: hanya kunci yang dikenal dengan nilai sah; sisanya bawaan. */
export function rapikanPengaturan(v: unknown): Pengaturan {
  const o = objek(v) ? v : {};
  const b = BAWAAN;
  const bool = (k: keyof Pengaturan) => (typeof o[k] === 'boolean' ? (o[k] as boolean) : (b[k] as boolean));
  return {
    bahasa: salahSatu(o.bahasa, ['id', 'en'] as const, b.bahasa),
    tema: salahSatu(o.tema, ['Gelap', 'Terang'] as const, b.tema),
    huruf: salahSatu(o.huruf, ['A', 'A+', 'A++'] as const, b.huruf),
    animasi: bool('animasi'),
    efekSuara: bool('efekSuara'),
    getarHalus: bool('getarHalus'),
    indikatorRahinan: bool('indikatorRahinan'),
    indikatorLibur: bool('indikatorLibur'),
    ejaan: salahSatu(o.ejaan, ['Kliwon', 'Keliwon'] as const, b.ejaan),
    notifikasi: bool('notifikasi'),
    notifOtonan: bool('notifOtonan'),
    notifLibur: bool('notifLibur'),
    pengingat: Array.isArray(o.pengingat)
      ? SEMUA_PENGINGAT.filter((j) => (o.pengingat as unknown[]).includes(j))
      : [...b.pengingat],
    waktuPengingat: salahSatu(o.waktuPengingat, ['H-1 18.00', 'Hari H 06.00', 'Keduanya'] as const, b.waktuPengingat),
    petunjukUlang: 0,
    triSandya: rapikanSandya(o.triSandya),
    ...pindahkanPengaturanLama(o),
  };
}

const TGL = /^\d{4}-\d{2}-\d{2}$/;

/** Satu otonan/odalan dari file, atau null bila tidak sah. */
export function rapikanItem(v: unknown): ItemMilik | null {
  if (!objek(v)) return null;
  if (v.jenis !== 'otonan' && v.jenis !== 'odalan') return null;
  const indeks = v.indeks;
  if (typeof indeks !== 'number' || !Number.isInteger(indeks) || indeks < 0 || indeks > 209) return null;
  const nama = typeof v.nama === 'string' ? v.nama.trim().slice(0, 80) : '';
  const item: ItemMilik = {
    id: typeof v.id === 'string' && v.id ? v.id.slice(0, 60) : `${indeks}-${Math.random().toString(36).slice(2, 9)}`,
    jenis: v.jenis,
    nama: nama || 'tanpa nama',
    indeks,
  };
  if (typeof v.lahir === 'string' && TGL.test(v.lahir)) item.lahir = v.lahir;
  return item;
}

export function bacaCadangan(teks: string): HasilBaca {
  if (!teks || !teks.trim()) return { ok: false, alasan: 'kosong' };
  if (teks.length > BATAS_UKURAN) return { ok: false, alasan: 'besar' };
  let j: unknown;
  try {
    // Buang BOM yang kadang ditambahkan editor/aplikasi berkas.
    j = JSON.parse(teks.replace(/^﻿/, ''));
  } catch {
    return { ok: false, alasan: 'bukan-json' };
  }
  if (!objek(j) || j.format !== FORMAT_CADANGAN || typeof j.versi !== 'number' || !objek(j.data))
    return { ok: false, alasan: 'bukan-cadangan' };
  if (j.versi > VERSI_CADANGAN) return { ok: false, alasan: 'versi-baru' };
  const d = j.data;
  const milik = (Array.isArray(d.milik) ? d.milik : [])
    .slice(0, BATAS_ITEM)
    .map(rapikanItem)
    .filter((x): x is ItemMilik => !!x);
  return {
    ok: true,
    file: {
      format: FORMAT_CADANGAN,
      versi: j.versi,
      dibuat: typeof j.dibuat === 'string' ? j.dibuat : '',
      aplikasi: typeof j.aplikasi === 'string' ? j.aplikasi : '',
      data: {
        pengaturan: rapikanPengaturan(d.pengaturan),
        milik,
        ring: d.ring === '10' ? '10' : '3',
      },
    },
  };
}

const kunciSama = (x: ItemMilik) => `${x.jenis}|${x.nama.toLowerCase()}|${x.indeks}|${x.lahir ?? ''}`;

/** Gabung: data di HP tetap, item dari file yang belum ada ditambahkan (tanpa duplikat). */
export function gabungMilik(lama: ItemMilik[], baru: ItemMilik[]): { daftar: ItemMilik[]; ditambah: number } {
  const ada = new Set(lama.map(kunciSama));
  const id = new Set(lama.map((x) => x.id));
  const tambahan: ItemMilik[] = [];
  for (const x of baru) {
    const k = kunciSama(x);
    if (ada.has(k)) continue;
    ada.add(k);
    const item = id.has(x.id) ? { ...x, id: `${x.id}-${Math.random().toString(36).slice(2, 6)}` } : x;
    id.add(item.id);
    tambahan.push(item);
  }
  return { daftar: [...lama, ...tambahan], ditambah: tambahan.length };
}

export function ringkasCadangan(f: FileCadangan) {
  const otonan = f.data.milik.filter((x) => x.jenis === 'otonan').length;
  return { otonan, odalan: f.data.milik.length - otonan, dibuat: f.dibuat };
}

