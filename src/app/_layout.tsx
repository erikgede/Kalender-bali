import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PenyediaKalender } from '@/state/kalender';
import { PenyediaMilik } from '@/state/milik';
import { PenyediaPremium } from '@/state/premium';
import { PenyediaPengaturan, usePengaturan } from '@/state/pengaturan';
import { useTema } from '@/tema';
import { usePapanKetikWeb } from '@/papan-ketik-web';
import { SinkronSandya } from '@/sandya/Sinkron';
import { SinkronPengingat } from '@/pengingat/Sinkron';
import { LembarRahinan } from '@/komponen/LembarRahinan';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Web di HP: pakai tinggi layar yang benar-benar terlihat (bilah alamat browser tidak memotong dock)
// dan izinkan area aman (poni/sudut melengkung) dihitung oleh safe-area-context.
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const gaya = document.createElement('style');
  gaya.textContent =
    'html,body,#root{height:100%;overscroll-behavior:none;overflow:hidden}' +
    '@supports (height:100dvh){html,body,#root{height:100dvh}}' +
    'body{margin:0;background:#000;-webkit-text-size-adjust:100%}';
  document.head.appendChild(gaya);
  const meta = document.querySelector('meta[name=viewport]');
  meta?.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

function Isi() {
  const { siap } = usePengaturan();
  // Web: tata letak tetap diam saat papan ketik muncul (lihat papan-ketik-web).
  usePapanKetikWeb();
  const t = useTema();
  useEffect(() => {
    // Hanya menunggu pengaturan tersimpan (tema) supaya tidak berkedip; mesin kalender berjalan sinkron.
    if (siap) SplashScreen.hideAsync().catch(() => {});
  }, [siap]);
  if (!siap) return null;
  return (
    <>
      <StatusBar style={t.terang ? 'dark' : 'light'} />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.w.bg }, animation: t.gerak ? 'default' : 'none' }}
      />
      <LembarRahinan />
      <SinkronSandya />
      <SinkronPengingat />
    </>
  );
}

export default function TataLetakAkar() {
  return (
    <SafeAreaProvider>
      <PenyediaPengaturan>
        <PenyediaMilik>
          <PenyediaKalender>
            <PenyediaPremium>
              <Isi />
            </PenyediaPremium>
          </PenyediaKalender>
        </PenyediaMilik>
      </PenyediaPengaturan>
    </SafeAreaProvider>
  );
}
