const test = require('node:test');
const assert = require('node:assert/strict');
const { validateNilaiBatch, validateNilaiPeriode } = require('../nilai-validation');

const periodeValid = { tahunAjaran: '2025/2026', semester: 'Genap' };
const nilaiValid = {
  nis: ' RSQ001 ',
  bacaan: 90,
  doa: null,
  tahfidz: 80,
  hadits: 0,
  adab: 100,
};

test('validateNilaiPeriode trims and accepts consecutive academic years', () => {
  assert.deepEqual(
    validateNilaiPeriode({ tahunAjaran: ' 2025/2026 ', semester: 'Ganjil' }),
    { tahunAjaran: '2025/2026', semester: 'Ganjil' },
  );
});

test('validateNilaiPeriode rejects invalid years and semesters', () => {
  for (const tahunAjaran of ['', '2025-2026', '2025/2027', '25/2026']) {
    assert.throws(() => validateNilaiPeriode({ ...periodeValid, tahunAjaran }), {
      status: 400,
    });
  }
  assert.throws(() => validateNilaiPeriode({ ...periodeValid, semester: 'Tengah' }), {
    status: 400,
  });
  assert.throws(() => validateNilaiPeriode(null), { status: 400 });
});

test('validateNilaiBatch trims NIS and accepts integer scores or null', () => {
  assert.deepEqual(validateNilaiBatch({
    ...periodeValid,
    nilai: [nilaiValid],
  }), {
    ...periodeValid,
    nilai: [{ ...nilaiValid, nis: 'RSQ001' }],
  });
});

test('validateNilaiBatch rejects empty, duplicate, or invalid scores', () => {
  assert.throws(() => validateNilaiBatch({ ...periodeValid, nilai: [] }), { status: 400 });
  assert.throws(() => validateNilaiBatch({
    ...periodeValid,
    nilai: [nilaiValid, { ...nilaiValid }],
  }), { status: 400 });

  for (const score of [-1, 101, 1.5, '90', undefined]) {
    assert.throws(() => validateNilaiBatch({
      ...periodeValid,
      nilai: [{ ...nilaiValid, bacaan: score }],
    }), { status: 400 });
  }
});
