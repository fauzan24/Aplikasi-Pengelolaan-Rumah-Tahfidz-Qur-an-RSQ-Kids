const test = require('node:test');
const assert = require('node:assert/strict');
const { validateCabang } = require('../cabang-validation');

test('validateCabang trims the name and normalizes an empty address', () => {
  assert.deepEqual(validateCabang({ nama: ' Cabang Utara ', alamat: '  ' }), {
    nama: 'Cabang Utara',
    alamat: null,
  });
});

test('validateCabang rejects missing or overlong names and addresses', () => {
  for (const nama of [undefined, '', '  ', 'x'.repeat(101)]) {
    assert.throws(() => validateCabang({ nama }), { status: 400 });
  }
  assert.throws(() => validateCabang({ nama: 'Cabang', alamat: 'x'.repeat(501) }), {
    status: 400,
    message: 'Alamat cabang maksimal 500 karakter.',
  });
});
