import { describe, expect, it } from 'vitest';
import {
  cariRahinan,
  dariKunci,
  hariRahinan,
  hitungHari,
  indeksCocok,
  indeksDari,
  tanggalDalamTahun,
  keKunci,
  tanggalBerikutnya,
} from '..';

const T = (s: string) => dariKunci(s)!;

describe('pencarian', () => {
  it('sebutan daerah Tumpek Wariga (Uduh, Bubuh, Pengarah) dan Kandang ikut ketemu', () => {
    for (const k of ['Tumpek Uduh', 'tumpek bubuh', 'Pengarah', 'uduh']) {
      expect(cariRahinan(k, T('2026-12-07'), 1)[0]?.nama).toBe('Tumpek Wariga');
    }
    expect(cariRahinan('Tumpek Kandang', T('2026-12-07'), 1)[0]?.nama).toBe('Tumpek Uye');
  });
  it('ejaan kalender cetak dan rahinan baru ikut ketemu', () => {
    const c = (k: string) => cariRahinan(k, T('2026-12-23'), 2).map((x) => `${keKunci(x.hari.tanggal)} ${x.nama}`);
    expect(c('Soma Umanis Tulu')[0]).toBe('2027-06-28 Soma Umanis Tolu');
    expect(c('Bhatari Shri')).toEqual(['2026-12-25 Pujawali Bhatari Sri', '2027-01-29 Hari Bhatari Sri']);
    expect(c('Watugunung Runtuh')[0]).toBe('2027-05-23 Kajeng Kliwon Pamelastali');
    expect(c('Kajeng Kliwon')[0]).toBe('2026-12-24 Kajeng Kliwon Uwudan');
    expect(c('melasti')[0]).toBe('2027-03-05 Melasti');
  });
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
    const d = hariRahinan(T('2026-12-01'), 31).map(
      (h) => `${h.tanggal.hari}:${h.rahinan.map((r) => r.nama).join('+')}`,
    );
    expect(d).toContain('9:Tilem Kanem+Nangluk Merana+Buda Kliwon Gumbreg+Kajeng Kliwon Uwudan');
    expect(d).toContain('23:Purnama Kapitu+Buda Cemeng Warigadean');
  });
});

describe('otonan dari wewaran', () => {
  it('Saptawara + Pancawara + Wuku = satu hari pawukon', () => {
    // Buda Kliwon Ugu
    expect(indeksCocok({ sapta: 3, panca: 4, wuku: 25 })).toEqual([indeksDari(3, 25)]);
  });
  it('kombinasi mustahil = kosong', () => {
    expect(indeksCocok({ sapta: 3, panca: 0, wuku: 25 })).toEqual([]);
  });
  it('tanpa wuku: Anggara Kliwon = 6 kemungkinan, tiap 35 hari', () => {
    const c = indeksCocok({ sapta: 2, panca: 4, wuku: null });
    expect(c).toHaveLength(6);
    for (let k = 1; k < 6; k++) expect(c[k] - c[k - 1]).toBe(35);
    for (const i of c) {
      const t = tanggalBerikutnya(T('2026-12-13'), i, 1)[0];
      expect(hitungHari(t).wewaran[6]).toBe('Anggara');
      expect(hitungHari(t).wewaran[4]).toBe('Kliwon');
    }
  });
});

describe('tanggal lahir dari wewaran + tahun', () => {
  it('17 Agustus 1995 ditemukan lagi dari wewaran dan tahunnya', () => {
    const lahir = hitungHari(T('1995-08-17'));
    const hasil = tanggalDalamTahun(1995, [lahir.pawukon.indeks]).map(keKunci);
    expect(hasil).toContain('1995-08-17');
    expect(hasil.length).toBeGreaterThanOrEqual(1);
    expect(hasil.length).toBeLessThanOrEqual(2);
  });
  it('tanpa wuku: tiap 35 hari dalam setahun', () => {
    const hasil = tanggalDalamTahun(2026, indeksCocok({ sapta: 2, panca: 4, wuku: null }));
    expect(hasil.length).toBeGreaterThanOrEqual(10);
    for (const t of hasil) expect(hitungHari(t).wewaran[6] + hitungHari(t).wewaran[4]).toBe('AnggaraKliwon');
  });
});
