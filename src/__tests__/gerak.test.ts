import { describe, expect, it } from 'vitest';
import { LEWAT_KARTU, SNAP_KARTU, geserBaris, indeksSeret, pegas, pindahButir } from '../gerak';
import { urutkanMilik } from '../state/simpanan';
import type { ItemMilik } from '../state/milik';

describe('pegas', () => {
  it.each([SNAP_KARTU, 253, 900])('jarak %i px: lewat 7 px lalu diam tepat di tujuan', (jarak) => {
    const f = pegas(LEWAT_KARTU / jarak);
    const jalur = Array.from({ length: 1001 }, (_, i) => f(i / 1000) * jarak);
    expect(jalur[0]).toBe(0);
    expect(jalur[1000]).toBe(jarak);
    expect(Math.max(...jalur) - jarak).toBeGreaterThan(6);
    expect(Math.max(...jalur) - jarak).toBeLessThan(8);
    for (let i = 1; i <= 1000; i++) expect(Math.abs(jalur[i] - jalur[i - 1])).toBeLessThan(jarak * 0.02);
  });
});

describe('seret urutan', () => {
  const t = [50, 50, 200, 50];
  it('berpindah setelah melewati setengah baris tetangga', () => {
    expect(indeksSeret(t, 0, 24)).toBe(0);
    expect(indeksSeret(t, 0, 26)).toBe(1);
    expect(indeksSeret(t, 0, 149)).toBe(1);
    expect(indeksSeret(t, 0, 151)).toBe(2);
    expect(indeksSeret(t, 0, 9999)).toBe(3);
    expect(indeksSeret(t, 3, -101)).toBe(2);
    expect(indeksSeret(t, 3, -9999)).toBe(0);
  });
  it('pergeseran sama dengan posisi sesudah urutan disimpan', () => {
    const atas = (d: number[]) => d.map((_, i) => d.slice(0, i).reduce((a, b) => a + b, 0));
    const lama = atas(t);
    for (let dari = 0; dari < t.length; dari++)
      for (let ke = 0; ke < t.length; ke++) {
        const urut = pindahButir([0, 1, 2, 3], dari, ke);
        const baru = atas(urut.map((i) => t[i]));
        urut.forEach((asal, i) => expect(lama[asal] + geserBaris(t, dari, ke, asal)).toBe(baru[i]));
      }
  });
});

describe('urutkanMilik', () => {
  const item = (id: string): ItemMilik => ({ id, jenis: 'otonan', nama: id, indeks: 0 });
  const d = ['a', 'b', 'c'].map(item);
  const id = (x: ItemMilik[]) => x.map((i) => i.id).join('');
  it('mengikuti urutan baru tanpa pernah menghilangkan atau menggandakan item', () => {
    expect(id(urutkanMilik(d, ['c', 'a', 'b']))).toBe('cab');
    expect(id(urutkanMilik(d, ['c']))).toBe('cab');
    expect(id(urutkanMilik(d, ['b', 'b', 'x', 'a']))).toBe('bac');
    expect(id(urutkanMilik(d, []))).toBe('abc');
  });
});
