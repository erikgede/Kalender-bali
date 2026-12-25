/**
 * Update 0.1.9 -> 0.2.x tidak boleh menghapus data pengguna.
 * Fixture di bawah = bentuk data yang ditulis versi 0.1.9 (commit 7ce3275) ke AsyncStorage.
 */
// @ts-ignore -- modul Node hanya dipakai di tes (proyek tidak memasang @types/node)
import { readFileSync, readdirSync, statSync } from 'node:fs';
// @ts-ignore -- idem
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bacaCadangan } from '../../data/cadangan';
import { BAWAAN, type Pengaturan } from '../pengaturan-dasar';
import { KUNCI_SIMPAN, bacaMilik, gabungMilikAwal, gabungPengaturan } from '../simpanan';
import type { ItemMilik } from '../milik';

/** Pengaturan 0.1.9: belum ada efekSuara, getarHalus, notifOtonan, notifLibur; otonan ikut daftar `pengingat`. */
const PENGATURAN_019 = {
  bahasa: 'id',
  tema: 'Terang',
  huruf: 'A+',
  animasi: false,
  indikatorRahinan: true,
  indikatorLibur: false,
  ejaan: 'Keliwon',
  notifikasi: true,
  pengingat: ['Kajeng Kliwon', 'Purnama', 'Tilem', 'Hari raya besar', 'Otonan dan odalan saya'],
  waktuPengingat: 'Keduanya',
  petunjukUlang: 1765000000000,
  triSandya: {
    pagi: { nyala: true, jam: '05:30' },
    siang: { nyala: false, jam: '12:00' },
    sore: { nyala: true, jam: '18:15' },
    panjang: 'Lengkap',
    suara: 'Pelan',
    senyap: false,
    volume: 0.55,
  },
};

const MILIK_019: ItemMilik[] = [
  { id: '1765000000000-ab12c', jenis: 'otonan', nama: 'Putu', indeks: 73, lahir: '2020-01-15' },
  { id: '1765000000001-xy98z', jenis: 'odalan', nama: 'Pura Dalem', indeks: 12 },
  { id: '1765000000002-qq11w', jenis: 'otonan', nama: 'Wayan (tanpa tgl lahir)', indeks: 140 },
];

declare const __dirname: string;

const AWAL: Pengaturan = BAWAAN;

// Pilihan panjang (Gayatri saja/Lengkap) dihapus di 0.3.0: field lama dibuang, sisanya tetap.
const { panjang: _panjang, ...SANDYA_030 } = PENGATURAN_019.triSandya;

describe('update 0.1.9 -> 0.2.x: kunci penyimpanan', () => {
  it('nama kunci sama dengan 0.1.x (ganti nama = data lama tidak terbaca)', () => {
    expect(KUNCI_SIMPAN).toEqual({
      pengaturan: 'kb-pengaturan',
      milik: 'kb-milik',
      ring: 'kb-ring',
      premium: 'kb-premium',
      slot: 'kb-slot',
    });
  });

  it('tidak ada kunci data pengguna baru yang ditulis di luar KUNCI_SIMPAN', () => {
    const berkas: string[] = [];
    const jalan = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) {
          if (n !== '__tests__') jalan(p);
        } else if (/\.tsx?$/.test(n)) berkas.push(p);
      }
    };
    jalan(join(__dirname, '../..'));
    const kunci = new Set<string>();
    for (const b of berkas) for (const m of readFileSync(b, 'utf8').matchAll(/['"](kb-[a-z0-9-]+)['"]/g)) kunci.add(m[1]);
    const dikenal = new Set<string>(Object.values(KUNCI_SIMPAN));
    // Penanda petunjuk sekali tampil (kb-hint-*, kb-ajak-*) boleh hilang tanpa merugikan pengguna.
    const lain = [...kunci].filter((k) => !dikenal.has(k) && !/^kb-(hint|ajak)/.test(k));
    expect(lain).toEqual([]);
  });

  it('id paket aplikasi tidak berubah (paket baru = aplikasi lain, data tidak ikut)', () => {
    const app = JSON.parse(readFileSync(join(__dirname, '../../../app.json'), 'utf8')).expo;
    expect(app.android.package).toBe('id.blibali.kalenderbali');
    expect(app.ios.bundleIdentifier).toBe('id.blibali.kalenderbali');
    expect(app.android.allowBackup).toBe(true);
  });
  it('izin Android: alarm tepat waktu diminta, izin bawaan yang tak dipakai diblokir', () => {
    const a = JSON.parse(readFileSync(join(__dirname, '../../../app.json'), 'utf8')).expo.android;
    expect(a.permissions).toContain('android.permission.SCHEDULE_EXACT_ALARM');
    // USE_EXACT_ALARM butuh formulir deklarasi Play; sengaja tidak dipakai.
    expect(a.permissions).not.toContain('android.permission.USE_EXACT_ALARM');
    expect(a.blockedPermissions).toEqual(
      expect.arrayContaining([
        'android.permission.SYSTEM_ALERT_WINDOW',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
      ]),
    );
  });

});

