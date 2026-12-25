/** Pemutar di layar Tri Sandya yang sedang terpasang: `putar` memulai mantram bila belum berbunyi. */
let aktif: (() => void) | null = null;

export function daftarkanPemutar(putar: () => void): () => void {
  aktif = putar;
  return () => {
    if (aktif === putar) aktif = null;
  };
}

/** false = layar Tri Sandya belum terbuka, jadi harus dibuka dulu. */
export function putarDiLayarTerbuka(): boolean {
  if (!aktif) return false;
  aktif();
  return true;
}
