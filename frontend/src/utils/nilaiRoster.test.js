import test from "node:test";
import assert from "node:assert/strict";
import { gabungkanNilaiSantri } from "./nilaiRoster.js";

test("the input roster excludes waiting-list santri but keeps inactive history", () => {
  const aspek = [{ key: "bacaan" }, { key: "doa" }];
  const periode = { tahunAjaran: "2025/2026", semester: "Ganjil" };
  const dataSantri = [
    {
      id: "RSQ001",
      nama: "Nama Baru",
      kelas: "Sore",
      status: "Aktif",
      kelasId: 4,
      kelasNama: "Tahfidz Sore 2",
      kelasWaktu: "Sore",
      cabangId: 1,
      cabangNama: "Cabang A",
    },
    { id: "RSQ002", nama: "Santri Kedua", kelas: "Sore", status: "Nonaktif", cabangId: 2, cabangNama: "Cabang B" },
    { id: "RSQ003", nama: "Daftar Tunggu", kelas: "Pagi", status: "Waiting list", cabangId: 1 },
  ];
  const nilaiPeriode = [
    { nis: "RSQ001", nama: "Nama Lama", bacaan: 90, doa: null, ...periode },
    { nis: "ORPHAN", bacaan: 70, doa: 80, ...periode },
  ];

  assert.deepEqual(
    gabungkanNilaiSantri(dataSantri, nilaiPeriode, periode, aspek),
    [
      {
        nis: "RSQ001",
        nama: "Nama Baru",
        kelas: "Sore",
        kelasId: 4,
        kelasNama: "Tahfidz Sore 2",
        kelasWaktu: "Sore",
        cabangId: 1,
        cabangNama: "Cabang A",
        ...periode,
        bacaan: 90,
        doa: "-",
      },
      {
        nis: "RSQ002",
        nama: "Santri Kedua",
        kelas: "Sore",
        kelasId: null,
        kelasNama: null,
        kelasWaktu: null,
        cabangId: 2,
        cabangNama: "Cabang B",
        ...periode,
        bacaan: "-",
        doa: "-",
      },
    ],
  );
});
