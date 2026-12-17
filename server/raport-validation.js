const { validatePeriodeAkademik } = require('./periode-akademik-validation');

const ASPEK_RAPORT = Object.freeze({
  bacaan: "Bacaan Iqro / Al-Qur'an",
  doa: 'Hafalan Doa Harian',
  tahfidz: 'Hafalan Surat Pendek (Tahfidz)',
  hadits: 'Hafalan Hadits Pilihan',
  adab: 'Adab dan Kedisiplinan',
});

const FOKUS_ASPEK = Object.freeze({
  bacaan: "bacaan Al-Qur'an",
  doa: 'hafalan doa',
  tahfidz: "hafalan Al-Qur'an",
  hadits: 'hafalan hadits',
  adab: 'adab dan kedisiplinan',
});

const KETERANGAN_GRADE = Object.freeze({
  A: 'sangat baik. Pertahankan konsistensi.',
  B: 'baik. Terus tingkatkan konsistensi dan ketelitian.',
  C: 'cukup. Perlu latihan dan pendampingan rutin.',
  D: 'perlu ditingkatkan melalui latihan bertahap dan pendampingan.',
});

function catatanSesuaiGrade(aspek, grade) {
  const fokus = FOKUS_ASPEK[aspek];
  const keterangan = KETERANGAN_GRADE[grade];
  return fokus && keterangan ? `Capaian ${fokus} ${keterangan}` : '';
}

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}

function validateRaportCatatan(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    invalid('Data catatan raport tidak valid.');
  }

  const periode = validatePeriodeAkademik(input);
  const nis = typeof input.nis === 'string' ? input.nis.trim() : '';
  if (!/^[A-Za-z0-9_-]{1,20}$/.test(nis)) {
    invalid('NIS santri tidak valid.');
  }
  if (!Array.isArray(input.catatan) || input.catatan.length < 1 || input.catatan.length > 5) {
    invalid('Catatan raport harus berisi satu sampai lima aspek.');
  }

  const aspekTerisi = new Set();
  const catatan = input.catatan.map((item) => {
    if (
      !item ||
      typeof item !== 'object' ||
      !Object.prototype.hasOwnProperty.call(ASPEK_RAPORT, item.aspek) ||
      typeof item.catatan !== 'string'
    ) {
      invalid('Aspek atau isi catatan raport tidak valid.');
    }
    if (item.catatan.length > 1000) {
      invalid('Catatan raport maksimal 1000 karakter.');
    }
    if (aspekTerisi.has(item.aspek)) {
      invalid('Aspek catatan raport tidak boleh duplikat.');
    }
    aspekTerisi.add(item.aspek);
    return { aspek: item.aspek, catatan: item.catatan.trim() };
  });

  return {
    nis,
    ...periode,
    catatan,
  };
}

module.exports = { ASPEK_RAPORT, catatanSesuaiGrade, validateRaportCatatan };
