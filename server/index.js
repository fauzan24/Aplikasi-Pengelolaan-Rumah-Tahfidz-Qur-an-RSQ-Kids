require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { nextSantriId, validateSantri } = require('./santri-validation');
const { validateCabang } = require('./cabang-validation');
const {
  validateKelasAssignment,
  validatePengajar,
  validatePengajarId,
} = require('./pengajar-validation');
const { validateKelas, validateKelasId } = require('./kelas-validation');
const { validateNilaiBatch, validateNilaiPeriode } = require('./nilai-validation');
const { validateProgresBelajar } = require('./progres-validation');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const SANTRI_ID_LOCK = 'db_tahfidz_rsq_santri_id';
const SANTRI_COLUMNS = `
  s.id,
  s.nama,
  s.tempat_lahir AS tempatLahir,
  DATE_FORMAT(s.tanggal_lahir, '%Y-%m-%d') AS tanggalLahir,
  s.sekolah,
  COALESCE(k.waktu, s.kelas) AS kelas,
  s.kelas_id AS kelasId,
  k.nama AS kelasNama,
  k.waktu AS kelasWaktu,
  s.status,
  s.nama_ayah AS namaAyah,
  s.nama_ibu AS namaIbu,
  s.kontak,
  s.alamat,
  s.cabang_id AS cabangId,
  c.nama AS cabangNama
`;
const PENGAJAR_COLUMNS = `
  p.id,
  p.kode_pengajar AS kodePengajar,
  p.nama,
  p.jabatan,
  p.no_hp AS noHp,
  p.bidang,
  p.cabang_id AS cabangId,
  c.nama AS cabangNama
`;
const KELAS_COLUMNS = `
  k.id,
  k.nama,
  k.waktu,
  k.pengajar_id AS pengajarId,
  p.nama AS pengajar,
  k.jadwal,
  k.ruangan,
  k.cabang_id AS cabangId,
  c.nama AS cabangNama
`;
const PROGRES_CONFIG = {
  tilawah: {
    table: 'progres_tilawah',
    columns: {
      id: 'id',
      santriId: 'santri_id',
      tanggal: 'tanggal',
      tahunAjaran: 'tahun_ajaran',
      semester: 'semester',
      hal: 'hal',
      surah: 'surah',
      ayat: 'ayat',
      nilai: 'nilai',
      kesalahan: 'kesalahan',
      keterangan: 'keterangan',
      parafPengajar: 'paraf_pengajar',
      catatan: 'catatan',
      dibuatOleh: 'dibuat_oleh',
    },
  },
  'hafalan-quran': {
    table: 'progres_hafalan_quran',
    columns: {
      id: 'id',
      santriId: 'santri_id',
      tanggal: 'tanggal',
      tahunAjaran: 'tahun_ajaran',
      semester: 'semester',
      hal: 'hal',
      surah: 'surah',
      ayat: 'ayat',
      nilai: 'nilai',
      kesalahan: 'kesalahan',
      keterangan: 'keterangan',
      parafPengajar: 'paraf_pengajar',
      catatan: 'catatan',
      dibuatOleh: 'dibuat_oleh',
    },
  },
  'hafalan-doa': {
    table: 'progres_hafalan_doa',
    columns: {
      id: 'id',
      santriId: 'santri_id',
      tanggal: 'tanggal',
      tahunAjaran: 'tahun_ajaran',
      semester: 'semester',
      namaDoa: 'nama_doa',
      penilaianDoa: 'penilaian_doa',
      parafPengajar: 'paraf_pengajar',
      catatan: 'catatan',
      dibuatOleh: 'dibuat_oleh',
    },
  },
  'hafalan-hadist': {
    table: 'progres_hafalan_hadist',
    columns: {
      id: 'id',
      santriId: 'santri_id',
      tanggal: 'tanggal',
      tahunAjaran: 'tahun_ajaran',
      semester: 'semester',
      namaHadist: 'nama_hadist',
      penilaianHadist: 'penilaian_hadist',
      catatan: 'catatan',
      dibuatOleh: 'dibuat_oleh',
    },
  },
};

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_tahfidz_rsq',
  waitForConnections: true,
  connectionLimit: 10,
});

