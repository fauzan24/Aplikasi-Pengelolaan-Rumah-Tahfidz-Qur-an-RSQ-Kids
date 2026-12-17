const SEMESTER_VALID = new Set(['Ganjil', 'Genap']);

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function validatePeriodeAkademik(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalid('Data periode akademik tidak valid.');
  }

  const match = typeof input.tahunAjaran === 'string'
    ? input.tahunAjaran.trim().match(/^(\d{4})\/(\d{4})$/)
    : null;
  if (!match || Number(match[2]) !== Number(match[1]) + 1) {
    throw invalid('Tahun ajaran harus berformat YYYY/YYYY.');
  }
  if (!SEMESTER_VALID.has(input.semester)) {
    throw invalid('Semester harus Ganjil atau Genap.');
  }

  return { tahunAjaran: `${match[1]}/${match[2]}`, semester: input.semester };
}

function urutanPeriode({ tahunAjaran, semester }) {
  const tahunMulai = Number(tahunAjaran.slice(0, 4));
  return tahunMulai * 2 + (semester === 'Genap' ? 1 : 0);
}

function isPeriodeArsip(periode, arsip) {
  return (
    arsip.arsipTahunAjaran.includes(periode.tahunAjaran) ||
    arsip.arsipPeriode.some(
      (item) =>
        item.tahunAjaran === periode.tahunAjaran &&
        item.semester === periode.semester,
    )
  );
}

function validatePembayaranSpp(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalid('Data pembayaran SPP tidak valid.');
  }

  const santriId = typeof input.santriId === 'string' ? input.santriId.trim() : '';
  if (!santriId || santriId.length > 20) {
    throw invalid('NIS santri wajib diisi maksimal 20 karakter.');
  }
  const periode = validatePeriodeAkademik({
    tahunAjaran: input.tahunAjaran,
    semester: 'Ganjil',
  });
  if (!Number.isInteger(input.bulan) || input.bulan < 1 || input.bulan > 12) {
    throw invalid('Bulan pembayaran harus berupa angka 1 sampai 12.');
  }
  if (typeof input.lunas !== 'boolean') {
    throw invalid('Status pembayaran harus berupa boolean.');
  }

  return { santriId, tahunAjaran: periode.tahunAjaran, bulan: input.bulan, lunas: input.lunas };
}

module.exports = {
  isPeriodeArsip,
  urutanPeriode,
  validatePembayaranSpp,
  validatePeriodeAkademik,
};
