import {
  CABANG_BELUM_DITENTUKAN,
  SEMUA_CABANG,
} from "./cabangFilter.js";

export function filterKelasByCabang(dataKelas, cabangTerpilih) {
  if (cabangTerpilih === SEMUA_CABANG) return dataKelas;
  if (cabangTerpilih === CABANG_BELUM_DITENTUKAN) return [];

  return dataKelas.filter(
    (kelas) => String(kelas.cabangId) === String(cabangTerpilih)
  );
}

export function cocokKelasSantri(santri, kelasTerpilih, dataKelas = []) {
  if (kelasTerpilih === "Semua") return true;
  if (String(kelasTerpilih).startsWith("waktu:")) {
    const waktu = String(kelasTerpilih).slice("waktu:".length);
    return dataKelas.some(
      (kelas) =>
        String(kelas.id) === String(santri?.kelasId) && kelas.waktu === waktu
    );
  }

  return String(santri?.kelasId) === String(kelasTerpilih);
}

export function buatOpsiFilterKelas(dataKelas, cabangTerpilih) {
  if (cabangTerpilih === SEMUA_CABANG) {
    return [...new Set(dataKelas.map((kelas) => kelas.waktu).filter(Boolean))].map(
      (waktu) => ({ value: `waktu:${waktu}`, label: waktu })
    );
  }

  return filterKelasByCabang(dataKelas, cabangTerpilih).map((kelas) => ({
    value: String(kelas.id),
    label: labelKelas(kelas, cabangTerpilih),
  }));
}

export function labelKelas(kelas, cabangTerpilih) {
  const label = `${kelas.nama}${kelas.waktu ? ` (${kelas.waktu})` : ""}`;
  return cabangTerpilih === SEMUA_CABANG && kelas.cabangNama
    ? `${label} · ${kelas.cabangNama}`
    : label;
}
