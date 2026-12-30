/**
 * Jalur panah tombol "Kembali ke hari ini": keliling kotak kalender (bidang 36 x 36), mulai dan berakhir di titik yang
 * sama di sisi kiri, berlawanan arah jarum jam. Murni (tanpa React Native) supaya bisa dites.
 */
export const BIDANG_PANAH = 36;
export const KOTAK = { x: 5.5, y: 7.5, w: 25, h: 23.5, r: 5 } as const;
/** Titik mulai = titik berhenti kepala panah di sisi kiri. */
export const MULAI_Y = 16.4;
/** Celah antara titik mulai dan ekor garis, supaya ujung panah terbaca saat berhenti. */
export const CELAH = 9.2;

const { x, y, w, h, r } = KOTAK;
const [ka, ba] = [x + w, y + h];
const SUDUT = (Math.PI / 2) * r;

type Titik = { s: number; x: number; y: number; a: number };

/** Titik di sepanjang jalur: jarak tempuh s, posisi, dan arah kepala (derajat, menurun terus supaya tidak berbalik). */
function susun(): Titik[] {
  const t: Titik[] = [{ s: 0, x, y: MULAI_Y, a: 90 }];
  const akhir = () => t[t.length - 1];
  const lurus = (px: number, py: number) => {
    const p = akhir();
    t.push({ s: p.s + Math.hypot(px - p.x, py - p.y), x: px, y: py, a: p.a });
  };
  // Belokan kiri mengelilingi pusat (cx, cy), dibagi 6 supaya kepala panah mengikuti lengkung.
  const belok = (cx: number, cy: number) => {
    const p = akhir();
    const mulai = Math.atan2(p.y - cy, p.x - cx);
    for (let i = 1; i <= 6; i++) {
      const q = mulai - ((Math.PI / 2) * i) / 6;
      t.push({ s: p.s + (SUDUT * i) / 6, x: cx + r * Math.cos(q), y: cy + r * Math.sin(q), a: p.a - 15 * i });
    }
  };
  lurus(x, ba - r);
  belok(x + r, ba - r);
  lurus(ka - r, ba);
  belok(ka - r, ba - r);
  lurus(ka, y + r);
  belok(ka - r, y + r);
  lurus(x + r, y);
  belok(x + r, y + r);
  lurus(x, MULAI_Y);
  return t;
}

export const TITIK = susun();
export const PANJANG = TITIK[TITIK.length - 1].s;
export const PANJANG_GARIS = PANJANG - CELAH;

/** Garis yang digambar di belakang kepala panah: dari ekor (setelah celah) sampai titik berhenti. */
export const GARIS =
  `M${x} ${MULAI_Y + CELAH}V${ba - r}a${r} ${r} 0 0 0 ${r} ${r}H${ka - r}a${r} ${r} 0 0 0 ${r} ${-r}` +
  `V${y + r}a${r} ${r} 0 0 0 ${-r} ${-r}H${x + r}a${r} ${r} 0 0 0 ${-r} ${r}V${MULAI_Y}`;
