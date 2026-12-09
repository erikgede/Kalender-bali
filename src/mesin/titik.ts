import type { HariBali } from "./hari";

export type Titik = "kuning" | "plus" | "merah";

/**
 * Titik di bawah tanggal (mode bulan & beranda), paling banyak 4:
 * maks. 3 kuning (satu per rahinan; lebih dari 3 = 2 kuning + "+") lalu 1 merah bila libur nasional/cuti bersama.
 */
export function daftarTitik(
  h: HariBali,
  rahinan: boolean,
  libur: boolean,
): Titik[] {
  const out: Titik[] = [];
  if (rahinan) {
    const n = h.rahinan.length;
    if (n <= 3) for (let i = 0; i < n; i++) out.push("kuning");
    else out.push("kuning", "kuning", "plus");
  }
  if (libur && h.libur.length) out.push("merah");
  return out;
}
