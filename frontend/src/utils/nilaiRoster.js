import { isSantriWaitingList } from "./santriStatus.js";

export function gabungkanNilaiSantri(dataSantri, nilaiPeriode, periode, aspek) {
  const nilaiByNis = new Map(
    nilaiPeriode.map((item) => [item.nis, item])
  );

  return dataSantri.filter((santri) => !isSantriWaitingList(santri)).map((santri) => {
    const nilaiSantri = nilaiByNis.get(santri.id);
    return {
      nis: santri.id,
      nama: santri.nama,
      kelas: santri.kelas,
      kelasId: santri.kelasId ?? null,
      kelasNama: santri.kelasNama ?? null,
      kelasWaktu: santri.kelasWaktu ?? null,
      cabangId: santri.cabangId,
      cabangNama: santri.cabangNama,
      ...periode,
      ...Object.fromEntries(
        aspek.map(({ key }) => [key, nilaiSantri?.[key] ?? "-"])
      ),
    };
  });
}
