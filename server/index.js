require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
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
const { validateAbsensi, validateAbsensiPeriode } = require('./absensi-validation');
const {
  ASPEK_RAPORT,
  catatanSesuaiGrade,
  validateRaportCatatan,
} = require('./raport-validation');
const {
  isPeriodeArsip,
  urutanPeriode,
  validatePembayaranSpp,
  validatePeriodeAkademik,
} = require('./periode-akademik-validation');

const app = express();

// KONFIGURASI UPLOAD BUKTI TRANSFER SPP
const folderUploadSPP = path.join(__dirname, 'uploads');

if (!fs.existsSync(folderUploadSPP)) {
  fs.mkdirSync(folderUploadSPP, { recursive: true });
}

const storageBuktiSPP = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, folderUploadSPP);
  },

  filename: (req, file, cb) => {
    const namaFile = `bukti-spp-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`;
    cb(null, namaFile);
  },
});

const uploadBuktiSPP = multer({
  storage: storageBuktiSPP,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const tipeDiizinkan = ['image/jpeg', 'image/png', 'image/webp'];

    if (tipeDiizinkan.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Bukti transfer harus berupa gambar JPG, PNG, atau WEBP.'));
    }
  },
});

const PORT = Number(process.env.PORT) || 5000;

const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const SANTRI_ID_LOCK = 'db_tahfidz_rsq_santri_id';
const USER_ID_LOCK = 'db_tahfidz_rsq_user_id';
const NOMINAL_SPP_PER_BULAN = 50000;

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
  COALESCE(wu.nama, s.nama_ayah) AS namaAyah,
  s.nama_ibu AS namaIbu,
  s.kontak,
  s.alamat,
  s.cabang_id AS cabangId,
  c.nama AS cabangNama,
  w.id AS walisantriId
`;

const PENGAJAR_COLUMNS = `
  p.id,
  p.user_id AS userId,
  p.kode_pengajar AS kodePengajar,
  u.nama,
  p.jabatan,
  u.kontak AS noHp,
  p.bidang,
  p.cabang_id AS cabangId,
  c.nama AS cabangNama
`;

const KELAS_COLUMNS = `
  k.id,
  k.nama,
  k.waktu,
  k.pengajar_id AS pengajarId,
  pu.nama AS pengajar,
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
    const localDevelopmentOrigin =
      process.env.NODE_ENV !== 'production' &&
      /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(origin || '');

    callback(
      null,
      !origin ||
      FRONTEND_ORIGINS.includes(origin) ||
      localDevelopmentOrigin,
    );
  },
}));

app.use(express.json({ limit: '100kb' }));

// AKSES FILE BUKTI TRANSFER SPP
app.use('/uploads', express.static(folderUploadSPP));

// ======================================================
// LOGIN
// ======================================================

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
      `SELECT
         u.id,
         u.username,
         u.password,
         LOWER(TRIM(u.role)) AS role,
         u.nama,
         u.email,
         s.id AS santriId,
         p.id AS pengajarId,
         p.cabang_id AS cabangId,
         c.nama AS cabangNama
       FROM users u
       LEFT JOIN walisantri w ON w.user_id = u.id
       LEFT JOIN santri s ON s.walisantri_id = w.id
       LEFT JOIN pengajar p ON p.user_id = u.id
       LEFT JOIN cabang c ON c.id = p.cabang_id
       WHERE LOWER(TRIM(u.username)) = LOWER(TRIM(?))
       LIMIT 1`,
      [username.trim()],
    );

    const pengguna = rows[0];

    if (!pengguna) {
      return res.status(401).json({
        error: 'Username atau password salah.',
      });
    }

    const isBcryptHash = /^\$2[aby]\$\d{2}\$/.test(
      pengguna.password,
    );

    const passwordValid = isBcryptHash
      ? await bcrypt.compare(password, pengguna.password)
      : password === pengguna.password;

    if (!passwordValid) {
      return res.status(401).json({
        error: 'Username atau password salah.',
      });
    }

    if (!['admin', 'pengajar', 'walisantri'].includes(pengguna.role)) {
      return res.status(403).json({
        error: 'Role pengguna tidak valid.',
      });
    }

    if (
      pengguna.role === 'pengajar' &&
      !pengguna.pengajarId
    ) {
      return res.status(403).json({
        error: 'Akun pengajar belum terhubung dengan data pengajar.',
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET belum diatur di .env');
    }

    // Mengubah password biasa menjadi hash setelah login berhasil.
    if (!isBcryptHash) {
      const passwordHash = await bcrypt.hash(password, 10);

      await db.execute(
        'UPDATE users SET password = ? WHERE id = ?',
        [passwordHash, pengguna.id],
      );
    }

    const dataPengguna = {
      id: pengguna.id,
      username: pengguna.username,
      nama: pengguna.nama,
      email: pengguna.email,
      role: pengguna.role,
      santriId: pengguna.santriId || null,
      pengajarId: pengguna.pengajarId || null,
      cabangId: pengguna.cabangId || null,
      cabangNama: pengguna.cabangNama || null,
    };

    const token = jwt.sign(
      dataPengguna,
      process.env.JWT_SECRET,
      { expiresIn: '1d' },
    );

    return res.json({
      message: 'Login berhasil.',
      token,
      pengguna: dataPengguna,
    });
  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      error: 'Terjadi kesalahan saat login.',
    });
  }
});

// ======================================================
// REGISTRASI AKUN WALI SANTRI
// ======================================================