app.use(cors({
  origin: (origin, callback) => {
    const localDevelopmentOrigin = process.env.NODE_ENV !== 'production' &&
      /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(origin || '');
    callback(null, !origin || FRONTEND_ORIGINS.includes(origin) || localDevelopmentOrigin);
  },
}));
app.use(express.json({ limit: '100kb' }));

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: 'Username dan password wajib diisi.',
      });
    }

    const [rows] = await db.execute(
      `SELECT id, username, password, role, nama, email
       FROM users
       WHERE username = ?
       LIMIT 1`,
      [username.trim()],
    );

    const pengguna = rows[0];

    if (!pengguna) {
      return res.status(401).json({
        error: 'Username atau password salah.',
      });
    }

    const isBcryptHash = /^\$2[aby]\$\d{2}\$/.test(pengguna.password);

    const passwordValid = isBcryptHash
      ? await bcrypt.compare(password, pengguna.password)
      : password === pengguna.password;

    if (!passwordValid) {
      return res.status(401).json({
        error: 'Username atau password salah.',
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET belum diatur di .env');
    }

    if (!isBcryptHash) {
      const passwordHash = await bcrypt.hash(password, 10);

      await db.execute(
        'UPDATE users SET password = ? WHERE id = ?',
        [passwordHash, pengguna.id],
      );
    }

    const token = jwt.sign(
      {
        id: pengguna.id,
        username: pengguna.username,
        role: pengguna.role,
        nama: pengguna.nama,
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' },
    );

    return res.json({
      message: 'Login berhasil.',
      token,
      pengguna: {
        id: pengguna.id,
        username: pengguna.username,
        nama: pengguna.nama,
        email: pengguna.email,
        role: pengguna.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      error: 'Terjadi kesalahan saat login.',
    });
  }
});


function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function santriValues(santri, kelasWaktu) {
  return [
    santri.nama,
    santri.tempatLahir,
    santri.tanggalLahir,
    santri.sekolah,
    kelasWaktu,
    santri.status,
    santri.namaAyah,
    santri.namaIbu,
    santri.kontak,
    santri.alamat,
    santri.cabangId,
    santri.kelasId,
  ];
}

async function getKelasForSantri(executor, kelasId, cabangId) {
  const [rows] = await executor.execute(
    'SELECT id, waktu FROM kelas WHERE id = ? AND cabang_id = ?',
    [kelasId, cabangId],
  );
  if (!rows[0]) {
    throw httpError(400, 'Kelas harus tersedia pada cabang yang dipilih.');
  }
  return rows[0];
}

async function getSantriById(id) {
  const [rows] = await db.execute(
    `SELECT ${SANTRI_COLUMNS}
     FROM santri s
     LEFT JOIN kelas k ON k.id = s.kelas_id
     LEFT JOIN cabang c ON c.id = s.cabang_id
     WHERE s.id = ?`,
    [id],
  );
  return rows[0];
}

async function getPengajarById(id) {
  const [rows] = await db.execute(
    `SELECT ${PENGAJAR_COLUMNS}
     FROM pengajar p
     LEFT JOIN cabang c ON c.id = p.cabang_id
     WHERE p.id = ?`,
    [id],
  );
  return rows[0];
}

async function assignKelasToPengajar(connection, kelasIds, cabangId, pengajarId) {
  if (kelasIds.length === 0) return;

  const placeholders = kelasIds.map(() => '?').join(', ');
  const [rows] = await connection.execute(
    `SELECT id, cabang_id AS cabangId, pengajar_id AS pengajarId, jadwal
     FROM kelas
     WHERE id IN (${placeholders})
     FOR UPDATE`,
    kelasIds,
  );
  validateKelasAssignment(rows, kelasIds, cabangId, pengajarId);

  await connection.execute(
    `UPDATE kelas
     SET pengajar_id = ?
     WHERE id IN (${placeholders})`,
    [pengajarId, ...kelasIds],
  );
}

async function getKelasById(id) {
  const [rows] = await db.execute(
    `SELECT ${KELAS_COLUMNS}
     FROM kelas k
     LEFT JOIN pengajar p ON p.id = k.pengajar_id
     LEFT JOIN cabang c ON c.id = k.cabang_id
     WHERE k.id = ?`,
    [id],
  );
  return rows[0];
}

async function getCabangById(id) {
  const [rows] = await db.execute(
    `SELECT c.id, c.nama, c.alamat, COUNT(s.id) AS jumlahSantri
     FROM cabang c
     LEFT JOIN santri s ON s.cabang_id = c.id
     WHERE c.id = ?
     GROUP BY c.id`,
    [id],
  );
  return rows[0];
}

async function getNilai(filter = {}) {
  const conditions = filter.tahunAjaran
    ? 'WHERE n.tahun_ajaran = ? AND n.semester = ?'
    : '';
  const values = filter.tahunAjaran ? [filter.tahunAjaran, filter.semester] : [];
  const [rows] = await db.execute(
    `SELECT
       n.santri_id AS nis,
       s.nama,
       COALESCE(k.waktu, s.kelas) AS kelas,
       s.kelas_id AS kelasId,
       k.nama AS kelasNama,
       k.waktu AS kelasWaktu,
       s.cabang_id AS cabangId,
       c.nama AS cabangNama,
       n.tahun_ajaran AS tahunAjaran,
       n.semester,
       n.bacaan,
       n.doa,
       n.tahfidz,
       n.hadits,
       n.adab
     FROM nilai_santri n
     JOIN santri s ON s.id = n.santri_id
     LEFT JOIN kelas k ON k.id = s.kelas_id
     LEFT JOIN cabang c ON c.id = s.cabang_id
     ${conditions}
     ORDER BY n.tahun_ajaran DESC, n.semester, s.id`,
    values,
  );
  return rows;
}

app.get('/api/cabang', async (req, res) => {
  const [rows] = await db.query(
    `SELECT c.id, c.nama, c.alamat, COUNT(s.id) AS jumlahSantri
     FROM cabang c
     LEFT JOIN santri s ON s.cabang_id = c.id
     GROUP BY c.id
     ORDER BY c.nama`,
  );
  res.json(rows);
});

app.post('/api/cabang', async (req, res) => {
  const cabang = validateCabang(req.body);
  const [result] = await db.execute(
    'INSERT INTO cabang (nama, alamat) VALUES (?, ?)',
    [cabang.nama, cabang.alamat],
  );
  res.status(201).json(await getCabangById(result.insertId));
});

app.put('/api/cabang/:id', async (req, res) => {
  const cabang = validateCabang(req.body);
  const [result] = await db.execute(
    'UPDATE cabang SET nama = ?, alamat = ? WHERE id = ?',
    [cabang.nama, cabang.alamat, req.params.id],
  );
  if (result.affectedRows === 0 && !(await getCabangById(req.params.id))) {
    throw httpError(404, 'Data cabang tidak ditemukan.');
  }
  res.json(await getCabangById(req.params.id));
});

app.delete('/api/cabang/:id', async (req, res) => {
  const [result] = await db.execute('DELETE FROM cabang WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) throw httpError(404, 'Data cabang tidak ditemukan.');
  res.status(204).end();
});

app.get('/api/santri', async (req, res) => {
  const [rows] = await db.query(
    `SELECT ${SANTRI_COLUMNS}
     FROM santri s
     LEFT JOIN kelas k ON k.id = s.kelas_id
     LEFT JOIN cabang c ON c.id = s.cabang_id
     ORDER BY s.id`,
  );
  res.json(rows);
});

app.post('/api/santri', async (req, res) => {
  const santri = validateSantri(req.body);
  const connection = await db.getConnection();
  let lockAcquired = false;
  let connectionDestroyed = false;

  try {
    const [lockRows] = await connection.execute(
      'SELECT GET_LOCK(?, 5) AS acquired',
      [SANTRI_ID_LOCK],
    );
    if (Number(lockRows[0].acquired) !== 1) {
      throw httpError(503, 'Nomor NIS sedang digunakan. Coba lagi.');
    }
    lockAcquired = true;

    const [numberRows] = await connection.query(
      `SELECT MAX(CAST(SUBSTRING(id, 4) AS UNSIGNED)) AS lastNumber
       FROM santri
       WHERE id REGEXP '^RSQ[0-9]+$'`,
    );
    const id = nextSantriId(numberRows[0].lastNumber);
    const kelas = await getKelasForSantri(
      connection,
      santri.kelasId,
      santri.cabangId,
    );

    await connection.execute(
      `INSERT INTO santri
        (id, nama, tempat_lahir, tanggal_lahir, sekolah, kelas, status,
         nama_ayah, nama_ibu, kontak, alamat, cabang_id, kelas_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, ...santriValues(santri, kelas.waktu)],
    );

    res.status(201).json(await getSantriById(id));
  } finally {
    if (lockAcquired) {
      try {
        await connection.execute('SELECT RELEASE_LOCK(?)', [SANTRI_ID_LOCK]);
      } catch (error) {
        console.error('Failed to release the santri ID lock:', error);
        connection.destroy();
        connectionDestroyed = true;
      }
    }
    if (!connectionDestroyed) connection.release();
  }
});

app.put('/api/santri/:id', async (req, res) => {
  const santri = validateSantri(req.body);
  const kelas = await getKelasForSantri(db, santri.kelasId, santri.cabangId);
  const values = santriValues(santri, kelas.waktu);
  const [result] = await db.execute(
    `UPDATE santri
     SET nama = ?, tempat_lahir = ?, tanggal_lahir = ?, sekolah = ?, kelas = ?,
         status = ?, nama_ayah = ?, nama_ibu = ?, kontak = ?, alamat = ?, cabang_id = ?,
         kelas_id = ?
     WHERE id = ?`,
    [...values, req.params.id],
  );

  if (result.affectedRows === 0) {
    const existing = await getSantriById(req.params.id);
    if (!existing) throw httpError(404, 'Data santri tidak ditemukan.');
  }

  res.json(await getSantriById(req.params.id));
});

app.delete('/api/santri/:id', async (req, res) => {
  const [result] = await db.execute('DELETE FROM santri WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) throw httpError(404, 'Data santri tidak ditemukan.');
  res.status(204).end();
});

app.get('/api/pengajar', async (req, res) => {
  const [rows] = await db.query(
    `SELECT ${PENGAJAR_COLUMNS}
     FROM pengajar p
     LEFT JOIN cabang c ON c.id = p.cabang_id
     ORDER BY p.id`,
  );
  res.json(rows);
});

app.post('/api/pengajar', async (req, res) => {
  const pengajar = validatePengajar(req.body);
  const connection = await db.getConnection();
  let transactionStarted = false;
  let id;

  try {
    await connection.beginTransaction();
    transactionStarted = true;
    const [result] = await connection.execute(
      `INSERT INTO pengajar (nama, no_hp, cabang_id)
       VALUES (?, ?, ?)`,
      [pengajar.nama, pengajar.noHp, pengajar.cabangId],
    );
    id = result.insertId;
    await assignKelasToPengajar(
      connection,
      pengajar.kelasIds,
      pengajar.cabangId,
      id,
    );
    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Failed to roll back pengajar creation:', rollbackError);
      }
    }
    throw error;
  } finally {
    connection.release();
  }

  res.status(201).json(await getPengajarById(id));
});

app.put('/api/pengajar/:id', async (req, res) => {
  const id = validatePengajarId(req.params.id);
  const pengajar = validatePengajar(req.body);
  const connection = await db.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;
    const [rows] = await connection.execute(
      'SELECT id FROM pengajar WHERE id = ? FOR UPDATE',
      [id],
    );
    if (!rows[0]) throw httpError(404, 'Data pengajar tidak ditemukan.');

    await connection.execute(
      `UPDATE pengajar
       SET nama = ?, no_hp = ?, cabang_id = ?
       WHERE id = ?`,
      [pengajar.nama, pengajar.noHp, pengajar.cabangId, id],
    );
    await assignKelasToPengajar(
      connection,
      pengajar.kelasIds,
      pengajar.cabangId,
      id,
    );
    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Failed to roll back pengajar update:', rollbackError);
      }
    }
    throw error;
  } finally {
    connection.release();
  }

  res.json(await getPengajarById(id));
});

app.delete('/api/pengajar/:id', async (req, res) => {
  const id = validatePengajarId(req.params.id);
  const [result] = await db.execute('DELETE FROM pengajar WHERE id = ?', [id]);
  if (result.affectedRows === 0) throw httpError(404, 'Data pengajar tidak ditemukan.');
  res.status(204).end();
});

app.get('/api/kelas', async (req, res) => {
  const [rows] = await db.query(
    `SELECT ${KELAS_COLUMNS}
     FROM kelas k
     LEFT JOIN pengajar p ON p.id = k.pengajar_id
     LEFT JOIN cabang c ON c.id = k.cabang_id
     ORDER BY k.id`,
  );
  res.json(rows);
});

app.post('/api/kelas', async (req, res) => {
  const kelas = validateKelas(req.body);
  const [result] = await db.execute(
    `INSERT INTO kelas (nama, waktu, pengajar_id, cabang_id, jadwal, ruangan)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [kelas.nama, kelas.waktu, kelas.pengajarId, kelas.cabangId, kelas.jadwal, kelas.ruangan],
  );
  res.status(201).json(await getKelasById(result.insertId));
});

app.put('/api/kelas/:id', async (req, res) => {
  const id = validateKelasId(req.params.id);
  const kelas = validateKelas(req.body);
  const kelasSaatIni = await getKelasById(id);
  if (!kelasSaatIni) throw httpError(404, 'Data kelas tidak ditemukan.');
  if (String(kelasSaatIni.cabangId) !== String(kelas.cabangId)) {
    const [santriRows] = await db.execute(
      'SELECT COUNT(*) AS jumlah FROM santri WHERE kelas_id = ?',
      [id],
    );
    if (Number(santriRows[0].jumlah) > 0) {
      throw httpError(409, 'Pindahkan santri ke kelas lain sebelum mengubah cabang kelas ini.');
    }
  }
  const [result] = await db.execute(
    `UPDATE kelas
     SET nama = ?, waktu = ?, pengajar_id = ?, cabang_id = ?, jadwal = ?, ruangan = ?
     WHERE id = ?`,
    [kelas.nama, kelas.waktu, kelas.pengajarId, kelas.cabangId, kelas.jadwal, kelas.ruangan, id],
  );

  if (result.affectedRows === 0 && !(await getKelasById(id))) {
    throw httpError(404, 'Data kelas tidak ditemukan.');
  }
  res.json(await getKelasById(id));
});

app.delete('/api/kelas/:id', async (req, res) => {
  const id = validateKelasId(req.params.id);
  const [santriRows] = await db.execute(
    'SELECT COUNT(*) AS jumlah FROM santri WHERE kelas_id = ?',
    [id],
  );
  if (Number(santriRows[0].jumlah) > 0) {
    throw httpError(409, 'Pindahkan santri ke kelas lain sebelum menghapus kelas ini.');
  }
  const [result] = await db.execute('DELETE FROM kelas WHERE id = ?', [id]);
  if (result.affectedRows === 0) throw httpError(404, 'Data kelas tidak ditemukan.');
  res.status(204).end();
});

app.get('/api/nilai', async (req, res) => {
  res.json(await getNilai());
});

app.post('/api/nilai/periode', async (req, res) => {
  const periode = validateNilaiPeriode(req.body);
  const [result] = await db.execute(
    `INSERT IGNORE INTO nilai_santri (santri_id, tahun_ajaran, semester)
     SELECT id, ?, ? FROM santri`,
    [periode.tahunAjaran, periode.semester],
  );
  const rows = await getNilai(periode);
  if (!rows.length) {
    throw httpError(409, 'Belum ada data santri untuk membuat periode penilaian.');
  }
  res.status(result.affectedRows ? 201 : 200).json(rows);
});

app.put('/api/nilai/periode', async (req, res) => {
  const payload = validateNilaiBatch(req.body);
  const connection = await db.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    const placeholders = payload.nilai.map(() => '?').join(', ');
    await connection.execute(
      `INSERT IGNORE INTO nilai_santri (santri_id, tahun_ajaran, semester)
       SELECT id, ?, ? FROM santri WHERE id IN (${placeholders})`,
      [payload.tahunAjaran, payload.semester, ...payload.nilai.map((item) => item.nis)],
    );
    const [existing] = await connection.execute(
      `SELECT santri_id
       FROM nilai_santri
       WHERE tahun_ajaran = ? AND semester = ?
         AND santri_id IN (${placeholders})
       FOR UPDATE`,
      [payload.tahunAjaran, payload.semester, ...payload.nilai.map((item) => item.nis)],
    );
    if (existing.length !== payload.nilai.length) {
      throw httpError(404, 'Sebagian santri tidak ditemukan pada daftar santri.');
    }

    for (const item of payload.nilai) {
      await connection.execute(
        `UPDATE nilai_santri
         SET bacaan = ?, doa = ?, tahfidz = ?, hadits = ?, adab = ?
         WHERE santri_id = ? AND tahun_ajaran = ? AND semester = ?`,
        [
          item.bacaan,
          item.doa,
          item.tahfidz,
          item.hadits,
          item.adab,
          item.nis,
          payload.tahunAjaran,
          payload.semester,
        ],
      );
    }

    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Failed to roll back nilai updates:', rollbackError);
      }
    }
    throw error;
  } finally {
    connection.release();
  }

  res.json(await getNilai(payload));
});

