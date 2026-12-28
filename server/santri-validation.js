const statusValid = new Set(['Aktif', 'Waiting list', 'Nonaktif']);

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function requiredText(value, field, maxLength) {
  if (value == null) throw invalid(`${field} wajib diisi.`);
  if (typeof value !== 'string') throw invalid(`${field} harus berupa teks.`);

  const normalized = value.trim();
  if (!normalized) throw invalid(`${field} wajib diisi.`);
  if (normalized.length > maxLength) {
    throw invalid(`${field} maksimal ${maxLength} karakter.`);
  }

  return normalized;
}

function requiredName(value, field) {
  const normalized = requiredText(value, field, 100);
  if (/\p{N}/u.test(normalized)) {
    throw invalid(`${field} tidak boleh mengandung angka.`);
  }
  return normalized;
}

function requiredId(value, field) {
  const rawId = typeof value === 'string' ? value.trim() : value;
  const id = typeof rawId === 'number'
    ? rawId
    : typeof rawId === 'string' && /^\d+$/.test(rawId)
      ? Number(rawId)
      : NaN;
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
    throw invalid(`${field} wajib dipilih.`);
  }
  return id;
}

function optionalId(value, field) {
  if (value == null || value === '') return null;
  return requiredId(value, field);
}

function validateSantri(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalid('Data santri tidak valid.');
  }

  const nama = requiredName(input.nama, 'Nama santri');

  const kelasId = requiredId(input.kelasId, 'Kelas');

  const status = input.status;
  if (!status) throw invalid('Status wajib diisi.');
  if (!statusValid.has(status)) {
    throw invalid('Status harus Aktif, Waiting list, atau Nonaktif.');
  }

  const cabangId = requiredId(input.cabangId, 'Cabang');

  const tanggalLahir = requiredText(input.tanggalLahir, 'Tanggal lahir', 10);
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(tanggalLahir)) {
    throw invalid('Tanggal lahir harus menggunakan format YYYY-MM-DD.');
  }
  const parsedDate = new Date(`${tanggalLahir}T00:00:00.000Z`);
  if (parsedDate.toISOString().slice(0, 10) !== tanggalLahir) {
    throw invalid('Tanggal lahir tidak valid.');
  }

  const kontak = requiredText(input.kontak, 'Kontak', 20);
  if (/\p{L}/u.test(kontak)) {
    throw invalid('Nomor telepon tidak boleh mengandung huruf.');
  }

  return {
    nama,
    tempatLahir: requiredText(input.tempatLahir, 'Tempat lahir', 100),
    tanggalLahir,
    sekolah: requiredText(input.sekolah, 'Sekolah', 150),
    kelasId,
    status,
    namaAyah: requiredName(input.namaAyah, 'Nama ayah'),
    namaIbu: requiredName(input.namaIbu, 'Nama ibu'),
    kontak,
    alamat: requiredText(input.alamat, 'Alamat', 65535),
    cabangId,
    walisantriId: optionalId(input.walisantriId, 'Akun wali santri'),
  };
}

function nextSantriId(lastNumber) {
  const currentNumber = Number(lastNumber || 0);
  if (!Number.isSafeInteger(currentNumber) || currentNumber < 0 || currentNumber >= Number.MAX_SAFE_INTEGER) {
    throw new Error('Nomor NIS terakhir tidak valid.');
  }

  return `RSQ${String(currentNumber + 1).padStart(3, '0')}`;
}

module.exports = { nextSantriId, validateSantri };