app.post('/api/register/walisantri', async (req, res) => {
  const { nama, username, email, kontak, password } = req.body || {};
  const namaBersih = typeof nama === 'string' ? nama.trim() : '';
  const usernameBersih = typeof username === 'string' ? username.trim() : '';
  const emailBersih = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const kontakBersih = typeof kontak === 'string' ? kontak.trim() : '';

  if (!namaBersih || !usernameBersih || !emailBersih || !kontakBersih || !password) {
    return res.status(400).json({
      error: 'Nama, username, email, kontak, dan kata sandi wajib diisi.',
    });
  }

  if (namaBersih.length > 100 || usernameBersih.length > 50 || emailBersih.length > 100) {
    return res.status(400).json({ error: 'Panjang data registrasi melebihi batas.' });
  }

  if (!/^[a-zA-Z0-9._-]{3,50}$/.test(usernameBersih)) {
    return res.status(400).json({
      error: 'Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.',
    });
  }

  if (!/^\S+@\S+\.\S+$/.test(emailBersih)) {
    return res.status(400).json({ error: 'Format email tidak valid.' });
  }

  if (!/^[0-9+()\s-]{8,20}$/.test(kontakBersih)) {
    return res.status(400).json({ error: 'Nomor kontak tidak valid.' });
  }

  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Kata sandi minimal terdiri dari 8 karakter.' });
  }

  const connection = await db.getConnection();
  let lockAcquired = false;

  try {
    const [existingUsers] = await connection.execute(
      `SELECT id
       FROM users
       WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)
       LIMIT 1`,
      [usernameBersih, emailBersih],
    );

    if (existingUsers.length) {
      return res.status(409).json({ error: 'Username atau email sudah terdaftar.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await connection.beginTransaction();

    const [lockRows] = await connection.execute(
      'SELECT GET_LOCK(?, 5) AS acquired',
      [USER_ID_LOCK],
    );

    if (Number(lockRows[0].acquired) !== 1) {
      throw httpError(503, 'Nomor akun sedang digunakan. Silakan coba lagi.');
    }

    lockAcquired = true;
    const userId = await nextUserId(connection, 'walisantri');

    await connection.execute(
      `INSERT INTO users
        (id, username, password, role, nama, email, kontak)
       VALUES (?, ?, ?, 'walisantri', ?, ?, ?)`,
      [userId, usernameBersih, passwordHash, namaBersih, emailBersih, kontakBersih],
    );

    const waliId = await nextWaliProfileId(connection);

    await connection.execute(
      `INSERT INTO walisantri (id, user_id, hubungan)
       VALUES (?, ?, 'Orang Tua')`,
      [waliId, userId],
    );

    await connection.commit();

    return res.status(201).json({
      message: 'Registrasi berhasil. Akun akan dapat digunakan setelah dihubungkan Admin dengan data santri.',
    });
  } catch (error) {
    await connection.rollback();

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Username atau email sudah terdaftar.' });
    }

    console.error('Registrasi wali santri gagal:', error);
    return res.status(500).json({ error: 'Terjadi kesalahan saat menyimpan registrasi.' });
  } finally {
    if (lockAcquired) {
      await connection.execute('SELECT RELEASE_LOCK(?)', [USER_ID_LOCK]);
    }
    connection.release();
  }
});

app.get('/api/users', async (req, res) => {
  const [users] = await db.query(
    `SELECT
       u.id,
       u.username,
       LOWER(TRIM(u.role)) AS role,
       u.nama,
       u.email,
       u.kontak,
       DATE_FORMAT(u.created_at, '%Y-%m-%d') AS createdAt,
       a.jabatan AS adminJabatan,
       p.id AS pengajarId,
       p.kode_pengajar AS kodePengajar,
       p.jabatan AS pengajarJabatan,
       p.bidang AS pengajarBidang,
       c.nama AS cabangNama,
       w.id AS walisantriId,
       w.hubungan AS walisantriHubungan
     FROM users u
     LEFT JOIN admin a ON a.user_id = u.id
     LEFT JOIN pengajar p ON p.user_id = u.id
     LEFT JOIN cabang c ON c.id = p.cabang_id
     LEFT JOIN walisantri w ON w.user_id = u.id
     ORDER BY FIELD(LOWER(TRIM(u.role)), 'admin', 'pengajar', 'walisantri'), u.id`,
  );

  const [kelasRows] = await db.query(
    `SELECT id, nama, waktu, jadwal, ruangan, pengajar_id AS pengajarId
     FROM kelas
     WHERE pengajar_id IS NOT NULL
     ORDER BY id`,
  );

  const [santriRows] = await db.query(
    `SELECT id, nama, kelas, status, walisantri_id AS walisantriId
     FROM santri
     WHERE walisantri_id IS NOT NULL
     ORDER BY id`,
  );

  const kelasByPengajar = new Map();
  for (const k of kelasRows) {
    const list = kelasByPengajar.get(k.pengajarId) || [];
    list.push({ id: k.id, nama: k.nama, waktu: k.waktu, jadwal: k.jadwal, ruangan: k.ruangan });
    kelasByPengajar.set(k.pengajarId, list);
  }

  const santriByWali = new Map();
  for (const s of santriRows) {
    const list = santriByWali.get(s.walisantriId) || [];
    list.push({ id: s.id, nama: s.nama, kelas: s.kelas, status: s.status });
    santriByWali.set(s.walisantriId, list);
  }

  res.json(
    users.map((u) => ({
      id: u.id,
      username: u.username,
      role: u.role,
      nama: u.nama,
      email: u.email,
      kontak: u.kontak,
      walisantriId: u.walisantriId || null,
      createdAt: u.createdAt,
      detail:
        u.role === 'admin'
          ? { jabatan: u.adminJabatan || 'Administrator' }
          : u.role === 'pengajar'
            ? {
                kodePengajar: u.kodePengajar,
                cabangNama: u.cabangNama,
                jamMengajar: u.pengajarJabatan,
                bidang: u.pengajarBidang,
                kelasDiampu: u.pengajarId ? kelasByPengajar.get(u.pengajarId) || [] : [],
              }
            : {
                hubungan: u.walisantriHubungan || 'Orang Tua',
                santriTerkait: u.walisantriId ? santriByWali.get(u.walisantriId) || [] : [],
              },
    })),
  );
});

app.get('/api/users/:id', async (req, res) => {
  const [users] = await db.execute(
    `SELECT
       u.id,
       u.username,
       LOWER(TRIM(u.role)) AS role,
       u.nama,
       u.email,
       u.kontak,
       DATE_FORMAT(u.created_at, '%Y-%m-%d') AS createdAt,
       a.jabatan AS adminJabatan,
       p.id AS pengajarId,
       p.kode_pengajar AS kodePengajar,
       p.jabatan AS pengajarJabatan,
       p.bidang AS pengajarBidang,
       c.nama AS cabangNama,
       w.id AS walisantriId,
       w.hubungan AS walisantriHubungan
     FROM users u
     LEFT JOIN admin a ON a.user_id = u.id
     LEFT JOIN pengajar p ON p.user_id = u.id
     LEFT JOIN cabang c ON c.id = p.cabang_id
     LEFT JOIN walisantri w ON w.user_id = u.id
     WHERE u.id = ?
     LIMIT 1`,
    [req.params.id],
  );

  const u = users[0];
  if (!u) {
    return res.status(404).json({ error: 'Akun pengguna tidak ditemukan.' });
  }

  let detail;
  if (u.role === 'admin') {
    detail = { jabatan: u.adminJabatan || 'Administrator' };
  } else if (u.role === 'pengajar') {
    const [kelasRows] = u.pengajarId
      ? await db.execute(
          `SELECT id, nama, waktu, jadwal, ruangan
           FROM kelas
           WHERE pengajar_id = ?
           ORDER BY id`,
          [u.pengajarId],
        )
      : [[]];
    detail = {
      kodePengajar: u.kodePengajar,
      cabangNama: u.cabangNama,
      jamMengajar: u.pengajarJabatan,
      bidang: u.pengajarBidang,
      kelasDiampu: kelasRows,
    };
  } else {
    const [santriRows] = u.walisantriId
      ? await db.execute(
          `SELECT id, nama, kelas, status
           FROM santri
           WHERE walisantri_id = ?
           ORDER BY id`,
          [u.walisantriId],
        )
      : [[]];
    detail = {
      hubungan: u.walisantriHubungan || 'Orang Tua',
      santriTerkait: santriRows,
    };
  }

  return res.json({
    id: u.id,
    username: u.username,
    role: u.role,
    nama: u.nama,
    email: u.email,
    kontak: u.kontak,
    walisantriId: u.walisantriId || null,
    createdAt: u.createdAt,
    detail,
  });
});

app.post('/api/users/:id/reset-password', async (req, res) => {
  const [rows] = await db.execute(
    'SELECT id, LOWER(TRIM(role)) AS role FROM users WHERE id = ? LIMIT 1',
    [req.params.id],
  );

  const user = rows[0];
  if (!user) {
    return res.status(404).json({ error: 'Akun pengguna tidak ditemukan.' });
  }

  const defaultPassword =
    user.role === 'pengajar'
      ? 'pengajar123'
      : user.role === 'walisantri'
        ? 'wali123'
        : 'admin123';

  const passwordHash = await bcrypt.hash(defaultPassword, 10);
  await db.execute('UPDATE users SET password = ? WHERE id = ?', [
    passwordHash,
    user.id,
  ]);

  return res.json({
    message: `Password berhasil direset ke default (${defaultPassword}).`,
  });
});

// ======================================================
// HELPER FUNCTIONS
// ======================================================

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function nextUserId(connection, role) {
  const prefix = {
    admin: 'ADM',
    pengajar: 'PGJ',
    walisantri: 'WALI',
  }[role];

  const [rows] = await connection.execute(
    'SELECT id FROM users WHERE id LIKE ? FOR UPDATE',
    [`${prefix}%`],
  );

  const nomorTerakhir = rows.reduce((maksimal, row) => {
    const nomor = Number(String(row.id).slice(prefix.length));
    return Number.isSafeInteger(nomor) ? Math.max(maksimal, nomor) : maksimal;
  }, 0);

  return `${prefix}${String(nomorTerakhir + 1).padStart(3, '0')}`;
}

async function nextWaliProfileId(connection) {
  return nextProfileId(connection, 'walisantri');
}

async function nextProfileId(connection, tableName) {
  const allowedTables = new Set(['admin', 'pengajar', 'walisantri']);
  if (!allowedTables.has(tableName)) {
    throw new Error('Tabel profil pengguna tidak valid.');
  }

  const [rows] = await connection.execute(
    `SELECT id FROM ${tableName} ORDER BY id DESC LIMIT 1 FOR UPDATE`,
  );

  return (Number(rows[0]?.id) || 0) + 1;
}

function hitungJumlahBulanSpp(tanggalDaftar, tahunAjaran, semester) {
  const tahunMulai = Number(String(tahunAjaran).split('/')[0]);
  const tanggalMulai = new Date(tanggalDaftar);

  if (Number.isNaN(tanggalMulai.getTime())) return 0;

  const bulanAwal = semester === 'Ganjil' ? 7 : 1;
  const tahunSemester = semester === 'Ganjil' ? tahunMulai : tahunMulai + 1;

  return Array.from({ length: 6 }, (_, index) => {
    const bulan = bulanAwal + index;
    return (
      tahunSemester > tanggalMulai.getFullYear() ||
      (tahunSemester === tanggalMulai.getFullYear() &&
        bulan >= tanggalMulai.getMonth() + 1)
    );
  }).filter(Boolean).length;
}

async function assertSantriNotWaitingList(id) {
  const [rows] = await db.execute(
    'SELECT status FROM santri WHERE id = ?',
    [id],
  );

  if (!rows[0]) {
    throw httpError(404, 'Santri tidak ditemukan pada daftar santri.');
  }

  if (rows[0].status === 'Waiting list') {
    throw httpError(409, 'Santri berstatus Waiting list belum dapat mengikuti fitur ini.');
  }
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
    santri.walisantriId,
  ];
}

