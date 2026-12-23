/**
 * Uji akurasi mesin terhadap sumber publik (dicek 18 Des 2026).
 *
 * Sumber:
 * - Purnama/Tilem + nama sasih: kalenderbali.org/purnamatilem.php (lihat acuan/purnama-tilem.ts)
 * - Detail satu hari (wewaran, wuku, bhatara, ingkel, urip, sasih): m.kalenderbali.org
 * - Galungan/Kuningan 2018–2030: en.wikipedia.org/wiki/Galungan
 * - Nyepi: SKB 3 Menteri 2026 & 2027 (setneg.go.id), publicholidays.co.id (2028), en.wikipedia.org/wiki/Nyepi
 * - Rahinan 2026: detik.com/bali "Jadwal lengkap hari raya Hindu sepanjang tahun 2026"
 * - Libur 2027: setneg.go.id "Inilah SKB 3 Menteri Libur Nasional dan Cuti Bersama 2027"
 *
 * - Nyepi 1983–2100: tabel NYEPI_DATES pustaka vacanza/holidays (MIT; 1983–2025 dari libur resmi
 *   id.wikipedia "Indonesia dalam tahun …", 2020–2050 dari balitrips.com)
 *
 * Tiga selisih yang ditemukan 18 Des (pengalantaka sebelum 2000, nama Tilem ngunaratri, nampih Desta/Sada) sudah
 * diperbaiki; tesnya kini menjadi penjaga.
 *
 * Beda yang SENGAJA dibiarkan: di masa Sasih Kesinambungan (1993–2002) kalenderbali.org menamai Tilem dengan sasih
 * berikutnya dan menaruh Nyepi 1994 pada 13 Mar & 2003 pada 3 Mar; libur resmi (vacanza/holidays, Asia Times
 * 2 Apr 2003) mencatat 12 Apr 1994 & 2 Apr 2003, sama dengan mesin. Untuk 2000 hanya nama Purnama dibandingkan.
 */
import { describe, expect, it } from 'vitest';
import { LIBUR } from '../data/libur';
import { dariKunci, dariNomorHari, hitungHari, keKunci, nomorHari, tanggalNyepi, teksPenanggal, type Tanggal } from '..';
import { NYEPI_RESMI } from './acuan/nyepi';
import { PURNAMA_TILEM_KALENDERBALI_ORG as ACUAN } from './acuan/purnama-tilem';

const T = (s: string): Tanggal => dariKunci(s)!;
const nama = (s: string) => hitungHari(T(s)).rahinan.map((r) => r.nama);

const EJAAN: Record<string, string> = {
  Kepitu: 'Kapitu', Kewulu: 'Kawolu', Kesanga: 'Kasanga', Kedasa: 'Kadasa', Jiyestha: 'Desta', Sadha: 'Sada',
  Ketiga: 'Katiga', Kelima: 'Kalima', Kenam: 'Kanem',
};

/** Peta tanggal -> "Purnama Kapitu" / "Tilem Desta*" (* = nampih). */
function acuan(tahun: number, denganNama = true): Map<string, string> {
  const m = new Map<string, string>();
  for (const baris of ACUAN[tahun].trim().split('\n')) {
    const [tgl, jenis, a, b] = baris.trim().split(/\s+/);
    const nampih = a === 'Mala' || a === 'Nampih';
    const s = EJAAN[nampih ? b : a] ?? (nampih ? b : a);
    m.set(tgl, denganNama ? `${jenis} ${s}${nampih ? '*' : ''}` : jenis);
  }
  return m;
}

function mesin(tahun: number, denganNama = true): Map<string, string> {
  const m = new Map<string, string>();
  for (let n = nomorHari({ tahun, bulan: 1, hari: 1 }); n <= nomorHari({ tahun, bulan: 12, hari: 31 }); n++) {
    const s = hitungHari(dariNomorHari(n)).sasih;
    if (!s.purnama && !s.tilem) continue;
    const jenis = s.purnama ? 'Purnama' : 'Tilem';
    m.set(keKunci(dariNomorHari(n)), denganNama ? `${jenis} ${s.sasih}${s.nampih ? '*' : ''}` : jenis);
  }
  return m;
}

