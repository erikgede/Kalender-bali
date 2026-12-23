import { describe, expect, it } from 'vitest';
import { PURNAMA, TILEM } from '../data/purnama-tilem';
import {
  dariKunci,
  dariNomorHari,
  hitungHari,
  hitungPawukon,
  hitungSasih,
  nomorHari,
  tambahHari,
  tanggalNyepi,
  tithiAkhirHari,
  keKunci,
  teksPenanggal,
  tingkatHariRaya,
  type Tanggal,
} from '..';

const T = (s: string): Tanggal => dariKunci(s)!;

describe('pawukon', () => {
  it('acuan: Galungan 19 Nov 2025 = hari ke-73 (Buda Kliwon Dungulan)', () => {
    const h = hitungHari(T('2025-11-19'));
    expect(h.pawukon.indeks).toBe(73);
    expect(h.wuku).toBe('Dungulan');
    expect(h.wewaran[6]).toBe('Buda');
    expect(h.wewaran[4]).toBe('Kliwon');
    expect(h.rahinan.map((r) => r.nama)).toContain('Galungan');
  });

  // Dicocokkan dengan m.kalenderbali.org (sesi sebelumnya, 6–7 Des 2026).
  it.each([
    ['2026-03-14', 'Wayang', 17, 'Luang,Pepet,Kajeng,Jaya,Kliwon,Urukung,Saniscara,Guru,Erangan,Raja'],
    ['2026-12-06', 'Gumbreg', 14, '—,Menga,Kajeng,Mandala,Paing,Maulu,Redite,Yama,Erangan,Sri'],
    ['2026-12-07', 'Gumbreg', 11, 'Luang,Pepet,Pasah,Sri,Pon,Tungleh,Soma,Ludra,Urungan,Pati'],
  ])('%s: wuku %s, urip %i, wewaran lengkap', (tgl, wuku, urip, wewaran) => {
    const h = hitungHari(T(tgl));
    expect(h.wuku).toBe(wuku);
    expect(h.pawukon.urip).toBe(urip);
    expect(h.wewaran.join(',')).toBe(wewaran);
  });

  it('siklus 210 hari: Galungan & Kuningan berulang', () => {
    for (const [g, k] of [
      ['2025-04-23', '2025-05-03'],
      ['2026-06-17', '2026-06-27'],
      ['2027-01-13', '2027-01-23'],
    ]) {
      expect(hitungHari(T(g)).rahinan.map((r) => r.nama)).toContain('Galungan');
      expect(hitungHari(T(k)).rahinan.map((r) => r.nama)).toContain('Kuningan');
    }
  });

  it('Jaya Tiga, Kala Tiga, Dangu Pat', () => {
    // indeks 70..72 = caturwara Jaya (2), astawara Kala (6)
    const galungan = nomorHari(T('2025-11-19')); // indeks 73
    for (const k of [-3, -2, -1]) {
      const p = hitungPawukon(galungan + k);
      expect(p.caturwara).toBe(2);
      expect(p.astawara).toBe(6);
    }
    const sinta = galungan - 73;
    for (let k = 0; k < 4; k++) expect(hitungPawukon(sinta + k).sangawara).toBe(0);
    expect(hitungPawukon(sinta + 4).sangawara).toBe(1);
  });

  it('Kajeng Kliwon setiap 15 hari', () => {
    let n = 0;
    const awal = T('2026-01-01');
    for (let k = 0; k < 210; k++) {
      if (hitungHari(tambahHari(awal, k)).rahinan.some((r) => r.nama.startsWith('Kajeng Kliwon'))) n++;
    }
    expect(n).toBe(14);
  });
});