async function assertWaliExists(executor, waliId) {
  if (!waliId) return;

  const [rows] = await executor.execute(
    'SELECT id FROM walisantri WHERE id = ? LIMIT 1',
    [waliId],
  );

  if (!rows[0]) {
    throw httpError(400, 'Akun wali santri yang dipilih tidak ditemukan.');
  }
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
     LEFT JOIN walisantri w ON w.id = s.walisantri_id
     LEFT JOIN users wu ON wu.id = w.user_id
     WHERE s.id = ?`,
    [id],
  );

  return rows[0];
}

async function getPengajarById(id) {
  const [rows] = await db.execute(
    `SELECT ${PENGAJAR_COLUMNS}
     FROM pengajar p
     JOIN users u ON u.id = p.user_id
     LEFT JOIN cabang c ON c.id = p.cabang_id
     WHERE p.id = ?`,
    [id],
  );

  return rows[0];
}

async function assignKelasToPengajar(
  connection,
  kelasIds,
  cabangId,
  pengajarId,
) {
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
     LEFT JOIN users pu ON pu.id = p.user_id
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
    ? 'WHERE s.status <> ? AND n.tahun_ajaran = ? AND n.semester = ?'
    : 'WHERE s.status <> ?';

  const values = filter.tahunAjaran
    ? ['Waiting list', filter.tahunAjaran, filter.semester]
    : ['Waiting list'];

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

function predikatNilai(nilai) {
  if (nilai === null || nilai === undefined) return '';
  if (nilai >= 90) return 'A';
  if (nilai >= 80) return 'B';
  if (nilai >= 70) return 'C';
  return 'D';
}

async function getRaport() {
  const [rows] = await db.execute(
    `SELECT
       n.santri_id AS nis,
       s.nama,
       COALESCE(k.waktu, s.kelas) AS kelas,
       s.kelas_id AS kelasId,
       COALESCE(NULLIF(r.pengajar_nama, ''), pu.nama, 'Belum ditentukan') AS pengajar,
       s.cabang_id AS cabangId,
       n.tahun_ajaran AS tahunAjaran,
       n.semester,
       n.bacaan,
       n.doa,
       n.tahfidz,
       n.hadits,
       n.adab,
       rc.aspek,
       rc.catatan
     FROM nilai_santri n
     JOIN santri s ON s.id = n.santri_id
     LEFT JOIN kelas k ON k.id = s.kelas_id
     LEFT JOIN pengajar p ON p.id = k.pengajar_id
     LEFT JOIN users pu ON pu.id = p.user_id
     LEFT JOIN raport r
       ON r.santri_id = n.santri_id
       AND r.tahun_ajaran = n.tahun_ajaran
       AND r.semester = n.semester
     LEFT JOIN raport_catatan rc ON rc.raport_id = r.id
     WHERE s.status <> 'Waiting list'
     ORDER BY n.tahun_ajaran DESC, n.semester, s.id`,
  );

  const raportByKey = new Map();

  rows.forEach((row) => {
    const key = `${row.nis}:${row.tahunAjaran}:${row.semester}`;

    let raport = raportByKey.get(key);

    if (!raport) {
      raport = {
        nis: row.nis,
        nama: row.nama,
        kelas: row.kelas,
        kelasId: row.kelasId,
        pengajar: row.pengajar,
        cabangId: row.cabangId,
        tahunAjaran: row.tahunAjaran,
        semester: row.semester,
        nilai: Object.entries(ASPEK_RAPORT).map(([aspek, pelajaran]) => {
          const nilai = row[aspek] === null ? null : Number(row[aspek]);

          return {
            aspek,
            pelajaran,
            nilai,
            predikat: predikatNilai(nilai),
            catatan: '',
          };
        }),
      };

      raportByKey.set(key, raport);
    }

    if (row.aspek && row.catatan !== null) {
      const aspek = raport.nilai.find(
        (item) => item.aspek === row.aspek,
      );

      if (aspek) aspek.catatan = row.catatan;
    }
  });

  raportByKey.forEach((raport) => {
    raport.nilai.forEach((item) => {
      item.catatanSaran = catatanSesuaiGrade(
        item.aspek,
        item.predikat,
      );

      if (!item.catatan.trim()) {
        item.catatan = item.catatanSaran;
        item.catatanOtomatis = Boolean(item.catatan);
      } else {
        item.catatanOtomatis = false;
      }
    });
  });

  return [...raportByKey.values()];
}

// ======================================================
// PERIODE AKADEMIK
// ======================================================

const tabelPeriodeAkademik = [
  'nilai_santri',
  'absensi_santri',
  'progres_tilawah',
  'progres_hafalan_quran',
  'progres_hafalan_doa',
  'progres_hafalan_hadist',
  'raport',
];

const queryPeriodeTersimpan = tabelPeriodeAkademik
  .map((table) => `SELECT tahun_ajaran, semester FROM ${table}`)
  .join('\nUNION\n');

const queryTahunAjaranTersimpan = [
  ...tabelPeriodeAkademik.map(
    (table) => `SELECT tahun_ajaran FROM ${table}`,
  ),
  'SELECT tahun_ajaran FROM pembayaran_spp',
].join('\nUNION\n');

async function getPeriodeAkademik() {
  const [rows] = await db.execute(
    'SELECT tahun_ajaran AS tahunAjaran, semester FROM pengaturan_akademik WHERE id = 1',
  );

  if (!rows[0]) {
    throw httpError(500, 'Pengaturan periode akademik belum tersedia.');
  }

  const [arsip] = await db.query(
    'SELECT tahun_ajaran AS tahunAjaran FROM arsip_tahun_ajaran ORDER BY tahun_ajaran DESC',
  );

  const [arsipPeriode] = await db.query(
    `SELECT tahun_ajaran AS tahunAjaran, semester
     FROM arsip_periode_akademik
     ORDER BY tahun_ajaran DESC, FIELD(semester, 'Genap', 'Ganjil')`,
  );

  return {
    ...rows[0],
    arsipTahunAjaran: arsip.map((item) => item.tahunAjaran),
    arsipPeriode,
  };
}

async function assertPeriodeAktif(periode) {
  const aktif = await getPeriodeAkademik();

  if (
    periode.tahunAjaran !== aktif.tahunAjaran ||
    periode.semester !== aktif.semester
  ) {
    throw httpError(409, 'Periode ini sudah diarsipkan dan hanya dapat dibaca.');
  }

  if (isPeriodeArsip(periode, aktif)) {
    throw httpError(409, 'Periode ini sudah diarsipkan dan hanya dapat dibaca.');
  }

  return aktif;
}

async function validateTahunSpp(tahunAjaran) {
  const periode = validatePeriodeAkademik({
    tahunAjaran,
    semester: 'Ganjil',
  });

  const aktif = await getPeriodeAkademik();

  if (
    periode.tahunAjaran !== aktif.tahunAjaran &&
    !aktif.arsipTahunAjaran.includes(periode.tahunAjaran)
  ) {
    throw httpError(
      400,
      'Tahun ajaran SPP tidak ditemukan pada periode aktif atau arsip.',
    );
  }

  return periode.tahunAjaran;
}

// ======================================================
// ROUTE PERIODE AKADEMIK
// ======================================================

app.get('/api/periode-akademik', async (req, res) => {
  res.json(await getPeriodeAkademik());
});

app.put('/api/periode-akademik', async (req, res) => {
  const periodeBaru = validatePeriodeAkademik(req.body);

  if (
    req.body.bukaKembali !== undefined &&
    typeof req.body.bukaKembali !== 'boolean'
  ) {
    throw httpError(400, 'Status buka kembali periode tidak valid.');
  }

  const bukaKembali = req.body.bukaKembali === true;
  const connection = await db.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    const [rows] = await connection.execute(
      'SELECT tahun_ajaran AS tahunAjaran, semester FROM pengaturan_akademik WHERE id = 1 FOR UPDATE',
    );

    if (!rows[0]) {
      throw httpError(500, 'Pengaturan periode akademik belum tersedia.');
    }

    const periodeLama = rows[0];
    const urutanLama = urutanPeriode(periodeLama);
    const urutanBaru = urutanPeriode(periodeBaru);
    const tahunLama = Number(periodeLama.tahunAjaran.slice(0, 4));
    const tahunBaru = Number(periodeBaru.tahunAjaran.slice(0, 4));

    if (urutanLama !== urutanBaru) {
      const filterPeriode = urutanBaru > urutanLama
        ? '< ?'
        : 'BETWEEN ? AND ?';

      const parameterPeriode = urutanBaru > urutanLama
        ? [urutanBaru]
        : [urutanBaru + 1, urutanLama];

      await connection.execute(
        `INSERT IGNORE INTO arsip_periode_akademik (tahun_ajaran, semester)
         SELECT DISTINCT periode.tahun_ajaran, periode.semester
         FROM (${queryPeriodeTersimpan}) AS periode
         WHERE (
           CAST(SUBSTRING_INDEX(periode.tahun_ajaran, '/', 1) AS UNSIGNED) * 2
           + IF(periode.semester = 'Genap', 1, 0)
         ) ${filterPeriode}`,
        parameterPeriode,
      );

      await connection.execute(
        `INSERT IGNORE INTO arsip_periode_akademik (tahun_ajaran, semester)
         VALUES (?, ?)`,
        [periodeLama.tahunAjaran, periodeLama.semester],
      );

      if (tahunLama !== tahunBaru) {
        const filterTahun = tahunBaru > tahunLama
          ? '< ?'
          : 'BETWEEN ? AND ?';

        const parameterTahun = tahunBaru > tahunLama
          ? [tahunBaru]
          : [tahunBaru + 1, tahunLama];

        await connection.execute(
          `INSERT IGNORE INTO arsip_tahun_ajaran (tahun_ajaran)
           SELECT DISTINCT periode.tahun_ajaran
           FROM (${queryTahunAjaranTersimpan}) AS periode
           WHERE CAST(SUBSTRING_INDEX(periode.tahun_ajaran, '/', 1) AS UNSIGNED)
             ${filterTahun}`,
          parameterTahun,
        );

        await connection.execute(
          'INSERT IGNORE INTO arsip_tahun_ajaran (tahun_ajaran) VALUES (?)',
          [periodeLama.tahunAjaran],
        );
      }
    }

    if (bukaKembali) {
      await connection.execute(
        `INSERT IGNORE INTO arsip_periode_akademik (tahun_ajaran, semester)
         SELECT DISTINCT periode.tahun_ajaran, periode.semester
         FROM (${queryPeriodeTersimpan}) AS periode
         WHERE periode.tahun_ajaran = ? AND periode.semester <> ?`,
        [periodeBaru.tahunAjaran, periodeBaru.semester],
      );

      await connection.execute(
        'DELETE FROM arsip_tahun_ajaran WHERE tahun_ajaran = ?',
        [periodeBaru.tahunAjaran],
      );

      await connection.execute(
        `DELETE FROM arsip_periode_akademik
         WHERE tahun_ajaran = ? AND semester = ?`,
        [periodeBaru.tahunAjaran, periodeBaru.semester],
      );
    }

    await connection.execute(
      `UPDATE pengaturan_akademik
       SET tahun_ajaran = ?, semester = ?
       WHERE id = 1`,
      [periodeBaru.tahunAjaran, periodeBaru.semester],
    );

    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          'Failed to roll back academic period update:',
          rollbackError,
        );
      }
    }

    throw error;
  } finally {
    connection.release();
  }

  res.json(await getPeriodeAkademik());
});

// ======================================================
// ROUTE ABSENSI
// ======================================================

app.get('/api/absensi', async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw httpError(401, 'Token tidak ditemukan. Silakan login kembali.');
  }

  let pengguna;
  try {
    pengguna = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET);
  } catch (error) {
    throw httpError(401, 'Sesi login tidak valid atau sudah berakhir.');
  }

  if (!['admin', 'pengajar', 'walisantri'].includes(pengguna.role)) {
    throw httpError(403, 'Role pengguna tidak valid.');
  }

  if (pengguna.role === 'pengajar' && !pengguna.pengajarId) {
    throw httpError(403, 'Akun pengajar belum terhubung dengan data pengajar.');
  }

  if (pengguna.role === 'walisantri' && !pengguna.santriId) {
    throw httpError(403, 'Akun wali santri belum terhubung dengan data santri.');
  }

  const periode = validateAbsensiPeriode({
    tahunAjaran: req.query.tahunAjaran,
    semester: req.query.semester,
  });

  const scopeFilter = pengguna.role === 'walisantri'
    ? ' AND s.id = ?'
    : pengguna.role === 'pengajar'
      ? ' AND k.pengajar_id = ?'
      : '';
  const scopeParams = pengguna.role === 'walisantri'
    ? [pengguna.santriId]
    : pengguna.role === 'pengajar'
      ? [pengguna.pengajarId]
      : [];

  const [rows] = await db.execute(
    `SELECT
       a.santri_id AS nis,
       DATE_FORMAT(a.tanggal, '%Y-%m-%d') AS tanggal,
       a.status
     FROM absensi_santri a
     JOIN santri s ON s.id = a.santri_id
     LEFT JOIN kelas k ON k.id = s.kelas_id
     WHERE a.tahun_ajaran = ? AND a.semester = ? AND s.status = 'Aktif'${scopeFilter}
     ORDER BY a.tanggal DESC, s.id`,
    [periode.tahunAjaran, periode.semester, ...scopeParams],
  );

  res.json(rows);
});

app.put('/api/absensi', async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw httpError(401, 'Token tidak ditemukan. Silakan login kembali.');
  }

  let pengguna;
  try {
    pengguna = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET);
  } catch (error) {
    throw httpError(401, 'Sesi login tidak valid atau sudah berakhir.');
  }

  if (!['admin', 'pengajar'].includes(pengguna.role)) {
    throw httpError(403, 'Hanya Admin dan Pengajar yang dapat mengubah absensi.');
  }

  if (pengguna.role === 'pengajar' && !pengguna.pengajarId) {
    throw httpError(403, 'Akun pengajar belum terhubung dengan data pengajar.');
  }

  const absensi = validateAbsensi(req.body);
  await assertPeriodeAktif(absensi);

  const connection = await db.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    const [santriRows] = pengguna.role === 'admin'
      ? await connection.execute(
        "SELECT id FROM santri WHERE id = ? AND status = 'Aktif' FOR UPDATE",
        [absensi.nis],
      )
      : await connection.execute(
        `SELECT s.id
         FROM santri s
         JOIN kelas k ON k.id = s.kelas_id
         WHERE s.id = ? AND s.status = 'Aktif' AND k.pengajar_id = ?
         FOR UPDATE`,
        [absensi.nis, pengguna.pengajarId],
      );

    if (!santriRows.length) {
      throw httpError(
        404,
        pengguna.role === 'admin'
          ? 'Data santri aktif tidak ditemukan.'
          : 'Data santri aktif tidak ditemukan di kelas yang Anda ampu.',
      );
    }

    await connection.execute(
      `INSERT INTO absensi_santri (santri_id, tanggal, tahun_ajaran, semester, status)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         tahun_ajaran = VALUES(tahun_ajaran),
         semester = VALUES(semester),
         status = VALUES(status)`,
      [
        absensi.nis,
        absensi.tanggal,
        absensi.tahunAjaran,
        absensi.semester,
        absensi.status,
      ],
    );

    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          'Failed to roll back attendance update:',
          rollbackError,
        );
      }
    }

    throw error;
  } finally {
    connection.release();
  }

  res.json(absensi);
});

// ======================================================
// ROUTE PEMBAYARAN SPP
// ======================================================

app.get('/api/pembayaran-spp', async (req, res) => {
  const tahunAjaran = await validateTahunSpp(req.query.tahunAjaran);

  const santriId = req.query.santriId == null
    ? null
    : String(req.query.santriId).trim();

  if (
    santriId !== null &&
    !/^[A-Za-z0-9_-]{1,20}$/.test(santriId)
  ) {
    throw httpError(400, 'NIS santri tidak valid.');
  }

  const [rows] = await db.execute(
    `SELECT
       s.id,
       s.nama,
       s.cabang_id AS cabangId,
       DATE_FORMAT(s.created_at, '%Y-%m-%d') AS tanggalDaftar,
       p.bulan
     FROM santri s
     LEFT JOIN pembayaran_spp p
       ON p.santri_id = s.id AND p.tahun_ajaran = ?
     WHERE s.status <> 'Waiting list'
       AND (s.status = 'Aktif' OR p.santri_id IS NOT NULL)
       AND (? IS NULL OR s.id = ?)
     ORDER BY s.id, p.bulan`,
    [tahunAjaran, santriId, santriId],
  );

  const santri = [];

  for (const row of rows) {
    let item = santri[santri.length - 1];

    if (!item || item.id !== row.id) {
      item = {
        id: row.id,
        nama: row.nama,
        cabangId: row.cabangId,
        tanggalDaftar: row.tanggalDaftar,
        bulanLunas: [],
      };

      santri.push(item);
    }

    if (row.bulan !== null) {
      item.bulanLunas.push(Number(row.bulan));
    }
  }

  res.json(santri);
});

app.put('/api/pembayaran-spp', async (req, res) => {
  const pembayaran = validatePembayaranSpp(req.body);

  const periode = {
    ...pembayaran,
    semester: (await getPeriodeAkademik()).semester,
  };

  await assertPeriodeAktif(periode);
  await assertSantriNotWaitingList(pembayaran.santriId);

  if (pembayaran.lunas) {
    await db.execute(
      `INSERT INTO pembayaran_spp (santri_id, tahun_ajaran, bulan, lunas)
       VALUES (?, ?, ?, TRUE)
       ON DUPLICATE KEY UPDATE lunas = TRUE`,
      [
        pembayaran.santriId,
        pembayaran.tahunAjaran,
        pembayaran.bulan,
      ],
    );
  } else {
    await db.execute(
      'DELETE FROM pembayaran_spp WHERE santri_id = ? AND tahun_ajaran = ? AND bulan = ?',
      [
        pembayaran.santriId,
        pembayaran.tahunAjaran,
        pembayaran.bulan,
      ],
    );
  }

  res.json({
    ...pembayaran,
    status: pembayaran.lunas ? 'Lunas' : 'Belum Lunas',
  });
});

// ======================================================
// ROUTE CABANG
// ======================================================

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

  if (
    result.affectedRows === 0 &&
    !(await getCabangById(req.params.id))
  ) {
    throw httpError(404, 'Data cabang tidak ditemukan.');
  }

  res.json(await getCabangById(req.params.id));
});

app.delete('/api/cabang/:id', async (req, res) => {
  const [result] = await db.execute(
    'DELETE FROM cabang WHERE id = ?',
    [req.params.id],
  );

  if (result.affectedRows === 0) {
    throw httpError(404, 'Data cabang tidak ditemukan.');
  }

  res.status(204).end();
});

// ======================================================
// ROUTE SANTRI
// ======================================================

app.get('/api/santri', async (req, res) => {
  const [rows] = await db.query(
    `SELECT ${SANTRI_COLUMNS}
     FROM santri s
     LEFT JOIN kelas k ON k.id = s.kelas_id
     LEFT JOIN cabang c ON c.id = s.cabang_id
     LEFT JOIN walisantri w ON w.id = s.walisantri_id
     LEFT JOIN users wu ON wu.id = w.user_id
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
    await assertWaliExists(connection, santri.walisantriId);

    await connection.execute(
      `INSERT INTO santri
        (id, nama, tempat_lahir, tanggal_lahir, sekolah, kelas, status,
         nama_ayah, nama_ibu, kontak, alamat, cabang_id, kelas_id, walisantri_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, ...santriValues(santri, kelas.waktu)],
    );

    res.status(201).json(await getSantriById(id));
  } finally {
    if (lockAcquired) {
      try {
        await connection.execute(
          'SELECT RELEASE_LOCK(?)',
          [SANTRI_ID_LOCK],
        );
      } catch (error) {
        console.error(
          'Failed to release the santri ID lock:',
          error,
        );

        connection.destroy();
        connectionDestroyed = true;
      }
    }

    if (!connectionDestroyed) {
      connection.release();
    }
  }
});

app.put('/api/santri/:id', async (req, res) => {
  const santri = validateSantri(req.body);

  const kelas = await getKelasForSantri(
    db,
    santri.kelasId,
    santri.cabangId,
  );
  await assertWaliExists(db, santri.walisantriId);

  const values = santriValues(santri, kelas.waktu);

  const [result] = await db.execute(
    `UPDATE santri
     SET nama = ?, tempat_lahir = ?, tanggal_lahir = ?, sekolah = ?, kelas = ?,
         status = ?, nama_ayah = ?, nama_ibu = ?, kontak = ?, alamat = ?, cabang_id = ?,
         kelas_id = ?, walisantri_id = ?
     WHERE id = ?`,
    [...values, req.params.id],
  );

  if (result.affectedRows === 0) {
    const existing = await getSantriById(req.params.id);

    if (!existing) {
      throw httpError(404, 'Data santri tidak ditemukan.');
    }
  }

  res.json(await getSantriById(req.params.id));
});

app.delete('/api/santri/:id', async (req, res) => {
  const [result] = await db.execute(
    'DELETE FROM santri WHERE id = ?',
    [req.params.id],
  );

  if (result.affectedRows === 0) {
    throw httpError(404, 'Data santri tidak ditemukan.');
  }

  res.status(204).end();
});

// ======================================================
// ROUTE PENGAJAR
// ======================================================

app.get('/api/pengajar', async (req, res) => {
  const [rows] = await db.query(
    `SELECT ${PENGAJAR_COLUMNS}
     FROM pengajar p
     JOIN users u ON u.id = p.user_id
     LEFT JOIN cabang c ON c.id = p.cabang_id
     ORDER BY p.id`,
  );

  res.json(rows);
});

app.post('/api/pengajar', async (req, res) => {
  const pengajar = validatePengajar(req.body);
  const connection = await db.getConnection();

  let transactionStarted = false;
  let lockAcquired = false;
  let id;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    const [lockRows] = await connection.execute(
      'SELECT GET_LOCK(?, 5) AS acquired',
      [USER_ID_LOCK],
    );

    if (Number(lockRows[0].acquired) !== 1) {
      throw httpError(503, 'Nomor akun sedang digunakan. Silakan coba lagi.');
    }

    lockAcquired = true;
    const userId = await nextUserId(connection, 'pengajar');
    const pengajarId = await nextProfileId(connection, 'pengajar');
    const username = `${pengajar.nama.trim().toLowerCase()}-${Date.now().toString().slice(-4)}`;
    const passwordHash = await bcrypt.hash('pengajar123', 10);

    await connection.execute(
      `INSERT INTO users (id, username, password, role, nama, kontak)
       VALUES (?, ?, ?, 'pengajar', ?, ?)`,
      [userId, username, passwordHash, pengajar.nama, pengajar.noHp],
    );

    const [result] = await connection.execute(
      `INSERT INTO pengajar (id, user_id, cabang_id)
       VALUES (?, ?, ?)`,
      [pengajarId, userId, pengajar.cabangId],
    );

    id = result.insertId || pengajarId;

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
        console.error(
          'Failed to roll back pengajar creation:',
          rollbackError,
        );
      }
    }

    throw error;
  } finally {
    if (lockAcquired) {
      await connection.execute('SELECT RELEASE_LOCK(?)', [USER_ID_LOCK]);
    }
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
      'SELECT id, user_id FROM pengajar WHERE id = ? FOR UPDATE',
      [id],
    );

    if (!rows[0]) {
      throw httpError(404, 'Data pengajar tidak ditemukan.');
    }

    await connection.execute(
      `UPDATE users
       SET nama = ?, kontak = ?
       WHERE id = ?`,
      [pengajar.nama, pengajar.noHp, rows[0].user_id],
    );

    await connection.execute(
      `UPDATE pengajar
       SET cabang_id = ?
       WHERE id = ?`,
      [pengajar.cabangId, id],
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
        console.error(
          'Failed to roll back pengajar update:',
          rollbackError,
        );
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

  const [result] = await db.execute(
    'DELETE FROM pengajar WHERE id = ?',
    [id],
  );

  if (result.affectedRows === 0) {
    throw httpError(404, 'Data pengajar tidak ditemukan.');
  }

  res.status(204).end();
});

// ======================================================
// ROUTE KELAS
// ======================================================

app.get('/api/kelas', async (req, res) => {
  const [rows] = await db.query(
    `SELECT ${KELAS_COLUMNS}
     FROM kelas k
     LEFT JOIN pengajar p ON p.id = k.pengajar_id
     LEFT JOIN users pu ON pu.id = p.user_id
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
    [
      kelas.nama,
      kelas.waktu,
      kelas.pengajarId,
      kelas.cabangId,
      kelas.jadwal,
      kelas.ruangan,
    ],
  );

  res.status(201).json(await getKelasById(result.insertId));
});

