import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Dock } from '@/komponen/Dock';
import { PenyediaKalender } from '@/state/kalender';
import { warna } from '@/tema';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function TataLetak() {
  useEffect(() => {
    // Tidak ada font/data yang perlu ditunggu: mesin kalender berjalan sinkron di perangkat.
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <PenyediaKalender>
        <StatusBar style="light" />
        <View style={gaya.akar}>
          <Tabs style={gaya.akar}>
            <TabSlot style={gaya.akar} />
            {/* Pemicu tersembunyi untuk mendaftarkan rute; tampilan dock ada di <Dock />. */}
            <TabList style={gaya.sembunyi}>
              <TabTrigger name="index" href="/" />
              <TabTrigger name="bulan" href="/bulan" />
              <TabTrigger name="cari" href="/cari" />
              <TabTrigger name="pengaturan" href="/pengaturan" />
            </TabList>
            <Dock />
          </Tabs>
        </View>
      </PenyediaKalender>
    </SafeAreaProvider>
  );
}

const gaya = StyleSheet.create({
  akar: { flex: 1, backgroundColor: warna.bg },
  sembunyi: { display: 'none' },
});
