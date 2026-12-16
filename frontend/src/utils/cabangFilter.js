export const SEMUA_CABANG = "Semua";
export const CABANG_BELUM_DITENTUKAN = "Belum ditentukan";

export function buatIndeksCabangSantri(dataSantri) {
  return new Map(
    dataSantri.map((santri) => [
      String(santri.id),
      santri.cabangId == null || santri.cabangId === ""
        ? ""
        : String(santri.cabangId),
    ])
  );
}

export function cocokCabangSantri(item, cabangTerpilih, indeksCabangSantri) {
  if (cabangTerpilih === SEMUA_CABANG) return true;

  const idSantri = String(item.nis ?? item.id);
  const cabangId = indeksCabangSantri.get(idSantri);
  if (cabangTerpilih === CABANG_BELUM_DITENTUKAN) return !cabangId;

  return cabangId === String(cabangTerpilih);
}
