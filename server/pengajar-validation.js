const { validateKelasId } = require('./kelas-validation');

function invalid(message, status = 400) {
  const error = new Error(message);
  error.status = status;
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

function validatePengajar(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalid('Data pengajar tidak valid.');
  }

  const nama = requiredText(input.nama, 'Nama pengajar', 100);
  if (/\p{N}/u.test(nama)) {
    throw invalid('Nama pengajar tidak boleh mengandung angka.');
  }

  const noHp = requiredText(input.noHp, 'Nomor HP', 20);
  if (/\p{L}/u.test(noHp)) {
    throw invalid('Nomor HP tidak boleh mengandung huruf.');
  }

  const rawCabangId = typeof input.cabangId === 'string'
    ? input.cabangId.trim()
    : input.cabangId;
  const cabangId = typeof rawCabangId === 'number'
    ? rawCabangId
    : typeof rawCabangId === 'string' && /^\d+$/.test(rawCabangId)
      ? Number(rawCabangId)
      : NaN;
  if (!Number.isSafeInteger(cabangId) || cabangId <= 0 || cabangId > 2147483647) {
    throw invalid('Cabang pengajar wajib dipilih.');
  }

  const kelasIds = input.kelasIds === undefined ? [] : input.kelasIds;
  if (!Array.isArray(kelasIds)) {
    throw invalid('Daftar kelas pengajar tidak valid.');
  }
  const kelasIdsValid = kelasIds.map(validateKelasId);
  if (new Set(kelasIdsValid).size !== kelasIdsValid.length) {
    throw invalid('Kelas tidak boleh dipilih lebih dari sekali.');
  }

  return { nama, noHp, cabangId, kelasIds: kelasIdsValid };
}

function validatePengajarId(value) {
  const rawId = typeof value === 'string' ? value.trim() : value;
  const id = typeof rawId === 'number'
    ? rawId
    : typeof rawId === 'string' && /^\d+$/.test(rawId)
      ? Number(rawId)
      : NaN;
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
    throw invalid('ID pengajar tidak valid.');
  }
  return id;
}

function normalizeJadwal(value) {
  return typeof value === 'string'
    ? value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
    : '';
}

function validateKelasAssignment(rows, kelasIds, cabangId, pengajarId) {
  if (rows.length !== kelasIds.length) {
    throw invalid('Salah satu kelas yang dipilih tidak ditemukan.');
  }

  for (const kelas of rows) {
    if (String(kelas.cabangId) !== String(cabangId)) {
      throw invalid('Kelas harus berasal dari cabang yang dipilih.');
    }
    if (
      kelas.pengajarId !== null &&
      kelas.pengajarId !== undefined &&
      String(kelas.pengajarId) !== String(pengajarId)
    ) {
      throw invalid('Kelas sudah ditugaskan ke pengajar lain.', 409);
    }
  }

  // shortcut: checks equivalent free-text schedules; structured days/times are needed for partial overlaps.
  for (let index = 0; index < rows.length; index += 1) {
    const jadwal = normalizeJadwal(rows[index].jadwal);
    if (!jadwal) continue;

    for (let otherIndex = index + 1; otherIndex < rows.length; otherIndex += 1) {
      const jadwalLain = normalizeJadwal(rows[otherIndex].jadwal);
      const sudahDitugaskanBersama =
        String(rows[index].pengajarId) === String(pengajarId) &&
        String(rows[otherIndex].pengajarId) === String(pengajarId);
      if (jadwal === jadwalLain && !sudahDitugaskanBersama) {
        throw invalid(
          'Satu pengajar tidak dapat ditugaskan ke kelas dengan jadwal yang sama.',
          409,
        );
      }
    }
  }
}

module.exports = {
  validateKelasAssignment,
  validatePengajar,
  validatePengajarId,
};