app.get('/api/progres-belajar', async (req, res) => {
  const [rows] = await db.query(
    `SELECT *
     FROM (
       SELECT id, santri_id AS santriId, 'tilawah' AS jenis,
              DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
              tahun_ajaran AS tahunAjaran, semester, hal, surah, ayat, nilai,
              kesalahan, keterangan, paraf_pengajar AS parafPengajar,
              NULL AS namaDoa, NULL AS penilaianDoa,
              NULL AS namaHadist, NULL AS penilaianHadist,
              catatan, dibuat_oleh AS dibuatOleh
       FROM progres_tilawah
       UNION ALL
       SELECT id, santri_id AS santriId, 'hafalan-quran' AS jenis,
              DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
              tahun_ajaran AS tahunAjaran, semester, hal, surah, ayat, nilai,
              kesalahan, keterangan, paraf_pengajar AS parafPengajar,
              NULL AS namaDoa, NULL AS penilaianDoa,
              NULL AS namaHadist, NULL AS penilaianHadist,
              catatan, dibuat_oleh AS dibuatOleh
       FROM progres_hafalan_quran
       UNION ALL
       SELECT id, santri_id AS santriId, 'hafalan-doa' AS jenis,
              DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
              tahun_ajaran AS tahunAjaran, semester,
              NULL AS hal, NULL AS surah, NULL AS ayat, NULL AS nilai,
              NULL AS kesalahan, NULL AS keterangan,
              paraf_pengajar AS parafPengajar, nama_doa AS namaDoa,
              penilaian_doa AS penilaianDoa,
              NULL AS namaHadist, NULL AS penilaianHadist,
              catatan, dibuat_oleh AS dibuatOleh
       FROM progres_hafalan_doa
       UNION ALL
       SELECT id, santri_id AS santriId, 'hafalan-hadist' AS jenis,
              DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
              tahun_ajaran AS tahunAjaran, semester,
              NULL AS hal, NULL AS surah, NULL AS ayat, NULL AS nilai,
              NULL AS kesalahan, NULL AS keterangan, NULL AS parafPengajar,
              NULL AS namaDoa, NULL AS penilaianDoa, nama_hadist AS namaHadist,
              penilaian_hadist AS penilaianHadist,
              catatan, dibuat_oleh AS dibuatOleh
       FROM progres_hafalan_hadist
     ) AS progres
     ORDER BY tanggal DESC, id DESC`,
  );
  res.json(rows);
});

