import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Linking, Text, View } from "react-native";
import { LayarFitur } from "@/komponen/LayarFitur";
import { Baris, Catatan, JudulBagian, Kelompok } from "@/komponen/ui";
import { useTema } from "@/tema";
import { tr } from "@/bahasa";

/** Kontak & rekening Dukung. Rekening kosong = belum diumumkan (baris tidak tampil). */
const KONTAK = {
  wa: "6281339703131",
  waTampil: "0813 3970 3131",
};
const REKENING: {
  bank: string;
  nomor: string;
  nomorTampil: string;
  atasNama?: string;
} | null = {
  bank: "BCA",
  nomor: "6115519038",
  nomorTampil: "611 551 9038",
  atasNama: "GEDE ERIK CAHYADI",
};

export default function Dukung() {
  const t = useTema();
  const [status, setStatus] = useState("");
  const salin = (teks: string) =>
    Clipboard.setStringAsync(teks)
      .then(() => setStatus(tr("Nomor tersalin.")))
      .catch(() => setStatus(tr("Gagal menyalin teks di perangkat ini.")));
  return (
    <LayarFitur
      judul="Dukung Bli Bali"
      sub="Sukarela, semua fitur tetap gratis"
    >
      <View
        style={{
          backgroundColor: t.w.kartu,
          borderRadius: 14,
          padding: 16,
          marginTop: 12,
        }}
      >
        <Text
          style={{ color: t.w.fg, fontSize: t.fs(15), lineHeight: t.fs(23) }}
        >
          {tr(
            "Kalender Bali ini gratis untuk semua, didukung sponsor lokal. Kalau aplikasi ini bermanfaat untuk Anda dan keluarga, Anda bisa ikut mendukung pengembangannya. Setiap dukungan membantu kami menjaga data tetap akurat dan menambah fitur baru. Suksma!",
          )}
        </Text>
      </View>
      {REKENING && (
        <>
          <JudulBagian>Dukung lewat transfer</JudulBagian>
          <Kelompok>
            <Baris
              judul={REKENING.bank}
              sub={
                REKENING.atasNama
                  ? `${REKENING.nomorTampil} · a.n. ${REKENING.atasNama}`
                  : REKENING.nomorTampil
              }
            />
            <Baris
              judul="Salin nomor rekening"
              chevron
              akhir
              onPress={() => salin(REKENING.nomor)}
            />
          </Kelompok>
        </>
      )}
      <JudulBagian>Kontak</JudulBagian>
      <Kelompok>
        <Baris
          judul="WhatsApp"
          sub={KONTAK.waTampil}
          chevron
          onPress={() =>
            Linking.openURL(`https://wa.me/${KONTAK.wa}`).catch(() =>
              salin(KONTAK.waTampil),
            )
          }
        />
        <Baris
          judul="Salin nomor WhatsApp"
          chevron
          akhir
          onPress={() => salin(KONTAK.waTampil)}
        />
      </Kelompok>
      {status ? <Catatan>{status}</Catatan> : null}
      {!REKENING && (
        <Catatan>
          Cara mendukung (rekening) akan diumumkan saat peluncuran.
        </Catatan>
      )}
    </LayarFitur>
  );
}
