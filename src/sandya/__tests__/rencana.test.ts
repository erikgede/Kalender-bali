import { describe, expect, it } from 'vitest';
import { SANDYA_BAWAAN, geserJam, rapikanSandya, rencanaNotifikasi, uraiJam } from '../rencana';

describe('Tri Sandya', () => {
  it('bawaan: semua mati, jam 06:00/12:00/18:00', () => {
    expect(rencanaNotifikasi(SANDYA_BAWAAN)).toEqual([]);
    expect([SANDYA_BAWAAN.pagi.jam, SANDYA_BAWAAN.siang.jam, SANDYA_BAWAAN.sore.jam]).toEqual(['06:00', '12:00', '18:00']);
  });

  it('hanya sesi yang menyala dijadwalkan, dengan kanal & suara sesuai pilihan', () => {
    const s = { ...SANDYA_BAWAAN, pagi: { nyala: true, jam: '05:30' }, sore: { nyala: true, jam: '18:15' } };
    expect(rencanaNotifikasi(s)).toEqual([
      { sesi: 'pagi', jam: 5, menit: 30, kanal: 'sandya-normal', suara: 'tri_sandya_normal.wav', putar: false },
      { sesi: 'sore', jam: 18, menit: 15, kanal: 'sandya-normal', suara: 'tri_sandya_normal.wav', putar: false },
    ]);
    const pelan = rencanaNotifikasi({ ...s, suara: 'Pelan', panjang: 'Lengkap' })[0];
    expect(pelan).toMatchObject({ kanal: 'sandya-pelan', suara: 'tri_sandya_pelan.wav', putar: true });
    const senyap = rencanaNotifikasi({ ...s, senyap: true })[0];
    expect(senyap).toMatchObject({ kanal: 'sandya-senyap', suara: null });
    expect(rencanaNotifikasi(s, 'android')[0].suara).toBe('tri_sandya_normal_android.ogg');
  });

  it('geser jam berputar dalam 24 jam', () => {
    expect(geserJam('23:55', 10)).toBe('00:05');
    expect(geserJam('00:00', -60)).toBe('23:00');
    expect(uraiJam('7:05')).toEqual({ jam: 7, menit: 5 });
  });

  it('data tersimpan rusak/lama dirapikan ke bawaan', () => {
    expect(rapikanSandya(undefined)).toEqual(SANDYA_BAWAAN);
    expect(rapikanSandya({ pagi: { nyala: true, jam: 'x' }, volume: 3 })).toMatchObject({
      pagi: { nyala: true, jam: '06:00' },
      volume: 1,
    });
  });
});
