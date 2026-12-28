export const nominalSPP = 50000;

export const bulanIndonesia = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const formatRupiah = (nilai) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);

function kunciBulan(tahun, bulan) {
  return tahun * 12 + bulan - 1;
}

export function buatStatusPembayaran(santri, tahunAjaran, sekarang = new Date()) {
  const tahunMulai = Number(tahunAjaran.split("/")[0]);
  const tanggalDaftar = santri.tanggalDaftar
    ? new Date(`${santri.tanggalDaftar}T00:00:00`)
    : null;
  const bulanMulai = tanggalDaftar && !Number.isNaN(tanggalDaftar.getTime())
    ? kunciBulan(tanggalDaftar.getFullYear(), tanggalDaftar.getMonth() + 1)
    : null;

  return Array.from({ length: 12 }, (_, index) => {
    const bulan = ((index + 6) % 12) + 1;
    const tahun = tahunMulai + (index >= 6 ? 1 : 0);

    if (bulanMulai !== null && kunciBulan(tahun, bulan) < bulanMulai) {
      return null;
    }

    const lewatJatuhTempo =
      tahun < sekarang.getFullYear() ||
      (tahun === sekarang.getFullYear() && bulan <= sekarang.getMonth() + 1);
    const sudahDibayar = santri.bulanLunas?.includes(bulan) ?? false;
    const status = sudahDibayar
      ? "Lunas"
      : !lewatJatuhTempo
        ? "Belum Jatuh Tempo"
        : tahun === sekarang.getFullYear() && bulan === sekarang.getMonth() + 1
          ? "Belum Lunas"
          : "Menunggak";

    return { bulan, namaBulan: bulanIndonesia[bulan - 1], tahun, status };
  }).filter(Boolean);
}
