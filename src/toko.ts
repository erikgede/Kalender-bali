import { Platform } from 'react-native';

/**
 * Bagian yang berbeda per toko.
 *
 * App Store (iPhone): ruang sponsor kosong dianggap konten sementara (pedoman 2.1), dan rekening bank untuk
 * mendukung pengembang berisiko ditolak karena tip ke pengembang harus lewat In-App Purchase (3.1.1).
 * Rekening disembunyikan di iPhone. Ruang sponsor disembunyikan di semua platform (28 Des 2026: kotak kosong membuat
 * aplikasi tampak belum selesai); nyalakan SPONSOR_TAMPIL lagi begitu ada sponsor sungguhan.
 */
export const SPONSOR_TAMPIL: boolean = false;
/** Rekening Dukung hanya di web; di Android ikut disembunyikan atas permintaan pemilik (25 Des 2026). */
export const DUKUNG_TAMPIL = Platform.OS === 'web';
/** Pemutar & alarm Puja Tri Sandya. Rekaman berlisensi, lihat src/sandya/rekaman.ts. */
export const SANDYA_TAMPIL: boolean = true;