app.post('/api/progres-belajar', async (req, res) => {
  const progres = validateProgresBelajar(req.body);
  const config = PROGRES_CONFIG[progres.jenis];
  const [santriRows] = await db.execute(
    'SELECT id FROM santri WHERE id = ?',
    [progres.santriId],
  );
  if (!santriRows[0]) throw httpError(404, 'Santri tidak ditemukan pada daftar santri.');

  const fields = Object.entries(config.columns);
  const columns = fields.map(([, column]) => column).join(', ');
  const placeholders = fields.map(() => '?').join(', ');
  const values = fields.map(([field]) => progres[field]);
  await db.execute(
    `INSERT INTO ${config.table} (${columns}) VALUES (${placeholders})`,
    values,
  );
  res.status(201).json(progres);
});

app.put('/api/progres-belajar/:jenis/:id', async (req, res) => {
  const config = PROGRES_CONFIG[req.params.jenis];
  if (!config) throw httpError(400, 'Jenis progres belajar tidak valid.');
  const progres = validateProgresBelajar({
    ...req.body,
    id: req.params.id,
    jenis: req.params.jenis,
  });
  const [santriRows] = await db.execute(
    'SELECT id FROM santri WHERE id = ?',
    [progres.santriId],
  );
  if (!santriRows[0]) throw httpError(404, 'Santri tidak ditemukan pada daftar santri.');
  const [existingRows] = await db.execute(
    `SELECT id FROM ${config.table} WHERE id = ?`,
    [progres.id],
  );
  if (!existingRows[0]) throw httpError(404, 'Data progres belajar tidak ditemukan.');

  const fields = Object.entries(config.columns).filter(([field]) => field !== 'id');
  const assignments = fields.map(([, column]) => `${column} = ?`).join(', ');
  const values = [...fields.map(([field]) => progres[field]), progres.id];
  await db.execute(
    `UPDATE ${config.table} SET ${assignments} WHERE id = ?`,
    values,
  );
  res.json(progres);
});

