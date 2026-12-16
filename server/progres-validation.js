const JENIS_VALID = new Set([
  'tilawah',
  'hafalan-quran',
  'hafalan-doa',
  'hafalan-hadist',
]);
const SEMESTER_VALID = new Set(['Ganjil', 'Genap']);
const PENILAIAN_DOA_VALID = new Set(['B.L.', 'L', 'L.D.A']);
const PENILAIAN_HADIST_VALID = new Set(['B.L', 'L', 'L.D.A.P']);

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function requiredText(value, field, maxLength) {
  if (typeof value !== 'string') throw invalid(`${field} wajib diisi.`);
  const normalized = value.trim();
  if (!normalized) throw invalid(`${field} wajib diisi.`);
  if (normalized.length > maxLength) {
    throw invalid(`${field} maksimal ${maxLength} karakter.`);
  }
  return normalized;
}

function optionalText(value, field, maxLength) {
  if (value == null || value === '') return null;
  if (typeof value !== 'string') throw invalid(`${field} harus berupa teks.`);
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw invalid(`${field} maksimal ${maxLength} karakter.`);
  }
  return normalized || null;
}

function validatePeriode(tahunAjaran, semester) {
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

function requiredDate(value) {
  const tanggal = requiredText(value, 'Tanggal', 10);
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(tanggal)) {
    throw invalid('Tanggal harus menggunakan format YYYY-MM-DD.');
  }
  const parsedDate = new Date(`${tanggal}T00:00:00.000Z`);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== tanggal
  ) {
    throw invalid('Tanggal tidak valid.');
  }
  return tanggal;
}

function validateProgresBelajar(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalid('Data progres belajar tidak valid.');
  }

  const jenis = input.jenis;
  if (!JENIS_VALID.has(jenis)) throw invalid('Jenis progres belajar tidak valid.');

  const id = requiredText(input.id, 'ID progres', 64);
  if (!/^[\w-]+$/.test(id)) throw invalid('ID progres tidak valid.');
  const santriId = requiredText(input.santriId, 'NIS santri', 20);
  const periode = validatePeriode(input.tahunAjaran, input.semester);
  const catatan = optionalText(input.catatan, 'Catatan', 65535);
  const data = {
    id,
    jenis,
    santriId,
    tanggal: requiredDate(input.tanggal),
    ...periode,
    catatan,
    dibuatOleh: optionalText(input.dibuatOleh, 'Dibuat oleh', 100),
  };

  if (jenis === 'tilawah' || jenis === 'hafalan-quran') {
    const parafPengajar = requiredText(input.parafPengajar, 'Paraf pengajar', 100);
    return {
      ...data,
      hal: requiredText(input.hal, 'Hal', 30),
      surah: requiredText(input.surah, 'Surah', 100),
      ayat: requiredText(input.ayat, 'Ayat', 50),
      nilai: requiredText(input.nilai, 'Nilai', 20),
      kesalahan: optionalText(input.kesalahan, 'Kesalahan', 50),
      keterangan: optionalText(input.keterangan, 'Keterangan', 150),
      parafPengajar,
    };
  }

  if (jenis === 'hafalan-doa') {
    const penilaianDoa = input.penilaianDoa;
    if (!PENILAIAN_DOA_VALID.has(penilaianDoa)) {
      throw invalid('Penilaian do’a tidak valid.');
    }
    return {
      ...data,
      namaDoa: requiredText(input.namaDoa, 'Nama do’a', 150),
      penilaianDoa,
      parafPengajar: requiredText(input.parafPengajar, 'Paraf pengajar', 100),
      catatan: requiredText(catatan, 'Catatan', 65535),
    };
  }

  const penilaianHadist = input.penilaianHadist;
  if (!PENILAIAN_HADIST_VALID.has(penilaianHadist)) {
    throw invalid('Penilaian hadist tidak valid.');
  }
  return {
    ...data,
    namaHadist: requiredText(input.namaHadist, 'Nama hadist', 150),
    penilaianHadist,
    catatan: requiredText(catatan, 'Catatan', 65535),
  };
}

module.exports = { validateProgresBelajar };
