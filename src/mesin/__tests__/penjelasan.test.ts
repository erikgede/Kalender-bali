import { describe, expect, it } from 'vitest';
import { hariRahinan } from '../cari';
import { PENJELASAN, cocokKamus, daftarKamus, kunciPenjelasan } from '../../penjelasan/isi';
import { EN } from '../../bahasa/en';

describe('penjelasan rahinan', () => {
  it('setiap rahinan dari mesin punya penjelasan sendiri (bukan entri libur)', () => {
    const hari = hariRahinan({ tahun: 2026, bulan: 1, hari: 1 }, 730);
    for (const h of hari) for (const r of h.rahinan) expect(kunciPenjelasan(r.nama), r.nama).not.toBe('libur');
  });
  it('tumpek dan buda cemeng khusus dikenali', () => {
    expect(kunciPenjelasan('Tumpek Landep')).toBe('tumpek-landep');
    expect(kunciPenjelasan('Tumpek Sinta')).toBe('tumpek');
    expect(kunciPenjelasan('Buda Cemeng Klawu')).toBe('buda-cemeng-klawu');
    expect(kunciPenjelasan('Hari Suci Nyepi (Tahun Baru Saka 1948)', true)).toBe('nyepi');
    expect(kunciPenjelasan('Idulfitri 1447 H', true)).toBe('libur-idulfitri');
  });
  it('setiap entri kamus muncul dalam ~14 bulan', () => {
    const hari = hariRahinan({ tahun: 2026, bulan: 12, hari: 9 }, 430);
    for (const { kunci } of daftarKamus())
      expect(hari.some((h) => h.rahinan.some((r) => cocokKamus(kunci, r.nama))), kunci).toBe(true);
  });
  it('semua teks penjelasan punya padanan English', () => {
    for (const p of Object.values(PENJELASAN)) {
      expect(EN[p.makna], p.nama).toBeTruthy();
      if (p.umum) expect(EN[p.umum], p.nama).toBeTruthy();
    }
  });
});

describe('penjelasan libur nasional', () => {
  it('setiap libur di data SKB punya penjelasan sendiri', async () => {
    const { LIBUR } = await import('../data/libur');
    for (const l of LIBUR) expect(kunciPenjelasan(l.nama, true), l.nama).not.toBe('libur');
  });
});
