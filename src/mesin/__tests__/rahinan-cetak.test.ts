import { describe, expect, it } from 'vitest';
import { hariRahinan, keKunci } from '..';

/** Semua tanggal 2027 (BB-TT) untuk satu nama rahinan persis. */
const hari2027 = hariRahinan({ tahun: 2027, bulan: 1, hari: 1 }, 365);
const tanggal = (nama: string) =>
  hari2027.filter((h) => h.rahinan.some((r) => r.nama === nama)).map((h) => keKunci(h.tanggal).slice(5));

/** Tanggal pembanding dibaca dari kalender cetak 2027 milik pemilik proyek. */
describe('rahinan tambahan, dicocokkan dengan kalender cetak 2027', () => {
  it.each([
    ['Hari Bhatari Sri', ['01-29', '03-05', '04-09', '05-14', '06-18', '08-27', '10-01', '11-05', '12-10']],
    ['Pujawali Bhatari Sri', ['07-23']],
    ['Ulihan', ['01-17', '08-15']],
    ['Pemacekan Agung', ['01-18', '08-16']],
    ['Buda Kliwon Matal', ['03-24', '10-20']],
    ['Buda Kliwon Ugu', ['04-28', '11-24']],
    ['Buda Kliwon Gumbreg', ['07-07']],
    ['Pemujaan Bhatara Brahma', ['03-16', '10-12']],
    ['Soma Umanis Tolu', ['06-28']],
    ['Melasti', ['03-05']],
    ['Nangluk Merana', ['12-28']],
    ['Kajeng Kliwon Pamelastali', ['05-23', '12-19']],
    ['Kajeng Kliwon Enyitan', ['01-08', '02-07', '03-09', '04-08', '05-08', '06-07', '07-07', '08-06', '09-05', '10-05', '11-04', '12-04']],
    ['Kajeng Kliwon Uwudan', ['01-23', '02-22', '03-24', '04-23', '06-22', '07-22', '08-21', '09-20', '10-20', '11-19']],
  ])('%s', (nama, harap) => {
    expect(tanggal(nama)).toEqual(harap);
  });

  it('Buda Kliwon yang sudah punya nama sendiri tidak disebut dua kali', () => {
    const buda = hari2027.flatMap((h) => h.rahinan.map((r) => r.nama)).filter((n) => n.startsWith('Buda Kliwon'));
    expect(new Set(buda)).toEqual(new Set(['Buda Kliwon Matal', 'Buda Kliwon Ugu', 'Buda Kliwon Gumbreg']));
  });

  it('paling banyak 3 rahinan sehari di 2027, muat di batas titik mode bulan', () => {
    expect(Math.max(...hari2027.map((h) => h.rahinan.length))).toBeLessThanOrEqual(3);
  });
});