app.put('/api/kelas/:id', async (req, res) => {
  const id = validateKelasId(req.params.id);
  const kelas = validateKelas(req.body);
  const kelasSaatIni = await getKelasById(id);

  if (!kelasSaatIni) {
    throw httpError(404, 'Data kelas tidak ditemukan.');
  }

  if (
    String(kelasSaatIni.cabangId) !== String(kelas.cabangId)
  ) {
    const [santriRows] = await db.execute(
      'SELECT COUNT(*) AS jumlah FROM santri WHERE kelas_id = ?',
      [id],
    );

    if (Number(santriRows[0].jumlah) > 0) {
      throw httpError(
        409,
        'Pindahkan santri ke kelas lain sebelum mengubah cabang kelas ini.',
      );
    }
  }

  const [result] = await db.execute(
    `UPDATE kelas
     SET nama = ?, waktu = ?, pengajar_id = ?, cabang_id = ?, jadwal = ?, ruangan = ?
     WHERE id = ?`,
    [
      kelas.nama,
      kelas.waktu,
      kelas.pengajarId,
      kelas.cabangId,
      kelas.jadwal,
      kelas.ruangan,
      id,
    ],
  );

  if (
    result.affectedRows === 0 &&
    !(await getKelasById(id))
  ) {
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
    throw httpError(
      409,
      'Pindahkan santri ke kelas lain sebelum menghapus kelas ini.',
    );
  }

  const [result] = await db.execute(
    'DELETE FROM kelas WHERE id = ?',
    [id],
  );

  if (result.affectedRows === 0) {
    throw httpError(404, 'Data kelas tidak ditemukan.');
  }

  res.status(204).end();
});

