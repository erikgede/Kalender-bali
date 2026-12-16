import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { usePapanKetikWeb } from './papan-ketik-web';

/**
 * Tinggi papan ketik yang menutupi bawah layar, di semua platform (0 bila tertutup).
 * Dipakai sebagai ruang kosong di bawah isi yang bergulir, supaya isian dan tombol (mis. Simpan)
 * bisa digulir sampai di atas papan ketik. Android edge-to-edge tidak lagi mengecilkan layar sendiri.
 */
export function usePapanKetik(): number {
  const web = usePapanKetikWeb();
  const [asli, setAsli] = useState(0);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const ios = Platform.OS === 'ios';
    const muncul = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (e) =>
      setAsli(Math.max(0, Math.round(e.endCoordinates.height))),
    );
    const hilang = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setAsli(0));
    return () => {
      muncul.remove();
      hilang.remove();
    };
  }, []);
  return Platform.OS === 'web' ? web : asli;
}
