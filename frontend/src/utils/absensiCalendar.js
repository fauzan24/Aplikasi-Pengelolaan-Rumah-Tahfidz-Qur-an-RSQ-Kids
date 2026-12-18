export function buatMingguKalender(tahunBulan) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(tahunBulan)) return [];

  const [tahun, bulan] = tahunBulan.split("-").map(Number);
  const hariPertama = new Date(Date.UTC(tahun, bulan - 1, 1)).getUTCDay();
  const jumlahHari = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();
  const tanggal = Array.from({ length: 42 }, (_, index) => {
    const hari = index - hariPertama + 1;
    return hari > 0 && hari <= jumlahHari ? hari : null;
  });

  return Array.from({ length: 6 }, (_, index) =>
    tanggal.slice(index * 7, index * 7 + 7),
  );
}