// ======================================================
// ROUTE NILAI DAN RAPORT
// ======================================================

app.get('/api/nilai', async (req, res) => {
  res.json(await getNilai());
});

app.get('/api/raport', async (req, res) => {
  res.json(await getRaport());
});

app.put('/api/raport/catatan', async (req, res) => {
  const payload = validateRaportCatatan(req.body);

  await assertPeriodeAktif(payload);
  await assertSantriNotWaitingList(payload.nis);

  const connection = await db.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    const [scoreRows] = await connection.execute(
      `SELECT n.santri_id
       FROM nilai_santri
       WHERE santri_id = ? AND tahun_ajaran = ? AND semester = ?
       FOR UPDATE`,
      [
        payload.nis,
        payload.tahunAjaran,
        payload.semester,
      ],
    );

    if (!scoreRows.length) {
      throw httpError(
        404,
        'Nilai santri untuk periode ini belum tersedia.',
      );
    }

    const [santriRows] = await connection.execute(
      `SELECT COALESCE(pu.nama, 'Belum ditentukan') AS pengajar
       FROM santri s
       LEFT JOIN kelas k ON k.id = s.kelas_id
       LEFT JOIN pengajar p ON p.id = k.pengajar_id
       LEFT JOIN users pu ON pu.id = p.user_id
       WHERE s.id = ?
       FOR UPDATE`,
      [payload.nis],
    );

    if (!santriRows.length) {
      throw httpError(404, 'Data santri tidak ditemukan.');
    }

    const [raportResult] = await connection.execute(
      `INSERT INTO raport (santri_id, pengajar_nama, tahun_ajaran, semester)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
      [
        payload.nis,
        santriRows[0].pengajar,
        payload.tahunAjaran,
        payload.semester,
      ],
    );

    const raportId = raportResult.insertId;

    for (const item of payload.catatan) {
      await connection.execute(
        `INSERT INTO raport_catatan (raport_id, aspek, catatan)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE catatan = VALUES(catatan)`,
        [
          raportId,
          item.aspek,
          item.catatan,
        ],
      );
    }

    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }

    throw error;
  } finally {
    connection.release();
  }

  const raport = (await getRaport()).find(
    (item) =>
      item.nis === payload.nis &&
      item.tahunAjaran === payload.tahunAjaran &&
      item.semester === payload.semester,
  );

  if (!raport) {
    throw httpError(
      500,
      'Raport tersimpan tetapi tidak dapat dimuat ulang.',
    );
  }

  res.json(raport);
});

// ======================================================
// ROUTE NILAI PERIODE
// ======================================================

app.post('/api/nilai/periode', async (req, res) => {
  const periode = validateNilaiPeriode(req.body);

  await assertPeriodeAktif(periode);

  const [result] = await db.execute(
    `INSERT IGNORE INTO nilai_santri (santri_id, tahun_ajaran, semester)
     SELECT id, ?, ? FROM santri WHERE status <> 'Waiting list'`,
    [
      periode.tahunAjaran,
      periode.semester,
    ],
  );

  const rows = await getNilai(periode);

  if (!rows.length) {
    throw httpError(
      409,
      'Belum ada data santri untuk membuat periode penilaian.',
    );
  }

  res.status(result.affectedRows ? 201 : 200).json(rows);
});

app.put('/api/nilai/periode', async (req, res) => {
  const payload = validateNilaiBatch(req.body);

  await assertPeriodeAktif(payload);

  const connection = await db.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    const placeholders = payload.nilai.map(() => '?').join(', ');

    await connection.execute(
      `INSERT IGNORE INTO nilai_santri (santri_id, tahun_ajaran, semester)
       SELECT id, ?, ? FROM santri
       WHERE status <> 'Waiting list' AND id IN (${placeholders})`,
      [
        payload.tahunAjaran,
        payload.semester,
        ...payload.nilai.map((item) => item.nis),
      ],
    );

    const [existing] = await connection.execute(
      `SELECT santri_id
       FROM nilai_santri n
       JOIN santri s ON s.id = n.santri_id
       WHERE n.tahun_ajaran = ? AND n.semester = ?
         AND s.status <> 'Waiting list'
         AND n.santri_id IN (${placeholders})
       FOR UPDATE`,
      [
        payload.tahunAjaran,
        payload.semester,
        ...payload.nilai.map((item) => item.nis),
      ],
    );

    if (existing.length !== payload.nilai.length) {
      throw httpError(
        404,
        'Sebagian santri tidak ditemukan pada daftar santri.',
      );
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
        console.error(
          'Failed to roll back nilai updates:',
          rollbackError,
        );
      }
    }

    throw error;
  } finally {
    connection.release();
  }

  res.json(await getNilai(payload));
});

// ======================================================
// ROUTE PROGRES BELAJAR
// ======================================================

app.get('/api/progres-belajar', async (req, res) => {
  const [rows] = await db.query(
    `SELECT progres.*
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
     JOIN santri s ON s.id = progres.santriId
     WHERE s.status <> 'Waiting list'
     ORDER BY progres.tanggal DESC, progres.id DESC`,
  );

  res.json(rows);
});

app.post('/api/progres-belajar', async (req, res) => {
  const progres = validateProgresBelajar(req.body);

  await assertPeriodeAktif(progres);

  const config = PROGRES_CONFIG[progres.jenis];

  await assertSantriNotWaitingList(progres.santriId);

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

  if (!config) {
    throw httpError(400, 'Jenis progres belajar tidak valid.');
  }

  const progres = validateProgresBelajar({
    ...req.body,
    id: req.params.id,
    jenis: req.params.jenis,
  });

  await assertPeriodeAktif(progres);
  await assertSantriNotWaitingList(progres.santriId);

  const [existingRows] = await db.execute(
    `SELECT id, tahun_ajaran AS tahunAjaran, semester
     FROM ${config.table} WHERE id = ?`,
    [progres.id],
  );

  if (!existingRows[0]) {
    throw httpError(404, 'Data progres belajar tidak ditemukan.');
  }

  await assertPeriodeAktif(existingRows[0]);

  const fields = Object.entries(config.columns)
    .filter(([field]) => field !== 'id');

  const assignments = fields
    .map(([, column]) => `${column} = ?`)
    .join(', ');

  const values = [
    ...fields.map(([field]) => progres[field]),
    progres.id,
  ];

  await db.execute(
    `UPDATE ${config.table} SET ${assignments} WHERE id = ?`,
    values,
  );

  res.json(progres);
});

app.delete('/api/progres-belajar/:jenis/:id', async (req, res) => {
  const config = PROGRES_CONFIG[req.params.jenis];

  if (!config) {
    throw httpError(400, 'Jenis progres belajar tidak valid.');
  }

  if (!/^[\w-]{1,64}$/.test(req.params.id)) {
    throw httpError(400, 'ID progres tidak valid.');
  }

  const [rows] = await db.execute(
    `SELECT tahun_ajaran AS tahunAjaran, semester
     FROM ${config.table} WHERE id = ?`,
    [req.params.id],
  );

  if (!rows[0]) {
    throw httpError(404, 'Data progres belajar tidak ditemukan.');
  }

  await assertPeriodeAktif(rows[0]);

  const [result] = await db.execute(
    `DELETE FROM ${config.table} WHERE id = ?`,
    [req.params.id],
  );

  if (result.affectedRows === 0) {
    throw httpError(404, 'Data progres belajar tidak ditemukan.');
  }

  res.status(204).end();
});

// ======================================================
// AUTENTIKASI JWT ADMIN
// ======================================================

const autentikasiAdmin = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Token tidak ditemukan. Silakan login kembali.",
      });
    }

    const token = authHeader.split(" ")[1];

    const pengguna = jwt.verify(token, process.env.JWT_SECRET);

    if (pengguna.role !== "admin") {
      return res.status(403).json({
        error: "Akses hanya diperbolehkan untuk Admin.",
      });
    }

    req.user = pengguna;
    next();
  } catch (error) {
    return res.status(401).json({
      error: "Sesi login tidak valid atau sudah berakhir.",
    });
  }
};

app.post('/api/users', autentikasiAdmin, async (req, res, next) => {
  const { nama, username, email, kontak, password, role } = req.body || {};
  const namaBersih = typeof nama === 'string' ? nama.trim() : '';
  const usernameBersih = typeof username === 'string' ? username.trim() : '';
  const emailBersih = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const kontakBersih = typeof kontak === 'string' ? kontak.trim() : '';
  const roleBersih = typeof role === 'string' ? role.trim().toLowerCase() : '';

  if (!['admin', 'pengajar', 'walisantri'].includes(roleBersih)) {
    throw httpError(400, 'Role akun tidak valid.');
  }

  if (!namaBersih || !usernameBersih || !emailBersih || !kontakBersih || !password) {
    throw httpError(400, 'Nama, username, email, kontak, password, dan role wajib diisi.');
  }

  if (!/^[a-zA-Z0-9._-]{3,50}$/.test(usernameBersih)) {
    throw httpError(400, 'Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.');
  }

  if (!/^\S+@\S+\.\S+$/.test(emailBersih)) {
    throw httpError(400, 'Format email tidak valid.');
  }

  if (!/^[0-9+()\s-]{8,20}$/.test(kontakBersih)) {
    throw httpError(400, 'Nomor kontak tidak valid.');
  }

  if (typeof password !== 'string' || password.length < 8) {
    throw httpError(400, 'Password minimal terdiri dari 8 karakter.');
  }

  const connection = await db.getConnection();
  let transactionStarted = false;
  let lockAcquired = false;

  try {
    const [existingUsers] = await connection.execute(
      `SELECT id
       FROM users
       WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)
       LIMIT 1`,
      [usernameBersih, emailBersih],
    );

    if (existingUsers.length) {
      throw httpError(409, 'Username atau email sudah terdaftar.');
    }

    await connection.beginTransaction();
    transactionStarted = true;

    const [lockRows] = await connection.execute(
      'SELECT GET_LOCK(?, 5) AS acquired',
      [USER_ID_LOCK],
    );

    if (Number(lockRows[0].acquired) !== 1) {
      throw httpError(503, 'Nomor akun sedang digunakan. Silakan coba lagi.');
    }

    lockAcquired = true;
    const userId = await nextUserId(connection, roleBersih);
    const passwordHash = await bcrypt.hash(password, 10);

    await connection.execute(
      `INSERT INTO users
        (id, username, password, role, nama, email, kontak)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, usernameBersih, passwordHash, roleBersih, namaBersih, emailBersih, kontakBersih],
    );

    if (roleBersih === 'walisantri') {
      const waliId = await nextWaliProfileId(connection);

      await connection.execute(
        `INSERT INTO walisantri (id, user_id, hubungan)
         VALUES (?, ?, 'Orang Tua')`,
        [waliId, userId],
      );
    }

    if (roleBersih === 'admin') {
      const adminId = await nextProfileId(connection, 'admin');

      await connection.execute(
        `INSERT INTO admin (id, user_id, jabatan)
         VALUES (?, ?, 'Administrator')`,
        [adminId, userId],
      );
    }

    if (roleBersih === 'pengajar') {
      const pengajarId = await nextProfileId(connection, 'pengajar');

      await connection.execute(
        `INSERT INTO pengajar (id, user_id, jabatan)
         VALUES (?, ?, 'Pagi')`,
        [pengajarId, userId],
      );
    }

    await connection.commit();

    return res.status(201).json({
      message: 'Akun berhasil ditambahkan.',
      data: {
        id: userId,
        username: usernameBersih,
        role: roleBersih,
        nama: namaBersih,
        email: emailBersih,
        kontak: kontakBersih,
      },
    });
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    return next(error);
  } finally {
    if (lockAcquired) {
      await connection.execute('SELECT RELEASE_LOCK(?)', [USER_ID_LOCK]);
    }
    connection.release();
  }
});


 // ======================================================
 // ADMIN - PENGAJUAN DAN VERIFIKASI PEMBAYARAN SPP
 // ======================================================

