import { describe, expect, it } from 'vitest';
import { CATATAN_KOSONG, bolehSimpanGratis, catatCari, catatanHariIni, cekCari } from '../kuota';

describe('kuota pencarian per hari', () => {
  it('6 tanggal berbeda gratis, ke-7 perlu iklan', () => {
    let c = catatanHariIni(CATATAN_KOSONG, '2027-01-15');
    for (let i = 1; i <= 6; i++) {
      const lahir = `1990-01-0${i}`;
      expect(cekCari(c, lahir, 6)).toBe('gratis');
      c = catatCari(c, lahir);
    }
    expect(cekCari(c, '1990-02-01', 6)).toBe('perluIklan');
  });

  it('tanggal yang sama tidak dihitung dua kali', () => {
    let c = catatanHariIni(null, '2027-01-15');
    c = catatCari(c, '1990-01-01');
    c = catatCari(c, '1990-01-01');
    expect(c.lahir).toHaveLength(1);
    expect(cekCari(c, '1990-01-01', 1)).toBe('sudah');
  });

  it('kuota mulai lagi di hari berikutnya', () => {
    const kemarin = { hari: '2027-01-14', lahir: ['a', 'b', 'c', 'd', 'e', 'f'] };
    const c = catatanHariIni(kemarin, '2027-01-15');
    expect(c.lahir).toHaveLength(0);
    expect(cekCari(c, 'g', 6)).toBe('gratis');
  });

  it('batas simpan', () => {
    expect(bolehSimpanGratis(5, 6)).toBe(true);
    expect(bolehSimpanGratis(6, 6)).toBe(false);
  });
});
