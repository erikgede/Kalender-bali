import { describe, expect, it } from 'vitest';
import { EN } from '../../bahasa/en';
import { LANGKAH_MEREK, NAMA_MEREK, URUTAN_MEREK, kenaliMerek, urutkanMerek } from '../tepat-waktu';

describe('panduan pengingat tepat waktu', () => {
  it('mengenali merek dari Manufacturer/Brand Android', () => {
    expect(kenaliMerek('Xiaomi', 'Redmi')).toBe('xiaomi');
    expect(kenaliMerek('Xiaomi', 'POCO')).toBe('xiaomi');
    expect(kenaliMerek('OPPO', 'OPPO')).toBe('oppo');
    expect(kenaliMerek('realme', 'realme')).toBe('oppo');
    expect(kenaliMerek('OnePlus', 'OnePlus')).toBe('oppo');
    expect(kenaliMerek('vivo', 'iQOO')).toBe('vivo');
    expect(kenaliMerek('samsung', 'samsung')).toBe('samsung');
    expect(kenaliMerek('INFINIX MOBILITY LIMITED', 'Infinix')).toBe('transsion');
    expect(kenaliMerek('TECNO MOBILE LIMITED', 'TECNO')).toBe('transsion');
    expect(kenaliMerek('HUAWEI', 'HONOR')).toBe('huawei');
    expect(kenaliMerek('Google', 'google')).toBe('lainnya');
    expect(kenaliMerek(undefined, undefined)).toBe('lainnya');
  });

  it('merek HP ini tampil paling atas, semua merek tetap ada', () => {
    const u = urutkanMerek('vivo');
    expect(u[0]).toBe('vivo');
    expect([...u].sort()).toEqual([...URUTAN_MEREK].sort());
  });

  it('setiap teks langkah punya terjemahan English', () => {
    const teks = [...Object.values(LANGKAH_MEREK).flat(), ...Object.values(NAMA_MEREK)];
    expect(teks.filter((t) => !(t in EN))).toEqual([]);
  });
});
