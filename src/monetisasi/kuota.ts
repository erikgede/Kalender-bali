/**
 * Slot "seperti level game" (logika murni, tanpa penyimpanan, supaya mudah dites).
 * Slot terpakai disimpan sebagai kunci unik: membuka orang/pura yang sama lagi tidak memakai slot baru.
 * Menghapus data tidak mengembalikan slot (supaya tidak bisa hapus-cari berulang).
 */
export interface Slot {
  /** Slot tambahan dari iklan berhadiah (permanen). */
  bonus: number;
  /** Kunci yang sudah memakai slot, urut waktu. */
  dipakai: string[];
}

export const SLOT_KOSONG: Slot = { bonus: 0, dipakai: [] };

export const kunciLahir = (lahir: string) => `lahir:${lahir}`;
export const kunciPura = (indeks: number, nama: string) => `pura:${indeks}:${nama.trim().toLowerCase()}`;

export const totalSlot = (s: Slot, gratis: number) => gratis + s.bonus;
export const sisaSlot = (s: Slot, gratis: number) => Math.max(0, totalSlot(s, gratis) - s.dipakai.length);
export const sudahDipakai = (s: Slot, k: string) => s.dipakai.includes(k);

export function pakaiSlot(s: Slot, k: string): Slot {
  return sudahDipakai(s, k) ? s : { ...s, dipakai: [...s.dipakai, k] };
}

export function tambahSlot(s: Slot): Slot {
  return { ...s, bonus: s.bonus + 1 };
}

/**
 * Slot awal saat fitur ini pertama kali aktif (update dari versi tanpa iklan):
 * data yang sudah tersimpan dihitung sebagai slot terpakai, dan bila lebih dari jatah gratis
 * diberi bonus supaya pengguna lama tidak kehilangan apa pun.
 */
export function slotAwal(kunci: string[], gratis: number): Slot {
  const dipakai = [...new Set(kunci)];
  return { bonus: Math.max(0, dipakai.length - gratis), dipakai };
}
