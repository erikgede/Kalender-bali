import { describe, expect, it } from 'vitest';
import { CELAH, KOTAK, MULAI_Y, PANJANG, TITIK } from '../jalur-panah';

describe('jalur panah kembali ke hari ini', () => {
  it('mulai dan berakhir di titik yang sama di sisi kiri, satu putaran penuh', () => {
    const [a, z] = [TITIK[0], TITIK[TITIK.length - 1]];
    expect(z.x).toBeCloseTo(a.x);
    expect(z.y).toBeCloseTo(a.y);
    expect([a.x, a.y]).toEqual([KOTAK.x, MULAI_Y]);
    expect(a.a - z.a).toBe(360);
  });
  it('selalu di garis kotak dan jarak tempuh terus naik (syarat interpolasi)', () => {
    TITIK.forEach((t, i) => {
      if (i) expect(t.s).toBeGreaterThan(TITIK[i - 1].s);
      expect(t.x).toBeGreaterThanOrEqual(KOTAK.x - 1e-6);
      expect(t.x).toBeLessThanOrEqual(KOTAK.x + KOTAK.w + 1e-6);
      expect(t.y).toBeGreaterThanOrEqual(KOTAK.y - 1e-6);
      expect(t.y).toBeLessThanOrEqual(KOTAK.y + KOTAK.h + 1e-6);
    });
    expect(PANJANG).toBeGreaterThan(CELAH);
  });
  it('ekor garis masih di sisi lurus kiri, sebelum belokan bawah', () => {
    expect(MULAI_Y + CELAH).toBeLessThan(KOTAK.y + KOTAK.h - KOTAK.r);
  });
});
