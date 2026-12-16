const test = require('node:test');
const assert = require('node:assert/strict');
const { nextSantriId, validateSantri } = require('../santri-validation');

const santriValid = {
  nama: 'Aisyah',
  tempatLahir: 'Bandung',
  tanggalLahir: '2017-03-12',
  sekolah: 'SD Islam',
  kelasId: '4',
  status: 'Nonaktif',
  namaAyah: 'Ayah',
  namaIbu: 'Ibu',
  kontak: '081234567890',
  alamat: 'Jl. Melati',
  cabangId: 1,
};

test('validateSantri trims values', () => {
  assert.deepEqual(validateSantri({
    ...santriValid,
    nama: '  Aisyah  ',
    tempatLahir: ' Bandung ',
    sekolah: ' SD Islam ',
    namaAyah: ' Ayah ',
    namaIbu: ' Ibu ',
    kontak: ' 081234567890 ',
    alamat: ' Jl. Melati ',
  }), {
    nama: 'Aisyah',
    tempatLahir: 'Bandung',
    tanggalLahir: '2017-03-12',
    sekolah: 'SD Islam',
    kelasId: 4,
    status: 'Nonaktif',
    namaAyah: 'Ayah',
    namaIbu: 'Ibu',
    kontak: '081234567890',
    alamat: 'Jl. Melati',
    cabangId: 1,
  });
});

test('validateSantri rejects every missing or blank required field', () => {
  for (const field of Object.keys(santriValid)) {
    const missing = { ...santriValid };
    delete missing[field];
    assert.throws(() => validateSantri(missing), { status: 400 });

    const data = { ...santriValid, [field]: '   ' };
    assert.throws(() => validateSantri(data), { status: 400 });
  }
  assert.throws(() => validateSantri({ ...santriValid, tempatLahir: undefined }), {
    status: 400,
    message: 'Tempat lahir wajib diisi.',
  });
});

test('validateSantri rejects digits in names and letters in phone numbers', () => {
  for (const [field, label] of [
    ['nama', 'Nama santri'],
    ['namaAyah', 'Nama ayah'],
    ['namaIbu', 'Nama ibu'],
  ]) {
    assert.throws(() => validateSantri({ ...santriValid, [field]: 'Nama 123' }), {
      status: 400,
      message: `${label} tidak boleh mengandung angka.`,
    });
  }

  assert.throws(() => validateSantri({ ...santriValid, kontak: '0812ABC' }), {
    status: 400,
    message: 'Nomor telepon tidak boleh mengandung huruf.',
  });
  assert.equal(
    validateSantri({ ...santriValid, kontak: '+62 812-3456-7890' }).kontak,
    '+62 812-3456-7890',
  );
});

test('validateSantri rejects invalid dates, class ids, and overlong fields', () => {
  assert.throws(() => validateSantri({ ...santriValid, tanggalLahir: '2025-02-29' }), {
    status: 400,
    message: 'Tanggal lahir tidak valid.',
  });
  for (const kelasId of [undefined, null, '', 0, -1, 'abc', 1.5, 2147483648]) {
    assert.throws(() => validateSantri({ ...santriValid, kelasId }), {
      status: 400,
      message: 'Kelas wajib dipilih.',
    });
  }
  assert.throws(() => validateSantri({ ...santriValid, kelasId: '3x' }), {
    status: 400,
    message: 'Kelas wajib dipilih.',
  });
  assert.throws(() => validateSantri({ ...santriValid, nama: 'x'.repeat(101) }), {
    status: 400,
    message: 'Nama santri maksimal 100 karakter.',
  });
  for (const cabangId of [undefined, null, '', 0, -1, 'abc', 1.5, true, 2147483648]) {
    assert.throws(() => validateSantri({ ...santriValid, cabangId }), {
      status: 400,
      message: 'Cabang wajib dipilih.',
    });
  }
  assert.equal(validateSantri({ ...santriValid, cabangId: '2' }).cabangId, 2);
});

test('nextSantriId increments the largest existing numeric NIS', () => {
  assert.equal(nextSantriId(9), 'RSQ010');
  assert.equal(nextSantriId(null), 'RSQ001');
});
