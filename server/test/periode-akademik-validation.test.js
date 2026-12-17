const test = require('node:test');
const assert = require('node:assert/strict');
const {
  isPeriodeArsip,
  urutanPeriode,
  validatePembayaranSpp,
  validatePeriodeAkademik,
} = require('../periode-akademik-validation');

test('validates sequential academic years and semester values', () => {
  assert.deepEqual(
    validatePeriodeAkademik({ tahunAjaran: '2026/2027', semester: 'Genap' }),
    { tahunAjaran: '2026/2027', semester: 'Genap' },
  );
  assert.throws(
    () => validatePeriodeAkademik({ tahunAjaran: '2026/2028', semester: 'Ganjil' }),
    /YYYY\/YYYY/,
  );
  assert.throws(
    () => validatePeriodeAkademik({ tahunAjaran: '2026/2027', semester: 'Ganjil ' }),
    /Semester harus/,
  );
});

test('orders periods so older semesters can be kept read-only', () => {
  const ganjil = validatePeriodeAkademik({ tahunAjaran: '2026/2027', semester: 'Ganjil' });
  const genap = validatePeriodeAkademik({ tahunAjaran: '2026/2027', semester: 'Genap' });
  const nextYear = validatePeriodeAkademik({ tahunAjaran: '2027/2028', semester: 'Ganjil' });

  assert.ok(urutanPeriode(genap) > urutanPeriode(ganjil));
  assert.ok(urutanPeriode(nextYear) > urutanPeriode(genap));
});

test('keeps archived years and semesters read-only after selecting them again', () => {
  const archive = {
    arsipTahunAjaran: ['2025/2026'],
    arsipPeriode: [{ tahunAjaran: '2026/2027', semester: 'Ganjil' }],
  };

  assert.equal(isPeriodeArsip({
    tahunAjaran: '2025/2026',
    semester: 'Genap',
  }, archive), true);
  assert.equal(isPeriodeArsip({
    tahunAjaran: '2026/2027',
    semester: 'Ganjil',
  }, archive), true);
  assert.equal(isPeriodeArsip({
    tahunAjaran: '2026/2027',
    semester: 'Genap',
  }, archive), false);
});

test('reopening a semester leaves other archived periods read-only', () => {
  const archive = {
    arsipTahunAjaran: ['2027/2028', '2025/2026'],
    arsipPeriode: [
      { tahunAjaran: '2026/2027', semester: 'Genap' },
      { tahunAjaran: '2027/2028', semester: 'Ganjil' },
    ],
  };

  assert.equal(isPeriodeArsip({
    tahunAjaran: '2026/2027',
    semester: 'Ganjil',
  }, archive), false);
  assert.equal(isPeriodeArsip({
    tahunAjaran: '2026/2027',
    semester: 'Genap',
  }, archive), true);
  assert.equal(isPeriodeArsip({
    tahunAjaran: '2027/2028',
    semester: 'Ganjil',
  }, archive), true);
});

test('validates SPP updates at an academic-year month boundary', () => {
  assert.deepEqual(
    validatePembayaranSpp({
      santriId: 'RSQ001',
      tahunAjaran: '2026/2027',
      bulan: 12,
      lunas: true,
    }),
    { santriId: 'RSQ001', tahunAjaran: '2026/2027', bulan: 12, lunas: true },
  );
  assert.throws(
    () => validatePembayaranSpp({
      santriId: 'RSQ001',
      tahunAjaran: '2026/2027',
      bulan: 13,
      lunas: true,
    }),
    /1 sampai 12/,
  );
});
