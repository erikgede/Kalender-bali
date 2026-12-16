import { describe, expect, it } from 'vitest';
import { indeksPawukon } from '../../mesin/pawukon';
import { nomorHari } from '../../mesin/tanggal';
import { BAWAAN, pindahkanPengaturanLama } from '../../state/pengaturan-dasar';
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
    expect(r.map((x) => [x.id, x.judul, x.isi])).toEqual([
      ['2026-12-23@18:00', 'Besok: Kelahiran Yesus Kristus', 'Kamis, 24 Desember 2026 · Cuti bersama'],
      ['2026-12-24@18:00', 'Besok: Kelahiran Yesus Kristus', 'Jumat, 25 Desember 2026 · Libur nasional'],
    ]);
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
    expect(r[0].judul).toBe('Besok: Nyepi · Hari Suci Nyepi (Tahun Baru Saka 1949)');
    expect(r[0].isi).toBe('Senin, 8 Maret 2027 · Libur nasional');
  });

  it('pengaturan versi lama: otonan ikut daftar pengingat, libur bawaan nyala', () => {
    expect(pindahkanPengaturanLama({ pengingat: ['Purnama'] })).toEqual({ notifOtonan: false, notifLibur: true });
    expect(pindahkanPengaturanLama({ pengingat: ['Otonan dan odalan saya'] })).toEqual({ notifOtonan: true, notifLibur: true });
    expect(pindahkanPengaturanLama({ notifOtonan: false, notifLibur: false })).toEqual({});
    expect(BAWAAN.notifOtonan && BAWAAN.notifLibur).toBe(true);
  });
});