describe('sasih', () => {
  it('rumus pengalantaka cocok dengan seluruh tabel Purnama-Tilem 2026–2027', () => {
    const awal = nomorHari(T('2026-01-01'));
    const akhir = nomorHari(T('2027-12-31'));
    for (let n = awal; n <= akhir; n++) {
      let purnama = false;
      let tilem = false;
      for (let t = tithiAkhirHari(n - 1) + 1; t <= tithiAkhirHari(n); t++) {
        if (t % 30 === 15) purnama = true;
        if (t % 30 === 0) tilem = true;
      }
      const tgl = new Date(n * 864e5).toISOString().slice(0, 10);
      expect([tgl, purnama]).toEqual([tgl, tgl in PURNAMA]);
      expect([tgl, tilem]).toEqual([tgl, tgl in TILEM]);
    }
  });

  it('nama sasih dari rumus sama dengan tabel (termasuk nampih Desta 2027)', () => {
    for (const [tgl, nama] of [...Object.entries(PURNAMA), ...Object.entries(TILEM)]) {
      const s = hitungSasih(T(tgl));
      expect([tgl, s.sasih]).toEqual([tgl, nama]);
    }
    expect(hitungSasih(T('2027-05-20')).nampih).toBe(true);
    expect(hitungSasih(T('2027-04-20')).nampih).toBe(false);
  });

  it.each([
    '2010-03-16', '2011-03-05', '2012-03-23', '2013-03-12', '2014-03-31', '2015-03-21', '2016-03-09',
    '2017-03-28', '2018-03-17', '2019-03-07', '2020-03-25', '2021-03-14', '2022-03-03', '2023-03-22',
    '2024-03-11', '2025-03-29', '2026-03-19', '2027-03-08',
  ])('Nyepi %s', (tgl) => {
    const t = T(tgl);
    expect(keKunci(tanggalNyepi(t.tahun))).toBe(tgl);
    expect(hitungHari(t).rahinan[0].nama).toBe('Nyepi');
    expect(hitungSasih(t).tahunSaka).toBe(t.tahun - 78);
  });

  it('tahun Saka berganti saat Nyepi', () => {
    expect(hitungSasih(T('2026-03-18')).tahunSaka).toBe(1947);
    expect(hitungSasih(T('2026-03-19')).tahunSaka).toBe(1948);
    expect(hitungSasih(T('2026-12-07')).tahunSaka).toBe(1948);
  });

  it('di luar tabel diberi label perkiraan', () => {
    expect(hitungSasih(T('2026-06-01')).perkiraan).toBe(false);
    expect(hitungSasih(T('2030-06-01')).perkiraan).toBe(true);
  });

  it('setiap sasih punya tepat satu Purnama dan satu Tilem (1950–2100)', () => {
    let purnama = 0;
    let tilem = 0;
    const awal = nomorHari(T('1950-01-01'));
    const akhir = nomorHari(T('2100-12-31'));
    for (let n = awal; n <= akhir; n++) {
      const s = hitungSasih(dariNomorHari(n));
      if (s.purnama) purnama++;
      if (s.tilem) tilem++;
    }
    expect(Math.abs(purnama - tilem)).toBeLessThanOrEqual(1);
    expect(purnama / ((akhir - awal) / 29.530589)).toBeCloseTo(1, 2);
  });
});

describe('tanggal', () => {
  it('menolak tanggal tidak valid', () => {
    expect(dariKunci('2026-02-30')).toBeNull();
    expect(dariKunci('2028-02-29')).not.toBeNull();
  });
});

