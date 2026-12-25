/**
 * Rekaman Puja Tri Sandya lengkap. Alarm hanya membunyikan "Om, Om, Om" (berkas suara notifikasi); ketuk = lengkap.
 * Dilantunkan & dimiliki Dwi Setyawan, dipakai dengan perjanjian lisensi tertulis 25 Des 2026. Syaratnya:
 * nama PELANTUN tampil di layar Tentang (pilihan pemilik 25 Des); lafal dan urutan mantram tidak diubah; rekaman tidak disebar terpisah dari app.
 * Semua berkas dibuat oleh scripts/potong-sandya.sh. Suara notifikasi terdaftar di app.json (expo-notifications).
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
export const REKAMAN: number = require('../../assets/audio/tri-sandya.m4a');
/** Wajib tampil persis begini (Pasal 5 perjanjian lisensi). */
export const PELANTUN = 'Dwi Setyawan';
