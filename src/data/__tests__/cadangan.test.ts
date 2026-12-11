import { describe, expect, it } from 'vitest';
import { bacaCadangan, buatCadangan, gabungMilik, namaFileCadangan, rapikanPengaturan, ringkasCadangan } from '../cadangan';
import { BAWAAN } from '../../state/pengaturan-dasar';
import type { ItemMilik } from '../../state/milik';

const putu: ItemMilik = { id: 'a1', jenis: 'otonan', nama: 'Putu', indeks: 73, lahir: '2020-01-15' };
const pura: ItemMilik = { id: 'b2', jenis: 'odalan', nama: 'Pura Desa', indeks: 12 };

describe('cadangan', () => {
  it('ekspor lalu impor menghasilkan data yang sama (pulang-pergi)', () => {
    const pengaturan = { ...BAWAAN, tema: 'Terang' as const, ejaan: 'Keliwon' as const, petunjukUlang: 123 };
    const f = buatCadangan({ pengaturan, milik: [putu, pura], ring: '10' }, '0.1', new Date('2026-12-09T05:00:00Z'));
    const h = bacaCadangan(JSON.stringify(f));
    expect(h.ok).toBe(true);
    if (!h.ok) return;
    expect(h.file.data.milik).toEqual([putu, pura]);
    expect(h.file.data.ring).toBe('10');
    expect(h.file.data.pengaturan).toEqual({ ...pengaturan, petunjukUlang: 0 });
    expect(h.file.dibuat).toBe('2026-12-09T05:00:00.000Z');
    expect(ringkasCadangan(h.file)).toMatchObject({ otonan: 1, odalan: 1 });
  });

  it('menolak file yang bukan cadangan', () => {
    expect(bacaCadangan('')).toEqual({ ok: false, alasan: 'kosong' });
    expect(bacaCadangan('halo')).toEqual({ ok: false, alasan: 'bukan-json' });
    expect(bacaCadangan('{"a":1}')).toEqual({ ok: false, alasan: 'bukan-cadangan' });
    expect(bacaCadangan('[1,2]')).toEqual({ ok: false, alasan: 'bukan-cadangan' });
    expect(bacaCadangan(JSON.stringify({ format: 'kalender-bali-cadangan', versi: 99, data: {} }))).toEqual({
      ok: false,
      alasan: 'versi-baru',
    });
  });

  it('menerima BOM dan membuang item/nilai yang rusak', () => {
    const teks =
      '﻿' +
      JSON.stringify({
        format: 'kalender-bali-cadangan',
        versi: 1,
        data: {
          pengaturan: { tema: 'Ungu', huruf: 'A++', pengingat: ['Purnama', 'Palsu'], triSandya: { pagi: { nyala: true, jam: '5:30' } } },
          milik: [putu, { jenis: 'otonan', indeks: 300 }, { jenis: 'lain', indeks: 1 }, { jenis: 'odalan', indeks: 5, nama: '  ' }, 'x'],
          ring: 'banyak',
        },
      });
    const h = bacaCadangan(teks);
    expect(h.ok).toBe(true);
    if (!h.ok) return;
    expect(h.file.data.milik.map((x) => x.nama)).toEqual(['Putu', 'tanpa nama']);
    expect(h.file.data.ring).toBe('3');
    expect(h.file.data.pengaturan.tema).toBe('Gelap');
    expect(h.file.data.pengaturan.huruf).toBe('A++');
    expect(h.file.data.pengaturan.pengingat).toEqual(['Purnama']);
    expect(h.file.data.pengaturan.triSandya.pagi).toEqual({ nyala: true, jam: '05:30' });
  });

  it('pengaturan kosong = bawaan', () => {
    expect(rapikanPengaturan(undefined)).toEqual(BAWAAN);
  });

  it('gabung tidak menduplikasi dan menjaga id unik', () => {
    const sama = { ...putu, id: 'lain', nama: 'putu' };
    const bentrok = { ...pura, id: 'a1', nama: 'Pura Dalem' };
    const g = gabungMilik([putu], [sama, bentrok, pura]);
    expect(g.ditambah).toBe(2);
    expect(g.daftar.map((x) => x.nama)).toEqual(['Putu', 'Pura Dalem', 'Pura Desa']);
    expect(new Set(g.daftar.map((x) => x.id)).size).toBe(3);
  });

  it('nama file memakai tanggal lokal', () => {
    expect(namaFileCadangan(new Date(2026, 11, 9))).toBe('kalender-bali-cadangan-2026-12-09.json');
  });
});
