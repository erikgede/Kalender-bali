import { describe, expect, it } from "vitest";
import { hitungHari } from "../hari";
import { daftarTitik } from "../titik";
import type { HariBali } from "../hari";

const palsu = (rahinan: number, libur: number) =>
  ({
    rahinan: Array.from({ length: rahinan }, (_, i) => ({
      nama: `R${i}`,
      jenis: "tumpek",
    })),
    libur: Array.from({ length: libur }, (_, i) => ({
      tanggal: "",
      nama: `L${i}`,
      cutiBersama: false,
    })),
  }) as unknown as HariBali;

describe("daftarTitik", () => {
  it("maks. 3 kuning + 1 merah, lebih dari 3 rahinan = 2 kuning + plus", () => {
    expect(daftarTitik(palsu(3, 1), true, true)).toEqual([
      "kuning",
      "kuning",
      "kuning",
      "merah",
    ]);
    expect(daftarTitik(palsu(5, 2), true, true)).toEqual([
      "kuning",
      "kuning",
      "plus",
      "merah",
    ]);
    expect(daftarTitik(palsu(1, 0), true, true)).toEqual(["kuning"]);
  });
  it("ikut sakelar", () => {
    expect(daftarTitik(palsu(2, 1), false, true)).toEqual(["merah"]);
    expect(daftarTitik(palsu(2, 1), true, false)).toEqual(["kuning", "kuning"]);
  });
  it("24 Des 2026: Kajeng Kliwon dll + cuti bersama", () => {
    const t = daftarTitik(
      hitungHari({ tahun: 2026, bulan: 12, hari: 24 }),
      true,
      true,
    );
    expect(t[t.length - 1]).toBe("merah");
  });
});
