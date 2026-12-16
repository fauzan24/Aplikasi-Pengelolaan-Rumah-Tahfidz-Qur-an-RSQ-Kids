function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function validateCabang(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalid('Data cabang tidak valid.');
  }

  if (typeof input.nama !== 'string' || !input.nama.trim()) {
    throw invalid('Nama cabang wajib diisi.');
  }
  const nama = input.nama.trim();
  if (nama.length > 100) {
    throw invalid('Nama cabang maksimal 100 karakter.');
  }

  const alamat = input.alamat == null ? '' : input.alamat;
  if (typeof alamat !== 'string') throw invalid('Alamat cabang harus berupa teks.');
  if (alamat.trim().length > 500) {
    throw invalid('Alamat cabang maksimal 500 karakter.');
  }

  return { nama, alamat: alamat.trim() || null };
}

module.exports = { validateCabang };
