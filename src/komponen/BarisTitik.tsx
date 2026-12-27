import { Text, View } from "react-native";
import type { HariBali } from "@/mesin";
import { daftarTitik } from "@/mesin/titik";
import { usePengaturan } from "@/state/pengaturan";
import { useTema } from "@/tema";

/** Baris titik berukuran tetap: tinggi selalu sama, jadi angka tanggal tidak bergeser. */
export function BarisTitik({
  hari,
  ukuran,
  jarak,
}: {
  hari: HariBali;
  ukuran: number;
  jarak: number;
}) {
  const { indikatorRahinan, indikatorLibur } = usePengaturan();
  const w = useTema().w;
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: jarak,
        height: ukuran,
      }}
    >
      {daftarTitik(hari, indikatorRahinan, indikatorLibur).map((t, i) =>
        t === "plus" ? (
          <Text
            key={i}
            style={{
              width: ukuran,
              height: ukuran,
              textAlign: "center",
              color: w.aksenTeks,
              fontSize: ukuran * 1.9,
              lineHeight: ukuran,
              fontWeight: "700",
              includeFontPadding: false,
            }}
          >
            +
          </Text>
        ) : (
          <View
            key={i}
            style={{
              width: ukuran,
              height: ukuran,
              borderRadius: ukuran / 2,
              backgroundColor: t === "merah" ? w.tilem : w.amber,
            }}
          />
        ),
      )}
    </View>
  );
}