describe('update 0.1.9 -> 0.2.x: pengaturan', () => {
  it('semua pilihan lama tetap, pengaturan baru diisi bawaan', () => {
    const p = gabungPengaturan(AWAL, JSON.stringify(PENGATURAN_019));
    expect(p).toMatchObject({
      bahasa: 'id',
      tema: 'Terang',
      huruf: 'A+',
      animasi: false,
      indikatorLibur: false,
      ejaan: 'Keliwon',
      waktuPengingat: 'Keduanya',
      triSandya: SANDYA_030,
    });
    expect(p.efekSuara).toBe(true);
    expect(p.getarHalus).toBe(true);
    expect(p.notifLibur).toBe(true);
    // Otonan dulu ada di daftar pengingat -> sakelar kategori otonan menyala.
    expect(p.notifOtonan).toBe(true);
  });

  it('bahasa: pasang baru Indonesia, pilihan English yang tersimpan tetap', () => {
    expect(gabungPengaturan(AWAL, null).bahasa).toBe('id');
    expect(gabungPengaturan(AWAL, JSON.stringify({ ...PENGATURAN_019, bahasa: 'en' })).bahasa).toBe('en');
  });

  it('otonan dulu dimatikan -> sakelar otonan tetap mati', () => {
    const lama = { ...PENGATURAN_019, pengingat: ['Purnama', 'Tilem'] };
    expect(gabungPengaturan(AWAL, JSON.stringify(lama)).notifOtonan).toBe(false);
  });

  it('pengaturan 0.2.x dibaca ulang persis sama', () => {
    const kini: Pengaturan = { ...BAWAAN, tema: 'Terang', notifLibur: false, efekSuara: false, pengingat: ['Tumpek'] };
    expect(gabungPengaturan(AWAL, JSON.stringify(kini))).toEqual(kini);
  });

  it('perubahan sebelum data selesai dimuat tidak menimpa pengaturan lama', () => {
    const p = gabungPengaturan(AWAL, JSON.stringify(PENGATURAN_019), { tema: 'Gelap' });
    expect(p.tema).toBe('Gelap');
    expect(p.ejaan).toBe('Keliwon');
    expect(p.triSandya.pagi).toEqual({ nyala: true, jam: '05:30' });
  });

  it('belum pernah disimpan / rusak -> bawaan', () => {
    expect(gabungPengaturan(AWAL, null)).toEqual(AWAL);
    expect(gabungPengaturan(AWAL, '{rusak')).toEqual(AWAL);
  });
});

describe('update 0.1.9 -> 0.2.x: otonan & piodalan', () => {
  it('daftar lama terbaca utuh', () => {
    expect(bacaMilik(JSON.stringify(MILIK_019))).toEqual(MILIK_019);
  });

  it('belum ada data -> kosong; data rusak -> null (tidak ditimpa)', () => {
    expect(bacaMilik(null)).toEqual([]);
    expect(bacaMilik('[{"id":')).toBeNull();
    expect(bacaMilik('{"a":1}')).toBeNull();
  });

  it('otonan yang ditambah sebelum data selesai dimuat digabung, bukan menggantikan', () => {
    const baru: ItemMilik = { id: 'baru-1', jenis: 'otonan', nama: 'Made', indeks: 5, lahir: '2024-03-01' };
    expect(gabungMilikAwal(MILIK_019, [baru])).toEqual([...MILIK_019, baru]);
    expect(gabungMilikAwal(MILIK_019, [MILIK_019[0]])).toEqual(MILIK_019);
  });
});

describe('update 0.1.9 -> 0.2.x: file cadangan', () => {
  it('file cadangan dari 0.1.9 bisa diimpor di 0.2.x', () => {
    const f = {
      format: 'kalender-bali-cadangan',
      versi: 1,
      aplikasi: '0.1.9',
      dibuat: '2026-12-14T10:00:00.000Z',
      data: { pengaturan: PENGATURAN_019, milik: MILIK_019, ring: '10' },
    };
    const h = bacaCadangan(JSON.stringify(f));
    expect(h.ok).toBe(true);
    if (!h.ok) return;
    expect(h.file.data.milik).toEqual(MILIK_019);
    expect(h.file.data.ring).toBe('10');
    expect(h.file.data.pengaturan.notifOtonan).toBe(true);
    expect(h.file.data.pengaturan.triSandya).toEqual(SANDYA_030);
  });
});
