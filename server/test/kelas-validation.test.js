const test = require('node:test');
const assert = require('node:assert/strict');
const { validateKelas, validateKelasId } = require('../kelas-validation');

const kelasValid = {
  nama: ' Kelas Tahfidz ',
  waktu: 'Sore',
  pengajarId: '3',
  cabangId: 2,
  jadwal: ' Senin - Kamis, 13.00 - 15.00 ',
  ruangan: ' Ruang Umar ',
};

test('validateKelas trims text and normalizes relationship ids', () => {
  assert.deepEqual(validateKelas(kelasValid), {
    nama: 'Kelas Tahfidz',
    waktu: 'Sore',
    pengajarId: 3,
    cabangId: 2,
    jadwal: 'Senin - Kamis, 13.00 - 15.00',
    ruangan: 'Ruang Umar',
  });
  assert.equal(validateKelas({ ...kelasValid, waktu: 'Malam' }).waktu, 'Malam');
});

test('validateKelas rejects missing fields, invalid time, and overlong text', () => {
  for (const field of Object.keys(kelasValid).filter((field) => field !== 'pengajarId')) {
    assert.throws(() => validateKelas({ ...kelasValid, [field]: '' }), {
      status: 400,
    });
  }
  assert.throws(() => validateKelas(null), { status: 400 });
  assert.throws(() => validateKelas({ ...kelasValid, waktu: 'Siang' }), {
    status: 400,
    message: 'Waktu kelas harus Pagi, Sore, atau Malam.',
  });
  assert.throws(() => validateKelas({ ...kelasValid, nama: 'x'.repeat(101) }), {
    status: 400,
    message: 'Nama kelas maksimal 100 karakter.',
  });
  assert.throws(() => validateKelas({ ...kelasValid, jadwal: 'x'.repeat(101) }), {
    status: 400,
    message: 'Jadwal maksimal 100 karakter.',
  });
  assert.throws(() => validateKelas({ ...kelasValid, ruangan: 'x'.repeat(101) }), {
    status: 400,
    message: 'Ruangan maksimal 100 karakter.',
  });
});

test('validateKelas accepts an empty teacher assignment', () => {
  for (const pengajarId of [undefined, null, '', '  ']) {
    assert.equal(
      validateKelas({ ...kelasValid, pengajarId }).pengajarId,
      null,
    );
  }
});

test('validateKelas rejects invalid teacher and branch ids', () => {
  for (const pengajarId of [0, -1, 'abc', 1.5, 2147483648]) {
    assert.throws(() => validateKelas({ ...kelasValid, pengajarId }), {
      status: 400,
      message: 'Pengajar wajib dipilih.',
    });
  }
  for (const cabangId of [undefined, null, '', 0, -1, 'abc', 1.5, 2147483648]) {
    assert.throws(() => validateKelas({ ...kelasValid, cabangId }), {
      status: 400,
      message: 'Cabang wajib dipilih.',
    });
  }
});

test('validateKelasId accepts only positive SQL integer ids', () => {
  assert.equal(validateKelasId('5'), 5);
  for (const id of ['', '2x', '0', '-1', 1.5, 2147483648]) {
    assert.throws(() => validateKelasId(id), { status: 400 });
  }
});
