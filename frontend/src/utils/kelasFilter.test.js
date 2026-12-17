import test from "node:test";
import assert from "node:assert/strict";
import {
  buatOpsiFilterKelas,
  cocokKelasSantri,
  filterKelasByCabang,
} from "./kelasFilter.js";

const kelas = [
  { id: 1, nama: "Tahfidz", waktu: "Pagi", cabangId: 10, cabangNama: "Utama" },
  { id: 2, nama: "Tahfidz", waktu: "Pagi", cabangId: 20, cabangNama: "Kedua" },
  { id: 3, nama: "Tahfidz", waktu: "Sore", cabangId: 20, cabangNama: "Kedua" },
];

test("class options follow the selected branch and retain all classes for Semua", () => {
  assert.deepEqual(filterKelasByCabang(kelas, "Semua"), kelas);
  assert.deepEqual(filterKelasByCabang(kelas, "10"), [kelas[0]]);
  assert.deepEqual(filterKelasByCabang(kelas, "Belum ditentukan"), []);
  assert.deepEqual(buatOpsiFilterKelas(kelas, "Semua"), [
    { value: "waktu:Pagi", label: "Pagi" },
    { value: "waktu:Sore", label: "Sore" },
  ]);
  assert.deepEqual(buatOpsiFilterKelas(kelas, "10"), [
    { value: "1", label: "Tahfidz (Pagi)" },
  ]);
});

test("class matching uses the selected time across branches or the actual class id", () => {
  assert.equal(cocokKelasSantri({ kelasId: 2 }, "2"), true);
  assert.equal(cocokKelasSantri({ kelasId: 1 }, "2"), false);
  assert.equal(cocokKelasSantri({ kelasId: 1 }, "Semua"), true);
  assert.equal(cocokKelasSantri({ kelasId: 2 }, "waktu:Pagi", kelas), true);
  assert.equal(cocokKelasSantri({ kelasId: 3 }, "waktu:Pagi", kelas), false);
});