app.get(
  '/api/admin/pengajuan-pembayaran-spp',
  autentikasiAdmin,
  async (req, res, next) => {
    try {
      const { tahunAjaran, semester } = req.query;

      let sql = `
        SELECT
          p.*,
          s.nama AS namaSantri,
          s.cabang_id AS cabangId
        FROM pengajuan_pembayaran_spp p
        JOIN santri s ON s.id = p.santri_id
        WHERE 1 = 1
      `;

      const params = [];

      if (tahunAjaran) {
        sql += ' AND p.tahun_ajaran = ?';
        params.push(tahunAjaran);
      }

      if (semester && ['Ganjil', 'Genap'].includes(semester)) {
        sql += ' AND p.semester = ?';
        params.push(semester);
      }

      sql += `
        ORDER BY
          CASE
            WHEN p.status = 'Menunggu Verifikasi' THEN 1
            WHEN p.status = 'Ditolak' THEN 2
            ELSE 3
          END,
          p.tanggal_pengajuan DESC
      `;

      const [rows] = await db.execute(sql, params);

      res.json(rows);
    } catch (error) {
      next(error);
    }
  }
);


// ADMIN - VERIFIKASI PENGAJUAN SPP
app.put(
  '/api/admin/pengajuan-pembayaran-spp/:id/verifikasi',
  autentikasiAdmin,
  async (req, res, next) => {
    let connection;
    let transactionStarted = false;

    try {
      const id = Number(req.params.id);
      const { status, catatanAdmin } = req.body;

      if (!Number.isInteger(id) || id <= 0) {
        throw httpError(400, 'ID pengajuan tidak valid.');
      }

      if (!['Diterima', 'Ditolak'].includes(status)) {
        throw httpError(400, 'Status verifikasi tidak valid.');
      }

      if (
        status === 'Ditolak' &&
        (
          typeof catatanAdmin !== 'string' ||
          !catatanAdmin.trim()
        )
      ) {
        throw httpError(400, 'Alasan penolakan wajib diisi.');
      }

      connection = await db.getConnection();

      await connection.beginTransaction();
      transactionStarted = true;

      const [rows] = await connection.execute(
        `SELECT *
         FROM pengajuan_pembayaran_spp
         WHERE id = ?
         FOR UPDATE`,
        [id]
      );

      if (!rows.length) {
        throw httpError(404, 'Pengajuan pembayaran tidak ditemukan.');
      }

      const pengajuan = rows[0];

      if (pengajuan.status !== 'Menunggu Verifikasi') {
        throw httpError(
          409,
          'Pengajuan ini sudah pernah diverifikasi.'
        );
      }

      if (status === 'Diterima') {
        const daftarBulan =
          pengajuan.semester === 'Ganjil'
            ? [7, 8, 9, 10, 11, 12]
            : [1, 2, 3, 4, 5, 6];

        for (const bulan of daftarBulan) {
          await connection.execute(
            `INSERT INTO pembayaran_spp
              (santri_id, tahun_ajaran, bulan, lunas)
             VALUES (?, ?, ?, TRUE)
             ON DUPLICATE KEY UPDATE lunas = TRUE`,
            [
              pengajuan.santri_id,
              pengajuan.tahun_ajaran,
              bulan
            ]
          );
        }

        await connection.execute(
          `UPDATE pengajuan_pembayaran_spp
           SET status = 'Disetujui',
               catatan_admin = NULL,
               tanggal_verifikasi = CURRENT_TIMESTAMP,
               diverifikasi_oleh = ?
           WHERE id = ?`,
          [req.user.id, id]
        );
      } else {
        await connection.execute(
          `UPDATE pengajuan_pembayaran_spp
           SET status = 'Ditolak',
               catatan_admin = ?,
               tanggal_verifikasi = CURRENT_TIMESTAMP,
               diverifikasi_oleh = ?
           WHERE id = ?`,
          [
            catatanAdmin.trim(),
            req.user.id,
            id
          ]
        );
      }

      await connection.commit();
      transactionStarted = false;

      res.json({
        message:
          status === 'Diterima'
            ? 'Pembayaran berhasil diterima. Enam bulan SPP telah ditandai lunas.'
            : 'Pengajuan pembayaran berhasil ditolak.'
      });
    } catch (error) {
      if (connection && transactionStarted) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          console.error('Gagal rollback verifikasi SPP:', rollbackError);
        }
      }

      next(error);
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }
);



