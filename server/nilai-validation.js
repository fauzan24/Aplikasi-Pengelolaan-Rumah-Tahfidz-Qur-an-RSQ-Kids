const ASPEK_NILAI = ['bacaan', 'doa', 'tahfidz', 'hadits', 'adab'];
const SEMESTER_VALID = new Set(['Ganjil', 'Genap']);

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function validatePeriode(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalid('Data periode penilaian tidak valid.');
  }

  const { tahunAjaran, semester } = input;
  const periode = typeof tahunAjaran === 'string'
    ? tahunAjaran.trim().match(/^(\d{4})\/(\d{4})$/)
    : null;

  if (!periode || Number(periode[2]) !== Number(periode[1]) + 1) {
    throw invalid('Tahun ajaran harus berformat YYYY/YYYY.');
  }
  if (!SEMESTER_VALID.has(semester)) {
    throw invalid('Semester harus Ganjil atau Genap.');
  }

  return { tahunAjaran: `${periode[1]}/${periode[2]}`, semester };
}

function validateNilaiBatch(input) {
  const periode = validatePeriode(input);
  if (!Array.isArray(input.nilai) || input.nilai.length === 0) {
    throw invalid('Daftar nilai wajib diisi.');
  }

  const santri = new Set();
  const nilai = input.nilai.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw invalid('Data nilai santri tidak valid.');
    }

    const nis = typeof item.nis === 'string' ? item.nis.trim() : '';
    if (!nis || nis.length > 20) {
      throw invalid('NIS santri wajib diisi maksimal 20 karakter.');
    }
    if (santri.has(nis)) {
      throw invalid('NIS santri tidak boleh duplikat dalam satu permintaan.');
    }
    santri.add(nis);

    const nilaiSantri = { nis };
    for (const aspek of ASPEK_NILAI) {
      const score = item[aspek];
      if (score !== null && (!Number.isInteger(score) || score < 0 || score > 100)) {
        throw invalid(`Nilai ${aspek} harus bilangan bulat 0 sampai 100 atau kosong.`);
      }
      nilaiSantri[aspek] = score;
    }
    return nilaiSantri;
  });

  return { ...periode, nilai };
}

module.exports = { validateNilaiBatch, validateNilaiPeriode: validatePeriode };
