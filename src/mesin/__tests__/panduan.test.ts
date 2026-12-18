import { describe, expect, it } from 'vitest';
import { TOPIK_PANDUAN, teksTerjemahPanduan } from '../../penjelasan/panduan';
import { WUKU } from '../pawukon';
import { EN } from '../../bahasa/en';

describe('panduan dan kamus', () => {
  it('semua teks panduan punya padanan English', () => {
    for (const s of teksTerjemahPanduan()) expect(EN[s], s).toBeTruthy();
  });
  it('lima topik dengan kunci unik, 30 wuku', () => {
    expect(TOPIK_PANDUAN.map((t) => t.kunci)).toEqual(['wewaran', 'wuku', 'ingkel', 'sasih', 'glosarium']);
    const wuku = TOPIK_PANDUAN.find((t) => t.kunci === 'wuku')!;
    expect(wuku.bagian[0].baris).toHaveLength(WUKU.length);
    expect(wuku.bagian[0].baris[0].detail).toContain('Ingkel Wong');
  });
});