// ======================================================
// ADMIN - MENGAMBIL DAFTAR PENDAFTARAN SANTRI
// ======================================================

app.get(
  "/api/admin/pendaftaran-santri",
  autentikasiAdmin,
  async (req, res) => {
    try {
      const [dataPendaftaran] = await db.query(`
        SELECT
          ps.id,
          ps.nama_santri AS namaSantri,
          ps.tempat_lahir AS tempatLahir,
          DATE_FORMAT(ps.tanggal_lahir, '%Y-%m-%d') AS tanggalLahir,
          ps.sekolah,
          ps.cabang_id AS cabangId,
          c.nama AS namaCabang,
          ps.nama_ayah AS namaAyah,
          ps.nama_ibu AS namaIbu,
          ps.nomor_handphone AS nomorHandphone,
          ps.alamat_tempat_tinggal AS alamatTempatTinggal,
          ps.status,
          ps.tanggal_daftar AS tanggalDaftar,
          ps.wali_id AS waliId
        FROM pendaftaran_santri ps
        LEFT JOIN cabang c ON c.id = ps.cabang_id
        ORDER BY ps.tanggal_daftar DESC
      `);

      return res.status(200).json({
        message: "Data pendaftaran santri berhasil diambil.",
        data: dataPendaftaran,
      });
    } catch (error) {
      console.error("Gagal mengambil pendaftaran santri:", error);

      return res.status(500).json({
        error: "Terjadi kesalahan saat mengambil data pendaftaran santri.",
      });
    }
  }
);



// ======================================================
// ADMIN - VERIFIKASI DAN TERIMA PENDAFTARAN SANTRI
// ======================================================

