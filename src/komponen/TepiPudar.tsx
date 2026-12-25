import { useId, type ReactNode } from 'react';
import { ScrollView, View, type ScrollViewProps } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/** Pudaran dari warna latar ke bening di tepi atas atau bawah isi. Tidak menangkap sentuhan. */
export function TepiPudar({ warna, tinggi, bawah }: { warna: string; tinggi: number; bawah?: boolean }) {
  const id = `pudar${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, height: tinggi }, bawah ? { bottom: 0 } : { top: 0 }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1={bawah ? '1' : '0'} x2="0" y2={bawah ? '0' : '1'}>
            <Stop offset="0" stopColor={warna} stopOpacity={1} />
            <Stop offset="0.35" stopColor={warna} stopOpacity={bawah ? 0.9 : 0.65} />
            <Stop offset="1" stopColor={warna} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const ATAS = 14;
const BAWAH = 44;

/**
 * Isi bergulir di panel Cari/Pengaturan: memudar di tepi atas & bawah (pemilik 25 Des). Ruang kosong di ujung isi
 * lebih tinggi dari pudaran, jadi baris terakhir terlihat penuh saat digulir sampai habis.
 */
export function GulirPudar({ warna, children, ...lain }: { warna: string; children: ReactNode } & ScrollViewProps) {
  return (
    <View style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: BAWAH + 12 }} {...lain}>
        {children}
      </ScrollView>
      <TepiPudar warna={warna} tinggi={ATAS} />
      <TepiPudar warna={warna} tinggi={BAWAH} bawah />
    </View>
  );
}
