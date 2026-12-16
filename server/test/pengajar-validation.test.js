const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateKelasAssignment,
  validatePengajar,
  validatePengajarId,
} = require('../pengajar-validation');

const pengajarValid = {
  nama: ' Ust. Aisyah ',
  noHp: ' 08532352632 ',
  cabangId: '2',
  kelasIds: ['3', 4],
};

test('validatePengajar trims values and normalizes cabang id', () => {
  assert.deepEqual(validatePengajar(pengajarValid), {
    nama: 'Ust. Aisyah',
    noHp: '08532352632',
    cabangId: 2,
    kelasIds: [3, 4],
  });
});

test('validatePengajar rejects missing, invalid, and overlong fields', () => {
  for (const field of Object.keys(pengajarValid)) {
    const data = { ...pengajarValid, [field]: '' };
    assert.throws(() => validatePengajar(data), { status: 400 });
  }
  assert.throws(() => validatePengajar(null), { status: 400 });
  assert.throws(() => validatePengajar({ ...pengajarValid, nama: 'Ustadz 2' }), {
    status: 400,
    message: 'Nama pengajar tidak boleh mengandung angka.',
  });
  assert.throws(() => validatePengajar({ ...pengajarValid, noHp: '0824ABC' }), {
    status: 400,
    message: 'Nomor HP tidak boleh mengandung huruf.',
  });
  assert.throws(() => validatePengajar({ ...pengajarValid, nama: 'x'.repeat(101) }), {
    status: 400,
    message: 'Nama pengajar maksimal 100 karakter.',
  });
  for (const cabangId of [undefined, null, '', 0, -1, 'abc', 1.5, true, 2147483648]) {
    assert.throws(() => validatePengajar({ ...pengajarValid, cabangId }), {
      status: 400,
      message: 'Cabang pengajar wajib dipilih.',
    });
  }
  assert.deepEqual(
    validatePengajar({ ...pengajarValid, kelasIds: undefined }).kelasIds,
    [],
  );
  for (const kelasIds of [null, '3', [0], ['abc'], ['3', 3]]) {
    assert.throws(() => validatePengajar({ ...pengajarValid, kelasIds }), {
      status: 400,
    });
  }
});

test('validatePengajarId only accepts positive SQL integer ids', () => {
  assert.equal(validatePengajarId('4'), 4);
  for (const id of ['', '1x', '0', '-1', 1.5, 2147483648]) {
    assert.throws(() => validatePengajarId(id), { status: 400 });
  }
});

test('validateKelasAssignment keeps assignments within the branch and blocks other teachers', () => {
  const rows = [
    { id: 1, cabangId: 2, pengajarId: null },
    { id: 2, cabangId: 2, pengajarId: '5' },
  ];

  assert.doesNotThrow(() => validateKelasAssignment(rows, [1, 2], 2, 5));
  assert.throws(
    () => validateKelasAssignment(rows.slice(0, 1), [1, 2], 2, 5),
    { status: 400 },
  );
  assert.throws(
    () => validateKelasAssignment([{ ...rows[0], cabangId: 3 }], [1], 2, 5),
    { status: 400 },
  );
  assert.throws(
    () =>
      validateKelasAssignment([{ ...rows[0], pengajarId: 6 }], [1], 2, 5),
    { status: 409 },
  );
});

test('validateKelasAssignment rejects equivalent schedules for new assignments', () => {
  const rows = [
    {
      id: 1,
      cabangId: 2,
      pengajarId: null,
      jadwal: 'Senin - Kamis, 08.00 - 10.00',
    },
    {
      id: 2,
      cabangId: 2,
      pengajarId: null,
      jadwal: 'senin-kamis 08:00-10:00',
    },
  ];

  assert.throws(
    () => validateKelasAssignment(rows, [1, 2], 2, 5),
    {
      status: 409,
      message: 'Satu pengajar tidak dapat ditugaskan ke kelas dengan jadwal yang sama.',
    },
  );
  assert.doesNotThrow(() =>
    validateKelasAssignment(
      rows.map((kelas, index) => ({
        ...kelas,
        jadwal: index === 0 ? kelas.jadwal : 'Senin - Kamis, 13.00 - 15.00',
      })),
      [1, 2],
      2,
      5,
    ),
  );
});