app.put(
  "/api/admin/pendaftaran-santri/:id/terima",
  autentikasiAdmin,
  async (req, res) => {
    const pendaftaranId = String(req.params.id || "").trim();
    const kelasId = Number(req.body.kelasId);

    if (!pendaftaranId) {
      throw httpError(400, "ID pendaftaran tidak valid.");
    }

    if (!Number.isSafeInteger(kelasId) || kelasId <= 0) {
      throw httpError(400, "Silakan pilih kelas yang valid.");
    }

    const connection = await db.getConnection();

    let lockAcquired = false;
    let transactionStarted = false;
    let connectionDestroyed = false;
    let nisBaru;

    try {
      // Mengunci proses pembuatan NIS agar tidak ganda.
      const [lockRows] = await connection.execute(
        "SELECT GET_LOCK(?, 5) AS acquired",
        [SANTRI_ID_LOCK]
      );

      if (Number(lockRows[0].acquired) !== 1) {
        throw httpError(
          503,
          "Nomor NIS sedang digunakan. Silakan coba kembali."
        );
      }

      lockAcquired = true;

      await connection.beginTransaction();
      transactionStarted = true;

      // Ambil pendaftaran dan kunci barisnya.
      const [pendaftaranRows] = await connection.execute(
        `SELECT
          id,
          wali_id AS waliId,
          nama_santri AS nama,
          tempat_lahir AS tempatLahir,
          tanggal_lahir AS tanggalLahir,
          sekolah,
          cabang_id AS cabangId,
          nama_ayah AS namaAyah,
          nama_ibu AS namaIbu,
          nomor_handphone AS kontak,
          alamat_tempat_tinggal AS alamat,
          status
         FROM pendaftaran_santri
         WHERE id = ?
         FOR UPDATE`,
        [pendaftaranId]
      );

      const pendaftaran = pendaftaranRows[0];

      if (!pendaftaran) {
        throw httpError(404, "Data pendaftaran tidak ditemukan.");
      }

      if (pendaftaran.status !== "Menunggu") {
        throw httpError(
          409,
          "Pendaftaran ini sudah pernah diproses."
        );
      }

      if (!pendaftaran.cabangId) {
        throw httpError(
          400,
          "Cabang pendaftaran belum tersedia."
        );
      }

      const [waliRows] = await connection.execute(
        `SELECT id
         FROM walisantri
         WHERE user_id = ?
         LIMIT 1`,
        [pendaftaran.waliId],
      );

      if (!waliRows[0]) {
        throw httpError(409, "Akun wali belum memiliki profil wali santri.");
      }

      // Pastikan kelas berasal dari cabang pendaftaran.
      const kelas = await getKelasForSantri(
        connection,
        kelasId,
        pendaftaran.cabangId
      );

      // Buat NIS otomatis.
      const [numberRows] = await connection.query(
        `SELECT MAX(CAST(SUBSTRING(id, 4) AS UNSIGNED)) AS lastNumber
         FROM santri
         WHERE id REGEXP '^RSQ[0-9]+$'`
      );

      nisBaru = nextSantriId(numberRows[0].lastNumber);

      // Data santri resmi.
      const santri = {
        ...pendaftaran,
        kelasId,
        status: "Aktif",
        walisantriId: waliRows[0].id,
      };

      // Masukkan santri ke tabel santri.
      await connection.execute(
        `INSERT INTO santri
          (
            id,
            nama,
            tempat_lahir,
            tanggal_lahir,
            sekolah,
            kelas,
            status,
            nama_ayah,
            nama_ibu,
            kontak,
            alamat,
            cabang_id,
            kelas_id,
            walisantri_id
          )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          nisBaru,
          ...santriValues(santri, kelas.waktu),
        ]
      );

      // Ubah status pendaftaran menjadi Diterima.
      const [updateResult] = await connection.execute(
        `UPDATE pendaftaran_santri
         SET status = 'Diterima'
         WHERE id = ? AND status = 'Menunggu'`,
        [pendaftaranId]
      );

      if (updateResult.affectedRows !== 1) {
        throw httpError(
          409,
          "Status pendaftaran berubah. Silakan muat ulang data."
        );
      }

      await connection.commit();
      transactionStarted = false;

    } catch (error) {
      if (transactionStarted) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          console.error(
            "Gagal membatalkan transaksi penerimaan santri:",
            rollbackError
          );
        }
      }

      throw error;

    } finally {
      if (lockAcquired) {
        try {
          await connection.execute(
            "SELECT RELEASE_LOCK(?)",
            [SANTRI_ID_LOCK]
          );
        } catch (error) {
          console.error(
            "Gagal melepaskan pengunci NIS:",
            error
          );

          connection.destroy();
          connectionDestroyed = true;
        }
      }

      if (!connectionDestroyed) {
        connection.release();
      }
    }

    const santriBaru = await getSantriById(nisBaru);

    return res.status(200).json({
      message: "Pendaftaran berhasil diterima dan santri resmi berhasil dibuat.",
      data: santriBaru,
    });
  }
);



// ======================================================
// AUTENTIKASI JWT PENDAFTARAN WALI SANTRI
// ======================================================

const autentikasiPendaftaran = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Token tidak ditemukan. Silakan login kembali.",
      });
    }

    const token = authHeader.split(" ")[1];

    const pengguna = jwt.verify(token, process.env.JWT_SECRET);

    if (pengguna.role !== "walisantri") {
      return res.status(403).json({
        error: "Hanya akun Wali Santri yang dapat melakukan pendaftaran.",
      });
    }

    req.user = pengguna;
    next();
  } catch (error) {
    return res.status(401).json({
      error: "Sesi login tidak valid atau sudah berakhir. Silakan login kembali.",
    });
  }
};


// ======================================================
// WALI SANTRI - PENGAJUAN PEMBAYARAN SPP SEMESTER
// ======================================================

// Mengambil riwayat pengajuan SPP milik Wali Santri
app.get(
  '/api/pengajuan-pembayaran-spp',
  autentikasiPendaftaran,
  async (req, res, next) => {
    try {
      const [rows] = await db.execute(
        `SELECT *
         FROM pengajuan_pembayaran_spp
         WHERE santri_id = ?
         ORDER BY tanggal_pengajuan DESC`,
        [req.user.santriId]
      );

      res.json(rows);
    } catch (error) {
      next(error);
    }
  }
);


// Mengajukan pembayaran SPP semester
app.post(
  '/api/pengajuan-pembayaran-spp',
  autentikasiPendaftaran,
  uploadBuktiSPP.single('buktiTransfer'),
  async (req, res, next) => {
    try {
      const santriId = req.user.santriId;
      const { tahunAjaran, semester } = req.body;

      if (!req.file) {
        throw httpError(400, 'Bukti transfer wajib diunggah.');
      }

      if (
        !tahunAjaran ||
        !['Ganjil', 'Genap'].includes(semester)
      ) {
        throw httpError(400, 'Tahun ajaran atau semester tidak valid.');
      }

      await assertSantriNotWaitingList(santriId);
      await validateTahunSpp(tahunAjaran);

      const [santriRows] = await db.execute(
        'SELECT created_at FROM santri WHERE id = ? LIMIT 1',
        [santriId],
      );
      const jumlahBulan = hitungJumlahBulanSpp(
        santriRows[0]?.created_at,
        tahunAjaran,
        semester,
      );

      if (!jumlahBulan) {
        throw httpError(
          409,
          'Belum ada bulan SPP yang dapat ditagihkan pada semester ini.',
        );
      }

      const [pengajuanSebelumnya] = await db.execute(
        `SELECT id, status
         FROM pengajuan_pembayaran_spp
         WHERE santri_id = ?
           AND tahun_ajaran = ?
           AND semester = ?
           AND status IN ('Menunggu Verifikasi', 'Disetujui')
         LIMIT 1`,
        [santriId, tahunAjaran, semester]
      );

      if (pengajuanSebelumnya.length) {
        throw httpError(
          409,
          'Pengajuan semester ini masih menunggu verifikasi atau sudah diterima.'
        );
      }

      const [hasil] = await db.execute(
        `INSERT INTO pengajuan_pembayaran_spp
          (
            santri_id,
            tahun_ajaran,
            semester,
            nominal,
            metode_pembayaran,
            bukti_transfer,
            status
          )
         VALUES (?, ?, ?, ?, 'Transfer Bank', ?, 'Menunggu Verifikasi')`,
        [
          santriId,
          tahunAjaran,
          semester,
          jumlahBulan * NOMINAL_SPP_PER_BULAN,
          req.file.filename
        ]
      );

      res.status(201).json({
        message: 'Pengajuan pembayaran berhasil dikirim.',
        id: hasil.insertId
      });
    } catch (error) {
      if (req.file) {
        fs.unlink(
          path.join(folderUploadSPP, req.file.filename),
          () => {}
        );
      }

      next(error);
    }
  }
);


// Mengunggah ulang bukti pembayaran setelah ditolak
app.put(
  '/api/pengajuan-pembayaran-spp/:id/unggah-ulang',
  autentikasiPendaftaran,
  uploadBuktiSPP.single('buktiTransfer'),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const santriId = req.user.santriId;

      if (!Number.isInteger(id) || id <= 0) {
        throw httpError(400, 'ID pengajuan tidak valid.');
      }

      if (!req.file) {
        throw httpError(400, 'Bukti transfer wajib diunggah.');
      }

      const [rows] = await db.execute(
        `SELECT id, status, bukti_transfer
         FROM pengajuan_pembayaran_spp
         WHERE id = ? AND santri_id = ?
         LIMIT 1`,
        [id, santriId]
      );

      if (!rows.length) {
        throw httpError(404, 'Pengajuan pembayaran tidak ditemukan.');
      }

      if (rows[0].status !== 'Ditolak') {
        throw httpError(
          409,
          'Unggah ulang hanya dapat dilakukan pada pengajuan yang ditolak.'
        );
      }

      await db.execute(
        `UPDATE pengajuan_pembayaran_spp
         SET bukti_transfer = ?,
             status = 'Menunggu Verifikasi',
             catatan_admin = NULL,
             tanggal_pengajuan = CURRENT_TIMESTAMP,
             tanggal_verifikasi = NULL,
             diverifikasi_oleh = NULL
         WHERE id = ? AND santri_id = ?`,
        [
          req.file.filename,
          id,
          santriId
        ]
      );

      if (rows[0].bukti_transfer) {
        fs.unlink(
          path.join(folderUploadSPP, rows[0].bukti_transfer),
          () => {}
        );
      }

      res.json({
        message: 'Bukti pembayaran berhasil diunggah ulang.'
      });
    } catch (error) {
      if (req.file) {
        fs.unlink(
          path.join(folderUploadSPP, req.file.filename),
          () => {}
        );
      }

      next(error);
    }
  }
);



// ======================================================
// PENDAFTARAN SANTRI BARU - WALI SANTRI
// ======================================================

app.post("/api/pendaftaran-santri", autentikasiPendaftaran, async (req, res) => {
  try {
    const {
      namaSantri,
      tempatLahir,
      tanggalLahir,
      sekolah,
      cabangId,
      namaAyah,
      namaIbu,
      nomorHandphone,
      alamatTempatTinggal,
    } = req.body;

    // Validasi data wajib
    const dataWajib = [
      namaSantri,
      tempatLahir,
      tanggalLahir,
      sekolah,
      cabangId,
      namaAyah,
      namaIbu,
      nomorHandphone,
      alamatTempatTinggal,
    ];

    if (dataWajib.some((nilai) => !String(nilai || "").trim())) {
      return res.status(400).json({
        error: "Semua data pendaftaran wajib diisi.",
      });
    }

    // Validasi cabang
    const [cabang] = await db.query(
      "SELECT id FROM cabang WHERE id = ? LIMIT 1",
      [cabangId]
    );

    if (cabang.length === 0) {
      return res.status(400).json({
        error: "Cabang yang dipilih tidak ditemukan.",
      });
    }

    // Simpan pendaftaran
    const { randomUUID } = require("crypto");
    const idPendaftaran = randomUUID();

    await db.query(
      `INSERT INTO pendaftaran_santri (
        id,
        wali_id,
        cabang_id,
        nama_santri,
        tempat_lahir,
        tanggal_lahir,
        sekolah,
        nama_ayah,
        nama_ibu,
        nomor_handphone,
        alamat_tempat_tinggal,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Menunggu')`,
      [
        idPendaftaran,
        req.user.id,
        cabangId,
        namaSantri.trim(),
        tempatLahir.trim(),
        tanggalLahir,
        sekolah.trim(),
        req.user.nama.trim(),
        namaIbu.trim(),
        nomorHandphone.trim(),
        alamatTempatTinggal.trim(),
      ]
    );

    return res.status(201).json({
      message: "Pendaftaran berhasil dikirim dan menunggu verifikasi Admin.",
      data: {
        id: idPendaftaran,
        status: "Menunggu",
      },
    });
  } catch (error) {
    console.error("Gagal menyimpan pendaftaran santri:", error);

    return res.status(500).json({
      error: "Terjadi kesalahan saat menyimpan pendaftaran santri.",
    });
  }
});


// ======================================================
// RIWAYAT PENDAFTARAN SANTRI - WALI SANTRI
// ======================================================

app.get(
  "/api/pendaftaran-santri/saya",
  autentikasiPendaftaran,
  async (req, res) => {
    try {
      const [dataPendaftaran] = await db.query(
        `SELECT
          ps.id,
          ps.nama_santri AS namaSantri,
          ps.tempat_lahir AS tempatLahir,
          ps.tanggal_lahir AS tanggalLahir,
          ps.sekolah,
          ps.cabang_id AS cabangId,
          c.nama AS namaCabang,
          ps.nama_ayah AS namaAyah,
          ps.nama_ibu AS namaIbu,
          ps.nomor_handphone AS nomorHandphone,
          ps.alamat_tempat_tinggal AS alamatTempatTinggal,
          ps.status,
          ps.tanggal_daftar AS tanggalDaftar
        FROM pendaftaran_santri ps
        LEFT JOIN cabang c ON c.id = ps.cabang_id
        WHERE ps.wali_id = ?
        ORDER BY ps.tanggal_daftar DESC`,
        [req.user.id]
      );

      return res.status(200).json({
        message: "Riwayat pendaftaran berhasil diambil.",
        data: dataPendaftaran,
      });
    } catch (error) {
      console.error("Gagal mengambil riwayat pendaftaran:", error);

      return res.status(500).json({
        error: "Terjadi kesalahan saat mengambil riwayat pendaftaran.",
      });
    }
  }
);


// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  // HANDLING ERROR UPLOAD BUKTI TRANSFER SPP
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: 'Ukuran bukti transfer maksimal 5 MB.',
      });
    }

    return res.status(400).json({
      error: 'Upload bukti transfer gagal.',
    });
  }

  if (
    error.message ===
    'Bukti transfer harus berupa gambar JPG, PNG, atau WEBP.'
  ) {
    return res.status(400).json({
      error: error.message,
    });
  }

  if (error.code === 'ER_DUP_ENTRY') {
    if (req.path.startsWith('/api/progres-belajar')) {
      return res.status(409).json({
        error: 'ID progres belajar sudah digunakan.',
      });
    }

    return res.status(409).json({
      error: 'NIS santri sudah digunakan.',
    });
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
    return res.status(error.status).json({
      error: error.message,
    });
  }

  console.error('API request failed:', error);

  return res.status(500).json({
    error: 'Terjadi kesalahan saat memproses permintaan.',
  });
});

// ======================================================
// DATABASE CONNECTION DAN SERVER
// ======================================================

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