const urut = (m: Map<string, string>) => [...m].sort(([a], [b]) => a.localeCompare(b));

describe('Purnama & Tilem (tanggal) vs kalenderbali.org', () => {
  it.each([2000, 2022, 2025, 2028, 2030, 2033])('%i: semua tanggal Purnama/Tilem sama', (th) => {
    expect(urut(mesin(th, false))).toEqual(urut(acuan(th, false)));
  });

  // Sebelum 6 Jan 2000 = pengalantaka Eka Sungsang ke Pon (dulu mesin 1 hari lebih awal).
  it.each([1950, 1980])('%i: semua tanggal Purnama/Tilem sama (Eka Sungsang ke Pon)', (th) => {
    expect(urut(mesin(th, false))).toEqual(urut(acuan(th, false)));
  });
});

describe('nama sasih Purnama/Tilem vs kalenderbali.org', () => {
  it.each([1950, 1980, 2022, 2025, 2028, 2030, 2033])('%i: semua nama sasih sama (termasuk nampih/mala)', (th) => {
    expect(urut(mesin(th))).toEqual(urut(acuan(th)));
  });

  it('2000 (Sasih Kesinambungan): nama sasih Purnama sama', () => {
    const purnama = (m: Map<string, string>) => urut(m).filter(([, v]) => v.startsWith('Purnama'));
    expect(purnama(mesin(2000))).toEqual(purnama(acuan(2000)));
  });

  // Tilem yang jatuh pada hari ngunaratri (pangelong 15 + penanggal 1) dulu diberi nama sasih berikutnya.
  it.each([
    ['2022-10-25', 'Tilem Kapat'],
    ['2025-05-27', 'Tilem Desta'],
    ['2030-07-30', 'Tilem Kasa'],
    ['2033-03-01', 'Tilem Kawolu'],
  ])('%s = %s', (tgl, harap) => {
    expect(mesin(+tgl.slice(0, 4)).get(tgl)).toBe(harap);
  });

  // Nampih mengikuti tahun Saka (Saka mod 19: 0, 6, 11 = Desta; 3, 8, 14, 16 = Sada); dulu selalu Desta.
  it('2030: nampih Sada (Mala Sadha), bukan Desta', () => {
    expect(mesin(2030).get('2030-05-17')).toBe('Purnama Sada');
    expect(mesin(2030).get('2030-06-15')).toBe('Purnama Sada*');
  });
  it('2022 & 2027: nampih Desta sudah benar', () => {
    expect(acuan(2022).get('2022-05-15')).toBe('Purnama Desta*');
    expect(hitungHari(T('2027-05-20')).sasih.nampih).toBe(true);
  });
});

describe('Siwaratri (Purwaning Tilem Kapitu)', () => {
  it.each(['2026-01-17', '2027-01-06', '2028-01-25'])('%s', (tgl) => {
    expect(nama(tgl)).toContain('Siwaratri');
  });
  // Dulu Siwaratri hilang (2015, 2059, 2090) / palsu (2040, 2071) karena nama Tilem ngunaratri.
  it('2015-01-19 Siwaratri (Tilem Kapitu 20 Jan 2015)', () => {
    expect(nama('2015-01-19')).toContain('Siwaratri');
  });
  it('2040-12-03 bukan Siwaratri', () => {
    expect(nama('2040-12-03')).not.toContain('Siwaratri');
  });
});

