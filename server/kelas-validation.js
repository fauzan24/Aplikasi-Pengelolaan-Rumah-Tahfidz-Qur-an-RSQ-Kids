const waktuValid = new Set(['Pagi', 'Sore', 'Malam']);

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function requiredText(value, field, maxLength) {
  if (typeof value !== 'string' || !value.trim()) {
    throw invalid(`${field} wajib diisi.`);
  }

  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw invalid(`${field} maksimal ${maxLength} karakter.`);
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
  if (
    value === undefined ||
    value === null ||
    (typeof value === 'string' && !value.trim())
  ) {
    return null;
  }
  return requiredId(value, field);
}

function validateKelas(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalid('Data kelas tidak valid.');
  }

  if (!waktuValid.has(input.waktu)) {
    throw invalid('Waktu kelas harus Pagi, Sore, atau Malam.');
  }

  return {
    nama: requiredText(input.nama, 'Nama kelas', 100),
    waktu: input.waktu,
    pengajarId: optionalId(input.pengajarId, 'Pengajar'),
    cabangId: requiredId(input.cabangId, 'Cabang'),
    jadwal: requiredText(input.jadwal, 'Jadwal', 100),
    ruangan: requiredText(input.ruangan, 'Ruangan', 100),
  };
}

function validateKelasId(value) {
  return requiredId(value, 'ID kelas');
}

module.exports = { validateKelas, validateKelasId };
