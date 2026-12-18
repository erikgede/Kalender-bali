import { describe, expect, it } from 'vitest';
import { ALUR_PENUH, JEDA_MINI, bacaCatatan, catatHasil, putuskanBola } from '../petunjuk-bola';

const H = 864e5;

describe('aturan petunjuk bola peraga', () => {
  it('pertama buka = alur penuh', () => {
    expect(putuskanBola(bacaCatatan(null), {}, 0, 1000)?.urutan).toEqual(ALUR_PENUH);
  });

  it('dilewati sekali = tampil lagi sekali, dilewati dua kali = berhenti', () => {
    const k = { urutan: ALUR_PENUH };
    let r = catatHasil(bacaCatatan(null), k, 'lewati', 0, 1000);
    expect(putuskanBola(r, {}, 0, 2000)?.urutan).toEqual(ALUR_PENUH);
    r = catatHasil(r, k, 'lewati', 0, 3000);
    expect(putuskanBola(r, {}, 0, 4000)).toBeNull();
  });

  it('selesai = tidak tampil lagi sebelum jeda; setelah jeda bola kecil untuk gerakan yang belum dicoba', () => {
    const r = catatHasil(bacaCatatan(null), { urutan: ALUR_PENUH }, 'selesai', 0, 1);
    expect(putuskanBola(r, {}, 0, H)).toBeNull();
    expect(putuskanBola(r, { ring: 5 }, 0, JEDA_MINI + 2)).toEqual({ urutan: ['naik', 'ciutkan'], mini: 'kartu' });
    expect(putuskanBola(r, { ring: 5, kartu: 5, bulan: 5 }, 0, JEDA_MINI + 2)).toBeNull();
  });

  it('bola kecil hanya sekali per gerakan', () => {
    let r = catatHasil(bacaCatatan(null), { urutan: ALUR_PENUH }, 'selesai', 0, 1);
    const k = putuskanBola(r, {}, 0, JEDA_MINI + 2)!;
    expect(k.mini).toBe('ring');
    r = catatHasil(r, k, 'lewati', 0, JEDA_MINI + 2);
    expect(putuskanBola(r, {}, 0, JEDA_MINI + 3)?.mini).toBe('kartu');
  });

  it('Tampilkan ulang di Pengaturan = alur penuh lagi, lalu kembali normal', () => {
    let r = catatHasil(bacaCatatan(null), { urutan: ALUR_PENUH }, 'selesai', 0, 1);
    expect(putuskanBola(r, {}, 500, 10)?.urutan).toEqual(ALUR_PENUH);
    r = catatHasil(r, { urutan: ALUR_PENUH }, 'selesai', 500, 20);
    expect(putuskanBola(r, {}, 500, 30)).toBeNull();
  });

  it('catatan rusak dibaca sebagai kosong', () => {
    expect(bacaCatatan('{x')).toEqual({ selesai: 0, lewati: 0, waktu: 0, mini: {}, ulang: 0 });
  });
});
