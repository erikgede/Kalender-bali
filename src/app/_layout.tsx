import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PenyediaKalender } from '@/state/kalender';
import { PenyediaMilik } from '@/state/milik';
import { PenyediaPengaturan, usePengaturan } from '@/state/pengaturan';
import { useTema } from '@/tema';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Isi() {
  const { siap } = usePengaturan();
  const t = useTema();
  useEffect(() => {
    // Hanya menunggu pengaturan tersimpan (tema) supaya tidak berkedip; mesin kalender berjalan sinkron.
    if (siap) SplashScreen.hideAsync().catch(() => {});
  }, [siap]);
  if (!siap) return null;
  return (
    <>
      <StatusBar style={t.terang ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.w.bg }, animation: t.gerak ? 'default' : 'none' }} />
    </>
  );
}

export default function TataLetakAkar() {
  return (
    <SafeAreaProvider>
      <PenyediaPengaturan>
        <PenyediaMilik>
          <PenyediaKalender>
            <Isi />
          </PenyediaKalender>
        </PenyediaMilik>
      </PenyediaPengaturan>
    </SafeAreaProvider>
  );
}
