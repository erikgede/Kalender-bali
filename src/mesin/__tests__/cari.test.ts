import { describe, expect, it } from 'vitest';
import { cariRahinan, dariKunci, hariRahinan, hitungHari, indeksDari, keKunci, tanggalBerikutnya } from '..';

const T = (s: string) => dariKunci(s)!;

describe('pencarian', () => {
  it('otonan: tanggal berikutnya punya wewaran yang sama dengan tanggal lahir', () => {
    const lahir = hitungHari(T('1995-08-17'));
    const hasil = tanggalBerikutnya(T('2026-12-07'), lahir.pawukon.indeks, 3);
    expect(hasil.map(keKunci)).toEqual(['2027-04-01', '2027-10-28', '2028-05-25']);
    for (const t of hasil) expect(hitungHari(t).wewaran.join()).toBe(lahir.wewaran.join());
  });

  it('wewaran ke tanggal: Buda Kliwon Ugu (sama dengan demo)', () => {
    const hasil = tanggalBerikutnya(T('2026-12-07'), indeksDari(3, 25), 2);
    expect(hasil.map(keKunci)).toEqual(['2027-04-28', '2027-11-24']);
    expect(hitungHari(hasil[0]).wewaran[4]).toBe('Kliwon');
  });

  it('hari ini ikut dihitung bila cocok', () => {
    const h = hitungHari(T('2026-12-07'));
    expect(keKunci(tanggalBerikutnya(T('2026-12-07'), h.pawukon.indeks, 1)[0])).toBe('2026-12-07');
  });

  it('cari rahinan Galungan', () => {
    const hasil = cariRahinan('galungan', T('2026-12-07'), 2);
    expect(hasil.map((x) => keKunci(x.hari.tanggal))).toEqual(['2027-01-13', '2027-08-11']);
  });

  it('rahinan Desember 2026', () => {
    const d = hariRahinan(T('2026-12-01'), 31).map((h) => `${h.tanggal.hari}:${h.rahinan.map((r) => r.nama).join('+')}`);
    expect(d).toContain('9:Tilem Kanem+Kajeng Kliwon');
    expect(d).toContain('23:Purnama Kapitu+Buda Cemeng Warigadean');
  });
});
