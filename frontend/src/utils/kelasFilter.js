
import {
  CABANG_BELUM_DITENTUKAN,
  SEMUA_CABANG,
} from "./cabangFilter.js";

// Memfilter kelas berdasarkan cabang yang dipilih
export function filterKelasByCabang(dataKelas, cabangTerpilih) {
  if (cabangTerpilih === SEMUA_CABANG) {
    return dataKelas;
  }

  if (cabangTerpilih === CABANG_BELUM_DITENTUKAN) {
    return dataKelas.filter(
      (kelas) =>
        kelas.cabangId == null || kelas.cabangId === ""
    );
  }

  return dataKelas.filter(
    (kelas) =>
      String(kelas.cabangId) === String(cabangTerpilih)
  );
}

// Mengecek apakah santri sesuai dengan kelas yang dipilih
export function cocokKelasSantri(
  santri,
  kelasTerpilih,
  dataKelas = []
) {
  if (kelasTerpilih === "Semua") return true;

  if (String(kelasTerpilih).startsWith("waktu:")) {
    const waktu = String(kelasTerpilih).slice("waktu:".length);

    return dataKelas.some(
      (kelas) =>
        String(kelas.id) === String(santri?.kelasId) &&
        kelas.waktu === waktu
    );
  }

  return String(santri?.kelasId) === String(kelasTerpilih);
}

// Membuat pilihan dropdown berdasarkan cabang
export function buatOpsiFilterKelas(
  dataKelas,
  cabangTerpilih
) {
  const kelasTersedia = filterKelasByCabang(
    dataKelas,
    cabangTerpilih
  );

  return kelasTersedia.map((kelas) => ({
    value: String(kelas.id),
    label: labelKelas(kelas, cabangTerpilih),
  }));
}

// Membuat label nama kelas
export function labelKelas(kelas, cabangTerpilih) {
  const label = `${kelas.nama}${kelas.waktu ? ` (${kelas.waktu})` : ""}`;

  return cabangTerpilih === SEMUA_CABANG && kelas.cabangNama
    ? `${label} · ${kelas.cabangNama}`
    : label;
}
