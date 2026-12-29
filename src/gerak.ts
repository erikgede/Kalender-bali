/**
 * Rumus gerak bersama (polesan 29 Des). Murni angka, tanpa React Native, supaya bisa dites.
 */

/** Kartu rahinan: tarik sejauh ini = tumpukan terbuka penuh (pemilik 29 Des). */
export const SNAP_KARTU = 146;
/** Kartu rahinan: kelebihan gerak sebelum diam di tempat (px). */
export const LEWAT_KARTU = 7;
export const LAMA_KARTU = 480;

/** Sakelar mode di dock: memipih ke 95%, lalu kembali seperti pegas selama 800 ms. */
export const PIPIH = 0.95;
export const LAMA_PIPIH = 80;
export const LAMA_PEGAS_SAKELAR = 800;

/** Jeda antar kolom roller (ms). */
export const JEDA_KOLOM = 100;

/** Seret urutan otonan/piodalan: baris terangkat 105%, baris lain bergeser 200 ms. */
export const ANGKAT = 1.05;
export const LAMA_GESER_BARIS = 200;

/** Lama menahan tombol Hapus sampai terhapus (ms). */
export const LAMA_TAHAN_HAPUS = 900;

/**
 * Pegas sebagai easing 0..1 dengan kelebihan gerak yang pasti: puncaknya 1 + `lewat`, lalu diam di 1.
 * `puncak` = saat (0..1) puncak itu tercapai.
 * Dipakai lewat Animated.timing supaya lamanya juga pasti (Animated.spring tidak bisa dipatok keduanya).
 */
export function pegas(lewat: number, puncak = 0.45): (x: number) => number {
  // Pegas teredam: puncak pertama setinggi exp(-s * puncak), tepat di x = puncak.
  const s = -Math.log(Math.min(0.9, Math.max(1e-5, lewat))) / puncak;
  const o = Math.PI / puncak;
  const mentah = (x: number) => 1 - Math.exp(-s * x) * (Math.cos(o * x) + (s / o) * Math.sin(o * x));
  const sisa = 1 - mentah(1);
  return (x) => (x <= 0 ? 0 : x >= 1 ? 1 : mentah(x) + sisa * x * x);
}

/** Indeks tujuan baris `dari` yang diseret sejauh `dy`, untuk baris dengan tinggi berbeda-beda. */
export function indeksSeret(tinggi: number[], dari: number, dy: number): number {
  let ke = dari;
  let jarak = 0;
  if (dy > 0) {
    for (let i = dari + 1; i < tinggi.length; i++) {
      if (dy < jarak + tinggi[i] / 2) break;
      jarak += tinggi[i];
      ke = i;
    }
  } else {
    for (let i = dari - 1; i >= 0; i--) {
      if (-dy < jarak + tinggi[i] / 2) break;
      jarak += tinggi[i];
      ke = i;
    }
  }
  return ke;
}

/** Pergeseran baris `i` selama baris `dari` berada di atas urutan `ke`. */
export function geserBaris(tinggi: number[], dari: number, ke: number, i: number): number {
  if (i === dari) {
    const lewat = dari < ke ? tinggi.slice(dari + 1, ke + 1) : tinggi.slice(ke, dari);
    const jumlah = lewat.reduce((a, b) => a + b, 0);
    return dari < ke ? jumlah : jumlah ? -jumlah : 0;
  }
  if (dari < ke && i > dari && i <= ke) return -tinggi[dari];
  if (ke < dari && i >= ke && i < dari) return tinggi[dari];
  return 0;
}

/** Pindahkan satu butir ke urutan lain (array baru). */
export function pindahButir<T>(daftar: readonly T[], dari: number, ke: number): T[] {
  const d = [...daftar];
  const [x] = d.splice(dari, 1);
  d.splice(ke, 0, x);
  return d;
}
