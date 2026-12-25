import { Linking, Text, View } from 'react-native';
import { LayarFitur } from '@/komponen/LayarFitur';
import { RuangSponsor } from '@/komponen/RuangSponsor';
import { Baris, JudulBagian, Kelompok } from '@/komponen/ui';
import { useKalender } from '@/state/kalender';
import { useTema } from '@/tema';
import { tr } from '@/bahasa';
import { SOSIAL } from '@/sosial';
import { PELANTUN } from '@/sandya/rekaman';
import { DUKUNG_TAMPIL, SANDYA_TAMPIL, SPONSOR_TAMPIL } from '@/toko';
import { VERSI } from '@/versi';
import { LogoBliBali } from '@/komponen/Logo';

const tanpaSkema = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

export default function Tentang() {
  const t = useTema();
  const { bukaFitur } = useKalender();
  return (
    <LayarFitur judul="Tentang aplikasi">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 14 }}>
        <LogoBliBali style={{ width: 53, height: 48 }} />
        <View>
          <Text style={{ color: t.w.fg, fontSize: t.fs(18), fontWeight: '700' }}>Bli Bali</Text>
          <Text style={{ color: t.w.abu, fontSize: t.fs(13) }}>Kalender Bali · {tr('versi')} {VERSI}</Text>
        </View>
      </View>
      <Kelompok>
        <Baris
          judul="Saran & Laporan"
          sub="Usulkan fitur atau laporkan tanggal keliru"
          chevron
          onPress={() => bukaFitur('/fitur/saran', null)}
        />
        <Baris
          judul="Cara pakai"
          sub="Gerakan dan tombol di aplikasi"
          chevron
          onPress={() => bukaFitur('/fitur/cara-pakai', null)}
        />
        {DUKUNG_TAMPIL && (
          <Baris judul="Dukung Bli Bali" sub="Sukarela" chevron onPress={() => bukaFitur('/fitur/dukung', null)} />
        )}
        <Baris
          judul="Kebijakan Privasi"
          sub="Data Anda tetap di HP"
          chevron
          akhir
          onPress={() => bukaFitur('/fitur/privasi', null)}
        />
      </Kelompok>
      <JudulBagian>Ikuti Bli Bali</JudulBagian>
      <Kelompok>
        {SOSIAL.instagram ? (
          <Baris
            judul="Instagram"
            sub={tanpaSkema(SOSIAL.instagram)}
            chevron
            akhir={!SOSIAL.facebook}
            onPress={() => Linking.openURL(SOSIAL.instagram).catch(() => {})}
          />
        ) : null}
        {SOSIAL.facebook ? (
          <Baris
            judul="Facebook"
            sub={tanpaSkema(SOSIAL.facebook)}
            chevron
            akhir
            onPress={() => Linking.openURL(SOSIAL.facebook).catch(() => {})}
          />
        ) : null}
      </Kelompok>
      {SPONSOR_TAMPIL && (
        <>
          <JudulBagian>Didukung oleh</JudulBagian>
          <RuangSponsor radius={14} />
        </>
      )}
      {SANDYA_TAMPIL && (
        <Text style={{ color: t.w.abu, fontSize: t.fs(12), marginTop: 20, marginLeft: 4 }}>
          {tr('Puja Tri Sandya dilantunkan oleh {nama}', { nama: PELANTUN })}
        </Text>
      )}
    </LayarFitur>
  );
}