describe('rahinan tambahan & penanggal (dicocokkan dengan m.kalenderbali.org dan kalenderbali.com)', () => {
  const nama = (y: number, m: number, d: number) => hitungHari({ tahun: y, bulan: m, hari: d }).rahinan.map((r) => r.nama);
  it('Siwaratri = Purwaning Tilem Kapitu', () => {
    expect(nama(2026, 1, 17)).toContain('Siwaratri');
    expect(nama(2027, 1, 6)).toContain('Siwaratri');
    expect(nama(2027, 1, 7)).not.toContain('Siwaratri');
  });
  it('rangkaian Galungan Januari 2027', () => {
    expect(nama(2027, 1, 10)).toContain('Penyekeban');
    expect(nama(2027, 1, 11)).toContain('Penyajaan');
    expect(nama(2027, 1, 12)).toContain('Penampahan Galungan');
    expect(nama(2027, 1, 13)).toContain('Galungan');
    expect(nama(2027, 1, 14)).toContain('Umanis Galungan');
    expect(nama(2027, 1, 23)).toContain('Kuningan');
    expect(nama(2027, 1, 24)).toContain('Umanis Kuningan');
    expect(nama(2027, 8, 8)).toContain('Penyekeban');
  });
  it('rangkaian Nyepi: Pengerupukan (Tilem Kasanga) dan Ngembak Geni', () => {
    for (const th of [2026, 2027, 2028]) {
      const n = nomorHari(tanggalNyepi(th));
      const d = (k: number) => hitungHari(dariNomorHari(n + k)).rahinan.map((r) => r.nama);
      expect(d(-1)).toContain('Pengerupukan');
      expect(d(-1).some((x) => x.startsWith('Tilem'))).toBe(true);
      expect(d(0)).toContain('Nyepi');
      expect(d(1)).toContain('Ngembak Geni');
      expect(d(2)).not.toContain('Ngembak Geni');
    }
  });
  it('tingkat ring merah: hari raya utama vs rangkaian', () => {
    const tk = (y: number, m: number, d: number) => tingkatHariRaya(hitungHari({ tahun: y, bulan: m, hari: d }).rahinan);
    expect(tk(2027, 1, 13)).toBe('utama'); // Galungan
    expect(tk(2027, 1, 23)).toBe('utama'); // Kuningan
    expect(tk(2027, 1, 6)).toBe('utama'); // Siwaratri
    expect(tk(2027, 1, 12)).toBe('rangkaian'); // Penampahan Galungan
    expect(tk(2027, 2, 17)).toBe('rangkaian'); // Pegatwakan
    expect(tk(2027, 1, 15)).toBeUndefined();
  });
  it('Pegatwakan dan pujawali', () => {
    expect(nama(2027, 2, 17)).toContain('Pegatwakan');
    expect(nama(2026, 12, 25)).toContain('Pujawali Bhatari Sri');
    expect(nama(2026, 12, 21)).toContain('Pujawali Bhatara Brahma');
    expect(nama(2027, 6, 13)).toContain('Pujawali Bhatara Guru');
  });
  it('rangkaian Galungan-Kuningan lainnya (Januari 2027)', () => {
    expect(nama(2027, 1, 7)).toContain('Sugihan Jawa');
    expect(nama(2027, 1, 8)).toContain('Sugihan Bali');
    expect(nama(2027, 1, 16)).toContain('Pemaridan Guru');
    expect(nama(2027, 1, 22)).toContain('Penampahan Kuningan');
  });
  it('rangkaian Saraswati (Mei-Juni 2027)', () => {
    expect(nama(2027, 5, 25)).toContain('Paid-paidan');
    expect(nama(2027, 5, 26)).toContain('Urip');
    expect(nama(2027, 5, 27)).toContain('Pategtegan');
    expect(nama(2027, 5, 28)).toContain('Pangredanaan');
    expect(nama(2027, 5, 29)).toContain('Saraswati');
    expect(nama(2027, 5, 30)).toContain('Banyu Pinaruh');
    expect(nama(2027, 5, 31)).toContain('Soma Ribek');
    expect(nama(2027, 6, 1)).toContain('Sabuh Mas');
    expect(nama(2027, 6, 2)).toContain('Pagerwesi');
  });
  it('penanggal/pangelong; ngunaratri menulis kedua angka', () => {
    const t = (y: number, m: number, d: number) => teksPenanggal(hitungHari({ tahun: y, bulan: m, hari: d }).sasih);
    expect(t(2026, 12, 11)).toBe('Penanggal 2');
    expect(t(2026, 12, 15)).toBe('Penanggal 6/7');
    expect(t(2026, 12, 16)).toBe('Penanggal 8');
    expect(t(2027, 8, 24)).toBe('Pangelong 7/8');
    expect(t(2027, 8, 23)).toBe('Pangelong 6');
    expect(t(2027, 8, 25)).toBe('Pangelong 9');
    expect(t(2027, 12, 28)).toBe('Tilem');
    expect(t(2026, 12, 23)).toBe('Purnama');
  });
});
