import { describe, expect, it } from 'vitest';
import { SLOT_KOSONG, kunciLahir, kunciPura, pakaiSlot, sisaSlot, slotAwal, sudahDipakai, tambahSlot, totalSlot } from '../kuota';

describe('slot seperti level game', () => {
  it('6 slot gratis sejak pasang, lalu habis', () => {
    let s = SLOT_KOSONG;
    for (let i = 1; i <= 6; i++) s = pakaiSlot(s, kunciLahir(`1990-01-0${i}`));
    expect(sisaSlot(s, 6)).toBe(0);
  });

  it('orang yang sama tidak memakai slot lagi', () => {
    let s = pakaiSlot(SLOT_KOSONG, kunciLahir('1990-01-01'));
    s = pakaiSlot(s, kunciLahir('1990-01-01'));
    expect(s.dipakai).toHaveLength(1);
    expect(sudahDipakai(s, kunciLahir('1990-01-01'))).toBe(true);
    expect(kunciPura(3, ' Pura Desa ')).toBe(kunciPura(3, 'pura desa'));
  });

  it('1 iklan = +1 slot permanen', () => {
    let s = SLOT_KOSONG;
    for (let i = 0; i < 6; i++) s = pakaiSlot(s, `k${i}`);
    s = tambahSlot(s);
    expect(totalSlot(s, 6)).toBe(7);
    expect(sisaSlot(s, 6)).toBe(1);
    s = pakaiSlot(s, 'k6');
    expect(sisaSlot(s, 6)).toBe(0);
  });

  it('pengguna lama dengan 8 data tersimpan tidak kehilangan apa pun', () => {
    const s = slotAwal(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'h'], 6);
    expect(s.dipakai).toHaveLength(8);
    expect(totalSlot(s, 6)).toBe(8);
    expect(sisaSlot(s, 6)).toBe(0);
    expect(slotAwal(['a'], 6)).toEqual({ bonus: 0, dipakai: ['a'] });
  });
});
