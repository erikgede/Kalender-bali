import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

/**
 * Web saja: papan ketik layar di iPhone/Android.
 * Safari iOS menggeser seluruh halaman ke atas saat isian disentuh. Geseran itu dibatalkan
 * (scroll kembali ke 0, sisa geseran layar diimbangi pada #root) supaya tata letak tetap diam;
 * hanya panel yang menyesuaikan lewat tinggi papan ketik dari hook ini.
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
      // Sisa geseran layar (bukan zoom dua jari) diimbangi agar isi tetap di tempatnya.
      const tanpaZoom = Math.abs(vv.scale - 1) < 0.01;
      const gx = tanpaZoom ? Math.max(0, Math.round(vv.offsetLeft)) : 0;
      const gy = tanpaZoom ? Math.max(0, Math.round(vv.offsetTop)) : 0;
      if (akar) akar.style.transform = gx || gy ? `translate(${gx}px, ${gy}px)` : '';
      const t = Math.max(0, Math.round(window.innerHeight - vv.height));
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
