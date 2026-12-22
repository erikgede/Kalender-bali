import { describe, expect, it } from 'vitest';
import { indeksPawukon } from '../../mesin/pawukon';
import { dariNomorHari, keKunci, nomorHari } from '../../mesin/tanggal';
import { aturBahasa } from '../../bahasa';
import { BAWAAN, PENGINGAT_RAHINAN, pindahkanPengaturanLama } from '../../state/pengaturan-dasar';
import { MAKS_PENGINGAT, acaraPada, rencanaPengingat, type PengaturanPengingat } from '../rencana';

const semua: PengaturanPengingat = {
  notifikasi: true,
  notifOtonan: true,
  notifLibur: true,
  pengingat: ['Kajeng Kliwon', 'Purnama', 'Tilem', 'Hari raya besar'],
  waktuPengingat: 'H-1 18.00',
};
const mati: PengaturanPengingat = { ...semua, notifikasi: false, notifOtonan: false, notifLibur: false };

describe('Pengingat rahinan, otonan, libur', () => {
  it('semua kategori mati = tidak ada jadwal', () => {
    expect(rencanaPengingat(new Date(2026, 11, 16, 9), mati, [])).toEqual([]);
  });

  it('libur saja: Natal 25 Des diingatkan 24 Des 18.00, cuti bersama 24 Des diingatkan 23 Des', () => {
    const r = rencanaPengingat(new Date(2026, 11, 16, 9), { ...mati, notifLibur: true }, [], undefined, 2);
    expect(r.map((x) => [x.id, x.judul])).toEqual([
      ['2026-12-23@18:00', 'Besok: Cuti bersama Kelahiran Yesus Kristus'],
      ['2026-12-24@18:00', 'Besok: Kelahiran Yesus Kristus'],
    ]);
    expect(r[0].isi).toMatch(/^Kamis, 24 Des 2026 · Wraspati Kliwon, wuku Warigadean\nCuti bersama ditetapkan/);
    expect(r[1].isi).toMatch(/^Jumat, 25 Des 2026 · Sukra Umanis, wuku Warigadean · Libur nasional\nMemperingati kelahiran/);
    expect(r[0].waktu).toEqual(new Date(2026, 11, 23, 18, 0, 0, 0));
  });

  it('kategori independen: rahinan mati, otonan tetap diingatkan', () => {
    const lahir = { tahun: 2026, bulan: 12, hari: 30 };
    const otonan = { id: 'a', jenis: 'otonan' as const, nama: 'Made', indeks: indeksPawukon(nomorHari(lahir)) };
    const r = rencanaPengingat(new Date(2026, 11, 16, 9), { ...mati, notifOtonan: true }, [otonan], undefined, 1);
    expect(r[0].id).toBe('2026-12-29@18:00');
    expect(r[0].judul).toBe('Besok: Otonan Made');
    expect(acaraPada(lahir, { ...semua, notifOtonan: false }, [otonan]).some((a) => a.kategori === 'otonan')).toBe(false);
  });

  it('waktu yang sudah lewat dilewati; Keduanya = H-1 18.00 dan hari H 06.00', () => {
    // 24 Des 2026 19.00: H-1 Natal (24 Des 18.00) sudah lewat, hari H 25 Des 06.00 masih.
    const r = rencanaPengingat(new Date(2026, 11, 24, 19), { ...mati, notifLibur: true, waktuPengingat: 'Keduanya' }, [], undefined, 1);
    expect(r[0].id).toBe('2026-12-25@06:00');
    expect(r[0].judul).toBe('Hari ini: Kelahiran Yesus Kristus');
  });

  it('jendela dibatasi supaya muat batas 64 notifikasi iOS (bersama Tri Sandya)', () => {
    const r = rencanaPengingat(new Date(2026, 11, 16, 9), { ...semua, waktuPengingat: 'Keduanya' }, []);
    expect(r.length).toBe(MAKS_PENGINGAT);
    expect(MAKS_PENGINGAT + 3).toBeLessThanOrEqual(64);
    // Terurut dan tanpa id ganda.
    expect(new Set(r.map((x) => x.id)).size).toBe(r.length);
    for (let i = 1; i < r.length; i++) expect(r[i].waktu >= r[i - 1].waktu).toBe(true);
  });

  it('rahinan & libur pada hari yang sama digabung jadi satu notifikasi (Nyepi 2027)', () => {
    const r = rencanaPengingat(new Date(2027, 2, 7, 9), semua, [], undefined, 1);
    expect(r[0].id).toBe('2027-03-07@18:00');
    expect(r[0].acara.map((a) => a.kategori)).toEqual(['rahinan', 'libur']);
    expect(r[0].judul).toBe('Besok: Nyepi');
    // Libur Nyepi tidak disebut dua kali.
    expect(r[0].isi).not.toContain('Hari Suci Nyepi');
    expect(r[0].isi).toMatch(/^Senin, 8 Mar 2027 · .* · Libur nasional\nUmat menjalankan Catur Brata/);
  });

  it('isi rinci: rahinan lain pada hari itu disebut walau jenisnya tidak dipilih (23 Des 2026)', () => {
    const r = rencanaPengingat(new Date(2026, 11, 22, 9), semua, [], undefined, 1);
    expect(r[0].judul).toBe('Besok: Purnama Kapitu');
    expect(r[0].isi.split('\n')).toEqual([
      'Juga: Buda Cemeng Warigadean',
      'Rabu, 23 Des 2026 · Buda Wage, wuku Warigadean',
      'Umat bersembahyang di sanggah, merajan, atau pura dengan canang atau banten, sesuai kebiasaan setempat.',
    ]);
    // Buda Cemeng saja (tidak dipilih) tidak memunculkan notifikasi sendiri.
    expect(acaraPada({ tahun: 2027, bulan: 1, hari: 27 }, semua, [])).toEqual([]);
  });

  it('isi rinci otonan & piodalan, sendiri maupun bersamaan dengan rahinan', () => {
    const indeks = indeksPawukon(nomorHari({ tahun: 2026, bulan: 12, hari: 23 }));
    const lahir = keKunci(dariNomorHari(nomorHari({ tahun: 2026, bulan: 12, hari: 23 }) - 210 * 60));
    const milik = [
      { id: 'a', jenis: 'otonan' as const, nama: 'Made', indeks, lahir },
      { id: 'b', jenis: 'odalan' as const, nama: 'Pura Desa', indeks },
    ];
    const pagi = new Date(2026, 11, 22, 9);
    const sendiri = rencanaPengingat(pagi, { ...mati, notifOtonan: true }, milik, undefined, 1)[0];
    expect(sendiri.judul).toBe('Besok: Otonan Made');
    expect(sendiri.isi).toMatch(/^Juga: Piodalan Pura Desa\nRabu, 23 Des 2026/);
    expect(sendiri.isi).toContain('Otonan ke-60.');
    expect(sendiri.isi).toContain('Piodalan Pura Desa: Piodalan datang');
    // Kategori rahinan mati: rahinan tidak disebut.
    expect(sendiri.isi).not.toContain('Purnama');
    const bersama = rencanaPengingat(pagi, semua, milik, undefined, 1)[0];
    expect(bersama.isi).toMatch(/^Juga: Otonan Made, Piodalan Pura Desa, Buda Cemeng Warigadean\n/);
  });

  it('semua notifikasi setahun punya isi rinci, juga dalam bahasa Inggris', () => {
    const on = { ...semua, pengingat: PENGINGAT_RAHINAN };
    const g = globalThis as { __trHilang?: Set<string> };
    g.__trHilang = new Set();
    aturBahasa('en');
    try {
      const r = rencanaPengingat(new Date(2027, 0, 1, 9), on, [], undefined, 999, 364);
      expect(r.length).toBeGreaterThan(60);
      for (const x of r) expect(x.isi.split('\n').at(-1)!.length).toBeGreaterThan(40);
      expect([...g.__trHilang]).toEqual([]);
    } finally {
      aturBahasa('id');
    }
  });

  it('pengaturan versi lama: otonan ikut daftar pengingat, libur bawaan nyala', () => {
    expect(pindahkanPengaturanLama({ pengingat: ['Purnama'] })).toEqual({ notifOtonan: false, notifLibur: true });
    expect(pindahkanPengaturanLama({ pengingat: ['Otonan dan odalan saya'] })).toEqual({ notifOtonan: true, notifLibur: true });
    expect(pindahkanPengaturanLama({ notifOtonan: false, notifLibur: false })).toEqual({});
    expect(BAWAAN.notifOtonan && BAWAAN.notifLibur).toBe(true);
  });
});
