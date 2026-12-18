const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateAbsensi,
  validateAbsensiPeriode,
} = require('../absensi-validation');

test('validates attendance date and academic period', () => {
  assert.deepEqual(
    validateAbsensi({
      nis: ' RSQ001 ',
      tanggal: '2026-08-12',
      tahunAjaran: '2026/2027',
      semester: 'Ganjil',
      status: 'Hadir',
    }),
    {
      nis: 'RSQ001',
      tanggal: '2026-08-12',
      tahunAjaran: '2026/2027',
      semester: 'Ganjil',
      status: 'Hadir',
    },
  );
  assert.deepEqual(
    validateAbsensiPeriode({ tahunAjaran: '2026/2027', semester: 'Genap' }),
    { tahunAjaran: '2026/2027', semester: 'Genap' },
  );
  assert.equal(
    validateAbsensi({
      nis: 'RSQ001',
      tanggal: '2027-01-08',
      tahunAjaran: '2026/2027',
      semester: 'Genap',
      status: 'Izin',
    }).semester,
    'Genap',
  );
});

test('rejects invalid date, mismatched semester, NIS, and status', () => {
  const dasar = {
    nis: 'RSQ001',
    tanggal: '2026-08-12',
    tahunAjaran: '2026/2027',
    semester: 'Ganjil',
    status: 'Hadir',
  };

  assert.throws(
    () => validateAbsensi({ ...dasar, tanggal: '2026-02-30' }),
    /Tanggal absensi tidak valid/,
  );
  assert.throws(
    () => validateAbsensi({ ...dasar, tanggal: '2027-01-12' }),
    /harus sesuai/,
  );
  assert.throws(
    () => validateAbsensi({ ...dasar, nis: 'RSQ 001' }),
    /NIS santri tidak valid/,
  );
  assert.throws(
    () => validateAbsensi({ ...dasar, status: 'Terlambat' }),
    /Status absensi harus/,
  );
  assert.throws(
    () => validateAbsensiPeriode({ tahunAjaran: '2026/2028', semester: 'Ganjil' }),
    /Tahun ajaran harus/,
  );
});
