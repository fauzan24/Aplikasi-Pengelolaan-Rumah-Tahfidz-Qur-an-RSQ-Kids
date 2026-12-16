const test = require('node:test');
const assert = require('node:assert/strict');
const { validateProgresBelajar } = require('../progres-validation');

const progresValid = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  santriId: 'RSQ001',
  tanggal: '2026-04-05',
  tahunAjaran: '2025/2026',
  semester: 'Genap',
  catatan: 'Catatan perkembangan.',
  dibuatOleh: 'Ust. Aisyah',
};

test('validateProgresBelajar accepts the four existing progress types', () => {
  const tilawah = validateProgresBelajar({
    ...progresValid,
    jenis: 'tilawah',
    hal: '1',
    surah: 'Al-Fatihah',
    ayat: '1-7',
    nilai: 'A',
    parafPengajar: 'Ust. Aisyah',
  });
  assert.equal(tilawah.tahunAjaran, '2025/2026');
  assert.equal(tilawah.santriId, 'RSQ001');

  assert.equal(validateProgresBelajar({
    ...progresValid,
    jenis: 'hafalan-quran',
    hal: '2',
    surah: 'An-Nas',
    ayat: '1-6',
    nilai: 'Lancar',
    parafPengajar: 'Ust. Aisyah',
  }).jenis, 'hafalan-quran');

  assert.equal(validateProgresBelajar({
    ...progresValid,
    jenis: 'hafalan-doa',
    namaDoa: 'Doa sebelum makan',
    penilaianDoa: 'L.D.A',
    parafPengajar: 'Ust. Aisyah',
  }).penilaianDoa, 'L.D.A');

  assert.equal(validateProgresBelajar({
    ...progresValid,
    jenis: 'hafalan-hadist',
    namaHadist: 'Hadist kebersihan',
    penilaianHadist: 'L.D.A.P',
  }).penilaianHadist, 'L.D.A.P');
});

test('validateProgresBelajar rejects invalid periods, dates, types, and fields', () => {
  const validTilawah = {
    ...progresValid,
    jenis: 'tilawah',
    hal: '1',
    surah: 'Al-Fatihah',
    ayat: '1-7',
    nilai: 'A',
    parafPengajar: 'Ust. Aisyah',
  };
  for (const input of [
    { ...validTilawah, jenis: 'unknown' },
    { ...validTilawah, tahunAjaran: '2025/2027' },
    { ...validTilawah, semester: 'Tengah' },
    { ...validTilawah, tanggal: '2026-02-30' },
    { ...validTilawah, tanggal: '2026-99-99' },
    { ...validTilawah, santriId: '' },
    { ...validTilawah, surah: '' },
  ]) {
    assert.throws(() => validateProgresBelajar(input), { status: 400 });
  }
});

test('validateProgresBelajar checks category-specific assessments', () => {
  assert.throws(() => validateProgresBelajar({
    ...progresValid,
    jenis: 'hafalan-doa',
    namaDoa: 'Doa sebelum makan',
    penilaianDoa: 'Sangat lancar',
    parafPengajar: 'Ust. Aisyah',
  }), { status: 400 });
  assert.throws(() => validateProgresBelajar({
    ...progresValid,
    jenis: 'hafalan-hadist',
    namaHadist: 'Hadist kebersihan',
    penilaianHadist: 'A',
  }), { status: 400 });
});
