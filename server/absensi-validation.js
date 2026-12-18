const { validatePeriodeAkademik } = require('./periode-akademik-validation');

const STATUS_ABSENSI = new Set(['Hadir', 'Sakit', 'Izin', 'Alfa']);

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function validateAbsensiPeriode(input) {
  return validatePeriodeAkademik(input);
}

function validateAbsensi(input) {
  const periode = validateAbsensiPeriode(input);
  const nis = typeof input.nis === 'string' ? input.nis.trim() : '';
  if (!/^[A-Za-z0-9_-]{1,20}$/.test(nis)) {
    throw invalid('NIS santri tidak valid.');
  }

  const tanggal = typeof input.tanggal === 'string' ? input.tanggal : '';
  const tanggalMatch = tanggal.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!tanggalMatch) throw invalid('Tanggal absensi harus berformat YYYY-MM-DD.');

  const [, tahun, bulan, hari] = tanggalMatch;
  const tanggalValid = new Date(`${tanggal}T00:00:00.000Z`);
  if (
    Number.isNaN(tanggalValid.getTime()) ||
    tanggalValid.toISOString().slice(0, 10) !== tanggal
  ) {
    throw invalid('Tanggal absensi tidak valid.');
  }

  const tahunMulai = Number(periode.tahunAjaran.slice(0, 4));
  const tahunSesuai = periode.semester === 'Ganjil'
    ? Number(tahun) === tahunMulai && Number(bulan) >= 7 && Number(bulan) <= 12
    : Number(tahun) === tahunMulai + 1 && Number(bulan) >= 1 && Number(bulan) <= 6;
  if (!tahunSesuai) {
    throw invalid('Tanggal absensi harus sesuai dengan tahun ajaran dan semester.');
  }
  if (!STATUS_ABSENSI.has(input.status)) {
    throw invalid('Status absensi harus Hadir, Sakit, Izin, atau Alfa.');
  }

  return { ...periode, nis, tanggal, status: input.status };
}

module.exports = { validateAbsensi, validateAbsensiPeriode };
