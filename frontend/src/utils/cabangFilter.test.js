import assert from "node:assert/strict";
import test from "node:test";
import {
  buatIndeksCabangSantri,
  CABANG_BELUM_DITENTUKAN,
  cocokCabangSantri,
  SEMUA_CABANG,
} from "./cabangFilter.js";

const indeks = buatIndeksCabangSantri([
  { id: "RSQ001", cabangId: 2 },
  { id: "RSQ002", cabangId: null },
]);

test("filter cabang mencocokkan id cabang dan NIS", () => {
  assert.equal(cocokCabangSantri({ nis: "RSQ001" }, "2", indeks), true);
  assert.equal(cocokCabangSantri({ id: "RSQ001" }, "3", indeks), false);
});

test("filter membedakan semua cabang dan santri tanpa cabang", () => {
  assert.equal(cocokCabangSantri({ id: "RSQ001" }, SEMUA_CABANG, indeks), true);
  assert.equal(
    cocokCabangSantri({ id: "RSQ002" }, CABANG_BELUM_DITENTUKAN, indeks),
    true
  );
  assert.equal(
    cocokCabangSantri({ id: "RSQ999" }, CABANG_BELUM_DITENTUKAN, indeks),
    true
  );
  assert.equal(
    cocokCabangSantri({ id: "RSQ001" }, CABANG_BELUM_DITENTUKAN, indeks),
    false
  );
});
