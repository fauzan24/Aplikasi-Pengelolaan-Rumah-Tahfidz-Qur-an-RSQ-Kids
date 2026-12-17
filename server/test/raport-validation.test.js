const test = require('node:test');
const assert = require('node:assert/strict');
const {
  catatanSesuaiGrade,
  validateRaportCatatan,
} = require('../raport-validation');

test('creates a development note from the grade and aspect', () => {
  assert.equal(
    catatanSesuaiGrade('bacaan', 'A'),
    "Capaian bacaan Al-Qur'an sangat baik. Pertahankan konsistensi.",
  );
  assert.equal(
    catatanSesuaiGrade('adab', 'D'),
    'Capaian adab dan kedisiplinan perlu ditingkatkan melalui latihan bertahap dan pendampingan.',
  );
  assert.equal(catatanSesuaiGrade('doa', ''), '');
});

test('validates and trims report development notes', () => {
  assert.deepEqual(
    validateRaportCatatan({
      nis: ' RSQ001 ',
      tahunAjaran: '2026/2027',
      semester: 'Ganjil',
      catatan: [
        { aspek: 'bacaan', catatan: '  Bacaan semakin lancar.  ' },
        { aspek: 'doa', catatan: '' },
      ],
    }),
    {
      nis: 'RSQ001',
      tahunAjaran: '2026/2027',
      semester: 'Ganjil',
      catatan: [
        { aspek: 'bacaan', catatan: 'Bacaan semakin lancar.' },
        { aspek: 'doa', catatan: '' },
      ],
    },
  );
});

test('rejects invalid, duplicate, or overlong report notes', () => {
  const dasar = {
    nis: 'RSQ001',
    tahunAjaran: '2026/2027',
    semester: 'Ganjil',
  };

  assert.throws(
    () => validateRaportCatatan({ ...dasar, catatan: [] }),
    /satu sampai lima aspek/,
  );
  assert.throws(
    () => validateRaportCatatan({
      ...dasar,
      catatan: [
        { aspek: 'bacaan', catatan: 'A' },
        { aspek: 'bacaan', catatan: 'B' },
      ],
    }),
    /tidak boleh duplikat/,
  );
  assert.throws(
    () => validateRaportCatatan({
      ...dasar,
      catatan: [{ aspek: 'unknown', catatan: 'A' }],
    }),
    /tidak valid/,
  );
  assert.throws(
    () => validateRaportCatatan({
      ...dasar,
      catatan: [{ aspek: 'adab', catatan: 'x'.repeat(1001) }],
    }),
    /1000 karakter/,
  );
});