describe('Nyepi', () => {
  // 2027: SKB 3 Menteri = 8 Maret (Wikipedia menulis 9 Maret; SKB dan kalenderbali.org dipakai).
  it.each([
    '2024-03-11', '2025-03-29', '2026-03-19', '2027-03-08', '2028-03-26', '2029-03-15', '2030-03-05', '2033-03-31',
  ])('%s', (tgl) => {
    expect(keKunci(tanggalNyepi(T(tgl).tahun))).toBe(tgl);
    expect(nama(tgl)).toContain('Nyepi');
  });
  // 1950-03-19 & 1980-03-18: kalenderbali.org (18 Mar 1980 = Nyepi Saka 1902); 2000-04-04: m.kalenderbali.org.
  it.each(['1950-03-19', '1980-03-18', '2000-04-04'])('%s', (tgl) => {
    expect(keKunci(tanggalNyepi(T(tgl).tahun))).toBe(tgl);
    expect(nama(tgl)).toContain('Nyepi');
  });

  it('1983–2100 sama dengan tabel libur resmi (vacanza/holidays)', () => {
    const beda = Object.entries(NYEPI_RESMI)
      .map(([th, tgl]) => [tgl, keKunci(tanggalNyepi(+th))])
      .filter(([a, b]) => a !== b);
    expect(beda).toEqual([]);
  });

  it('Nyepi, Pengerupukan, Ngembak Geni dan tahun Saka konsisten 1950–2100', () => {
    for (let th = 1950; th <= 2100; th++) {
      const n = nomorHari(tanggalNyepi(th));
      const h = hitungHari(dariNomorHari(n));
      const kemarin = hitungHari(dariNomorHari(n - 1));
      expect([th, h.sasih.nyepi, h.sasih.tahunSaka, h.sasih.sasih]).toEqual([th, true, th - 78, 'Kadasa']);
      expect([th, kemarin.sasih.tahunSaka, kemarin.sasih.tilem, kemarin.sasih.sasih]).toEqual([th, th - 79, true, 'Kasanga']);
    }
  });
});

describe('Galungan & Kuningan 2018–2030 (Wikipedia)', () => {
  it.each([
    ['2018-05-30', '2018-06-09'], ['2018-12-26', '2019-01-05'], ['2019-07-24', '2019-08-03'],
    ['2020-02-19', '2020-02-29'], ['2020-09-16', '2020-09-26'], ['2021-04-14', '2021-04-24'],
    ['2021-11-10', '2021-11-20'], ['2022-06-08', '2022-06-18'], ['2023-01-04', '2023-01-14'],
    ['2023-08-02', '2023-08-12'], ['2024-02-28', '2024-03-09'], ['2024-09-25', '2024-10-05'],
    ['2025-04-23', '2025-05-03'], ['2025-11-19', '2025-11-29'], ['2026-06-17', '2026-06-27'],
    ['2027-01-13', '2027-01-23'], ['2027-08-11', '2027-08-21'], ['2028-03-08', '2028-03-18'],
    ['2028-10-04', '2028-10-14'], ['2029-05-02', '2029-05-12'], ['2029-11-28', '2029-12-08'],
    ['2030-06-26', '2030-07-06'],
  ])('Galungan %s, Kuningan %s', (g, k) => {
    expect(nama(g)).toContain('Galungan');
    expect(nama(k)).toContain('Kuningan');
  });
});

