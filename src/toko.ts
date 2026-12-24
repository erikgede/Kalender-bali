import { Platform } from 'react-native';

/**
 * Bagian yang berbeda per toko.
 *
 * App Store (iPhone): ruang sponsor kosong dianggap konten sementara (pedoman 2.1), dan rekening bank untuk
 * mendukung pengembang berisiko ditolak karena tip ke pengembang harus lewat In-App Purchase (3.1.1).
 * Keduanya disembunyikan di iPhone. Nyalakan SPONSOR_TAMPIL lagi begitu ada sponsor sungguhan.
 */
export const SPONSOR_TAMPIL = Platform.OS !== 'ios';
export const DUKUNG_TAMPIL = Platform.OS !== 'ios';
/** Pemutar & alarm Puja Tri Sandya: disembunyikan di semua platform sampai ada rekaman berizin (src/sandya/rekaman.ts). */
export const SANDYA_TAMPIL: boolean = false;