app.delete('/api/progres-belajar/:jenis/:id', async (req, res) => {
  const config = PROGRES_CONFIG[req.params.jenis];
  if (!config) throw httpError(400, 'Jenis progres belajar tidak valid.');
  if (!/^[\w-]{1,64}$/.test(req.params.id)) {
    throw httpError(400, 'ID progres tidak valid.');
  }
  const [result] = await db.execute(
    `DELETE FROM ${config.table} WHERE id = ?`,
    [req.params.id],
  );
  if (result.affectedRows === 0) {
    throw httpError(404, 'Data progres belajar tidak ditemukan.');
  }
  res.status(204).end();
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === 'ER_DUP_ENTRY') {
    if (req.path.startsWith('/api/progres-belajar')) {
      return res.status(409).json({ error: 'ID progres belajar sudah digunakan.' });
    }
    return res.status(409).json({ error: 'NIS santri sudah digunakan.' });
  }
  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    if (error.sqlMessage?.includes('fk_santri_kelas_cabang')) {
      return res.status(409).json({
        error: 'Pindahkan santri ke kelas lain sebelum menghapus atau memindahkan kelas ini.',
      });
    }
    return res.status(409).json({
      error: 'Cabang tidak dapat dihapus karena masih digunakan oleh santri, pengajar, atau kelas.',
    });
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    if (error.sqlMessage?.includes('fk_santri_kelas_cabang')) {
      return res.status(400).json({
        error: 'Kelas harus tersedia pada cabang yang dipilih.',
      });
    }
    return res.status(400).json({
      error: 'Cabang atau pengajar yang dipilih tidak ditemukan.',
    });
  }
  if (error.status) {
    return res.status(error.status).json({ error: error.message });
  }

  console.error('API request failed:', error);
  return res.status(500).json({ error: 'Terjadi kesalahan saat memproses permintaan.' });
});

db.getConnection()
  .then((connection) => {
    console.log('Connected to the database');
    connection.release();
  })
  .catch((error) => {
    console.error('Error connecting to the database:', error);
  });

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