describe('rahinan 2026 vs detik.com (Jadwal hari raya Hindu 2026)', () => {
  it.each([
    ['2026-01-03', 'Tumpek Krulut'], ['2026-01-17', 'Siwaratri'], ['2026-02-07', 'Tumpek Uye'],
    ['2026-03-14', 'Tumpek Wayang'], ['2026-03-18', 'Pengerupukan'], ['2026-03-19', 'Nyepi'],
    ['2026-03-20', 'Ngembak Geni'], ['2026-03-31', 'Paid-paidan'], ['2026-04-02', 'Pategtegan'],
    ['2026-04-03', 'Pangredanaan'], ['2026-04-04', 'Saraswati'], ['2026-04-05', 'Banyu Pinaruh'],
    ['2026-04-06', 'Soma Ribek'], ['2026-04-07', 'Sabuh Mas'], ['2026-04-08', 'Pagerwesi'],
    ['2026-04-18', 'Tumpek Landep'], ['2026-05-23', 'Tumpek Wariga'], ['2026-06-11', 'Sugihan Jawa'],
    ['2026-06-12', 'Sugihan Bali'], ['2026-06-14', 'Penyekeban'], ['2026-06-15', 'Penyajaan'],
    ['2026-06-16', 'Penampahan Galungan'], ['2026-06-17', 'Galungan'], ['2026-06-18', 'Umanis Galungan'],
    ['2026-06-20', 'Pemaridan Guru'], ['2026-06-26', 'Penampahan Kuningan'], ['2026-06-27', 'Kuningan'],
    ['2026-07-22', 'Pegatwakan'], ['2026-10-31', 'Saraswati'], ['2026-11-04', 'Pagerwesi'],
    ['2026-01-13', 'Anggara Kasih Tambir'], ['2026-01-07', 'Buda Cemeng Merakih'], ['2026-01-13', 'Kajeng Kliwon Uwudan'],
    ['2026-01-28', 'Kajeng Kliwon Enyitan'], ['2026-12-09', 'Tilem Kanem'], ['2026-12-23', 'Purnama Kapitu'],
  ])('%s %s', (tgl, r) => {
    expect(nama(tgl)).toContain(r);
  });
});

describe('satu hari lengkap vs m.kalenderbali.org', () => {
  it('18 Mar 1980: 10 wewaran, wuku, bhatara, ingkel, urip, tahun Saka', () => {
    const h = hitungHari(T('1980-03-18'));
    expect(h.wewaran.join(',')).toBe('—,Menga,Kajeng,Laba,Pon,Maulu,Anggara,Brahma,Dadi,Pandita');
    expect(h.wuku).toBe('Klawu'); // kalenderbali.org: Kulawu
    expect(h.bhatara).toBe('Sadana');
    expect(h.ingkel).toBe('Manuk');
    expect(h.pawukon.urip).toBe(10);
    expect(h.sasih.sasih).toBe('Kadasa');
    expect(h.sasih.tahunSaka).toBe(1902);
  });
  it('4 Apr 2000: Anggara Kliwon Prangbakat (Anggara Kasih)', () => {
    const h = hitungHari(T('2000-04-04'));
    expect([h.wewaran[6], h.wewaran[4], h.wuku]).toEqual(['Anggara', 'Kliwon', 'Prangbakat']);
    expect(nama('2000-04-04')).toContain('Anggara Kasih Prangbakat');
  });
  it('18 Des 2026 = Penanggal 10 Kapitu, Saka 1948', () => {
    const s = hitungHari(T('2026-12-18')).sasih;
    expect([teksPenanggal(s), s.sasih, s.tahunSaka]).toEqual(['Penanggal 10', 'Kapitu', 1948]);
  });
});

describe('libur nasional', () => {
  it('2027 sama persis dengan SKB 3 Menteri (setneg.go.id)', () => {
    const libur = LIBUR.filter((l) => l.tanggal.startsWith('2027') && !l.cutiBersama).map((l) => l.tanggal);
    const cuti = LIBUR.filter((l) => l.tanggal.startsWith('2027') && l.cutiBersama).map((l) => l.tanggal);
    expect(libur).toEqual([
      '2027-01-01', '2027-01-05', '2027-02-06', '2027-03-08', '2027-03-10', '2027-03-11', '2027-03-26',
      '2027-03-28', '2027-05-01', '2027-05-06', '2027-05-17', '2027-05-20', '2027-06-01', '2027-06-06',
      '2027-08-15', '2027-08-17', '2027-12-25', '2027-12-26',
    ]);
    expect(cuti).toEqual(['2027-02-05', '2027-03-09', '2027-03-12', '2027-03-15', '2027-03-25', '2027-05-18', '2027-05-19', '2027-12-24']);
  });
});
