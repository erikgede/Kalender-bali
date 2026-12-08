import { describe, expect, it } from 'vitest';
import { bacaLinkIsian, linkLaporan, perangkatDariUA } from '../form';

const CONTOH =
  'https://docs.google.com/forms/d/e/1FAIpQLSabc/viewform?usp=pp_url&entry.111=Usulan+fitur&entry.222=2&entry.333=3&entry.444=4&entry.555=5&entry.666=6&entry.777=7';

describe('form laporan', () => {
  it('kosong = belum dipasang', () => {
    expect(bacaLinkIsian('')).toBeNull();
    expect(bacaLinkIsian('https://contoh.com/viewform?entry.1=x')).toBeNull();
  });

  it('membaca nomor entry sesuai urutan pertanyaan', () => {
    const f = bacaLinkIsian(CONTOH)!;
    expect(f.dasar).toBe('https://docs.google.com/forms/d/e/1FAIpQLSabc/viewform');
    expect(f.entri.jenis).toBe('entry.111');
    expect(f.entri.kontak).toBe('entry.777');
  });

  it('membuat link terisi otomatis dan melewati isian kosong', () => {
    const f = bacaLinkIsian(CONTOH)!;
    const url = linkLaporan(f, { jenis: 'Usulan fitur', cerita: 'Pengingat & odalan', kontak: ' ' });
    expect(url).toBe(
      'https://docs.google.com/forms/d/e/1FAIpQLSabc/viewform?usp=pp_url&entry.111=Usulan%20fitur&entry.222=Pengingat%20%26%20odalan',
    );
  });

  it('meringkas perangkat', () => {
    expect(perangkatDariUA('Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36')).toBe('Android 14 (SM-A546E)');
    expect(perangkatDariUA('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit')).toBe('Android 10');
    expect(perangkatDariUA('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)')).toBe('iPhone iOS 18.1');
  });
});
