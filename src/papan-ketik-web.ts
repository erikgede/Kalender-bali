import { useEffect, useState } from 'react';
import { Dimensions, Platform } from 'react-native';

/**
 * Web saja: papan ketik layar di iPhone/Android.
 * Safari iOS menggeser seluruh halaman ke atas saat isian disentuh. Geseran itu dibatalkan
 * (scroll kembali ke 0, sisa geseran layar diimbangi pada #root) supaya tata letak tetap diam;
 * hanya panel yang menyesuaikan lewat tinggi papan ketik dari hook ini.
 *
 * Saat HP diputar (tegak <-> mendatar), browser HP sering melaporkan ukuran layar sementara yang belum final
 * (visualViewport sudah berubah sebelum/tanpa event lanjutan), sehingga tata letak tertinggal sampai halaman
 * dimuat ulang. Karena itu ukuran diperiksa ulang beberapa kali sesudah layar diputar/diubah ukurannya.
 */
let tinggi = 0;
const pendengar = new Set<(t: number) => void>();
let terpasang = false;

function pasang() {
  if (terpasang || Platform.OS !== 'web' || typeof window === 'undefined' || !window.visualViewport) return;
  terpasang = true;
  const vv = window.visualViewport;
  let bingkai = 0;
  const hitung = () => {
    cancelAnimationFrame(bingkai);
    bingkai = requestAnimationFrame(() => {
      // Safari bisa menggeser halaman ke atas atau ke samping (mengejar kursor isian rata kanan).
      const de = document.documentElement;
      const bd = document.body;
      if (window.scrollX || window.scrollY || de.scrollTop || de.scrollLeft || bd.scrollTop || bd.scrollLeft) {
        window.scrollTo(0, 0);
        de.scrollTop = de.scrollLeft = 0;
        bd.scrollTop = bd.scrollLeft = 0;
      }
      const akar = document.getElementById('root');
      if (akar && (akar.scrollTop || akar.scrollLeft)) akar.scrollTop = akar.scrollLeft = 0;
      // Papan ketik hanya mungkin terbuka bila isian sedang aktif. Tanpa syarat ini, selisih ukuran sesaat
      // ketika HP diputar terbaca sebagai papan ketik dan tata letak bergeser sampai halaman dimuat ulang.
      const ketik = isianAktif();
      // Sisa geseran layar (bukan zoom dua jari) diimbangi agar isi tetap di tempatnya.
      const tanpaZoom = Math.abs(vv.scale - 1) < 0.01;
      const gx = ketik && tanpaZoom ? Math.max(0, Math.round(vv.offsetLeft)) : 0;
      const gy = ketik && tanpaZoom ? Math.max(0, Math.round(vv.offsetTop)) : 0;
      if (akar) akar.style.transform = gx || gy ? `translate(${gx}px, ${gy}px)` : '';
      const t = ketik ? Math.max(0, Math.round(window.innerHeight - vv.height)) : 0;
      const baru = t > 80 ? t : 0;
      if (baru !== tinggi) {
        tinggi = baru;
        pendengar.forEach((f) => f(baru));
      }
    });
  };
  vv.addEventListener('resize', hitung);
  vv.addEventListener('scroll', hitung);
  window.addEventListener('scroll', hitung);
  document.addEventListener('focusin', hitung);
  document.addEventListener('focusout', () => setTimeout(hitung, 50));

  // Setelah diputar/diubah ukurannya: periksa ukuran berkali-kali sampai stabil (~1 dtk).
  let jeda: ReturnType<typeof setTimeout>[] = [];
  const periksaUlang = () => {
    jeda.forEach(clearTimeout);
    jeda = [0, 80, 200, 400, 700, 1100].map((ms) =>
      setTimeout(() => {
        samakanUkuran(vv);
        hitung();
      }, ms),
    );
  };
  window.addEventListener('orientationchange', periksaUlang);
  window.addEventListener('resize', periksaUlang);
  screen.orientation?.addEventListener?.('change', periksaUlang);
}

/** true bila isian teks (input/textarea/contenteditable) sedang aktif. */
function isianAktif(): boolean {
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

/**
 * react-native-web hanya membaca ukuran layar saat visualViewport memicu 'resize'. Bila ukuran yang tersimpan
 * berbeda dari ukuran sekarang (event terlewat saat HP diputar), picu ulang supaya useWindowDimensions benar.
 */
function samakanUkuran(vv: VisualViewport) {
  const w = Math.round(vv.width * vv.scale);
  const h = Math.round(vv.height * vv.scale);
  const d = Dimensions.get('window');
  if (d.width !== w || d.height !== h) vv.dispatchEvent(new Event('resize'));
}

/** Tinggi papan ketik yang menutupi bawah layar (0 bila tertutup / bukan web). */
export function usePapanKetikWeb(): number {
  const [t, setT] = useState(tinggi);
  useEffect(() => {
    pasang();
    pendengar.add(setT);
    setT(tinggi);
    return () => {
      pendengar.delete(setT);
    };
  }, []);
  return t;
}
