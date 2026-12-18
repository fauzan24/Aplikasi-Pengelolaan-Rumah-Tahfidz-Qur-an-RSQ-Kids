CREATE DATABASE IF NOT EXISTS db_tahfidz_rsq
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_tahfidz_rsq;

-- 1. Cabang operasional
CREATE TABLE IF NOT EXISTS cabang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  alamat VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Master santri (mengacu pada DataSantri.jsx & server/index.js)
CREATE TABLE IF NOT EXISTS santri (
  id VARCHAR(20) PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  tempat_lahir VARCHAR(100) NULL,
  tanggal_lahir DATE NULL,
  sekolah VARCHAR(150) NULL,
  kelas ENUM('Pagi', 'Sore', 'Malam') NOT NULL DEFAULT 'Pagi',
  kelas_id INT NULL,
  status ENUM('Aktif', 'Waiting list', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
  nama_ayah VARCHAR(100) NULL,
  nama_ibu VARCHAR(100) NULL,
  kontak VARCHAR(20) NULL,
  alamat TEXT NULL,
  cabang_id INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_santri_cabang
    FOREIGN KEY (cabang_id) REFERENCES cabang(id)
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 2. Akun pengguna & profil (mengacu pada akunDummy.js & halaman Profil*)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(20) PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'pengajar', 'walisantri') NOT NULL,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NULL,
  telepon VARCHAR(20) NULL,
  jabatan VARCHAR(100) NULL,
  alamat TEXT NULL,
  hubungan VARCHAR(50) NULL,
  santri_id VARCHAR(20) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_santri
    FOREIGN KEY (santri_id) REFERENCES santri(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- 3. Data pengajar (dikelola melalui API admin)
CREATE TABLE IF NOT EXISTS pengajar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(20) NULL UNIQUE,
  kode_pengajar VARCHAR(20) NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  jabatan ENUM('Pagi', 'Sore') NOT NULL DEFAULT 'Pagi',
  no_hp VARCHAR(20) NOT NULL,
  cabang_id INT NULL,
  bidang VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pengajar_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_pengajar_cabang
    FOREIGN KEY (cabang_id) REFERENCES cabang(id)
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 4. Daftar kelas (mengacu pada DaftarKelas.jsx & KelasDiampu.jsx)
CREATE TABLE IF NOT EXISTS kelas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  waktu ENUM('Pagi', 'Sore', 'Malam') NOT NULL,
  cabang_id INT NULL,
  pengajar_id INT NULL,
  jadwal VARCHAR(100) NOT NULL,
  ruangan VARCHAR(100) NOT NULL,
  CONSTRAINT fk_kelas_cabang
    FOREIGN KEY (cabang_id) REFERENCES cabang(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_kelas_pengajar
    FOREIGN KEY (pengajar_id) REFERENCES pengajar(id)
    ON DELETE SET NULL,
  UNIQUE KEY uq_kelas_id_cabang (id, cabang_id)
) ENGINE=InnoDB;

ALTER TABLE santri
  ADD KEY idx_santri_kelas_cabang (kelas_id, cabang_id),
  ADD CONSTRAINT fk_santri_kelas_cabang
    FOREIGN KEY (kelas_id, cabang_id) REFERENCES kelas(id, cabang_id)
    ON DELETE RESTRICT
    ON UPDATE RESTRICT;

-- 5. Pendaftaran santri baru oleh wali (mengacu pada PendaftaranWalisantri.jsx)
CREATE TABLE IF NOT EXISTS pendaftaran_santri (
  id VARCHAR(36) PRIMARY KEY,
  wali_id VARCHAR(20) NULL,
  nama_santri VARCHAR(100) NOT NULL,
  tempat_lahir VARCHAR(100) NOT NULL,
  tanggal_lahir DATE NOT NULL,
  sekolah VARCHAR(150) NOT NULL,
  nama_ayah VARCHAR(100) NOT NULL,
  nama_ibu VARCHAR(100) NOT NULL,
  nomor_handphone VARCHAR(20) NOT NULL,
  alamat_tempat_tinggal TEXT NOT NULL,
  status ENUM('Menunggu', 'Diterima', 'Ditolak') NOT NULL DEFAULT 'Menunggu',
  tanggal_daftar DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pendaftaran_wali
    FOREIGN KEY (wali_id) REFERENCES users(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- 6. Nilai semester santri (mengacu pada NilaiContext.jsx & InputNilai.jsx)
CREATE TABLE IF NOT EXISTS nilai_santri (
  id INT AUTO_INCREMENT PRIMARY KEY,
  santri_id VARCHAR(20) NOT NULL,
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  bacaan TINYINT UNSIGNED NULL,
  doa TINYINT UNSIGNED NULL,
  tahfidz TINYINT UNSIGNED NULL,
  hadits TINYINT UNSIGNED NULL,
  adab TINYINT UNSIGNED NULL,
  UNIQUE KEY uq_nilai_periode (santri_id, tahun_ajaran, semester),
  CONSTRAINT fk_nilai_santri
    FOREIGN KEY (santri_id) REFERENCES santri(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS absensi_santri (
  santri_id VARCHAR(20) NOT NULL,
  tanggal DATE NOT NULL,
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  status ENUM('Hadir', 'Sakit', 'Izin', 'Alfa') NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (santri_id, tanggal),
  INDEX idx_absensi_periode_tanggal (tahun_ajaran, semester, tanggal),
  CONSTRAINT fk_absensi_santri
    FOREIGN KEY (santri_id) REFERENCES santri(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7a. Progres belajar: Lembar Nilai Tilawah Al-Qur'an
CREATE TABLE IF NOT EXISTS progres_tilawah (
  id VARCHAR(64) PRIMARY KEY,
  santri_id VARCHAR(20) NOT NULL,
  tanggal DATE NOT NULL,
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  hal VARCHAR(30) NOT NULL,
  surah VARCHAR(100) NOT NULL,
  ayat VARCHAR(50) NOT NULL,
  nilai VARCHAR(20) NOT NULL,
  kesalahan VARCHAR(50) NULL,
  keterangan VARCHAR(150) NULL,
  paraf_pengajar VARCHAR(100) NULL,
  catatan TEXT NULL,
  dibuat_oleh VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tilawah_santri_periode (santri_id, tahun_ajaran, semester),
  CONSTRAINT fk_tilawah_santri
    FOREIGN KEY (santri_id) REFERENCES santri(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7b. Progres belajar: Lembar Setoran Hafalan Al-Qur'an
CREATE TABLE IF NOT EXISTS progres_hafalan_quran (
  id VARCHAR(64) PRIMARY KEY,
  santri_id VARCHAR(20) NOT NULL,
  tanggal DATE NOT NULL,
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  hal VARCHAR(30) NOT NULL,
  surah VARCHAR(100) NOT NULL,
  ayat VARCHAR(50) NOT NULL,
  nilai VARCHAR(20) NOT NULL,
  kesalahan VARCHAR(50) NULL,
  keterangan VARCHAR(150) NULL,
  paraf_pengajar VARCHAR(100) NULL,
  catatan TEXT NULL,
  dibuat_oleh VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_hafalan_quran_santri_periode (santri_id, tahun_ajaran, semester),
  CONSTRAINT fk_hafalan_quran_santri
    FOREIGN KEY (santri_id) REFERENCES santri(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7c. Progres belajar: Lembar Setoran Hafalan Do'a
CREATE TABLE IF NOT EXISTS progres_hafalan_doa (
  id VARCHAR(64) PRIMARY KEY,
  santri_id VARCHAR(20) NOT NULL,
  tanggal DATE NOT NULL,
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  nama_doa VARCHAR(150) NOT NULL,
  penilaian_doa ENUM('B.L.', 'L', 'L.D.A') NOT NULL DEFAULT 'B.L.',
  paraf_pengajar VARCHAR(100) NULL,
  catatan TEXT NULL,
  dibuat_oleh VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_hafalan_doa_santri_periode (santri_id, tahun_ajaran, semester),
  CONSTRAINT fk_hafalan_doa_santri
    FOREIGN KEY (santri_id) REFERENCES santri(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7d. Progres belajar: Lembar Penilaian Hadist
CREATE TABLE IF NOT EXISTS progres_hafalan_hadist (
  id VARCHAR(64) PRIMARY KEY,
  santri_id VARCHAR(20) NOT NULL,
  tanggal DATE NOT NULL,
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  nama_hadist VARCHAR(150) NOT NULL,
  penilaian_hadist ENUM('B.L', 'L', 'L.D.A.P') NOT NULL DEFAULT 'B.L',
  catatan TEXT NULL,
  dibuat_oleh VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_hafalan_hadist_santri_periode (santri_id, tahun_ajaran, semester),
  CONSTRAINT fk_hafalan_hadist_santri
    FOREIGN KEY (santri_id) REFERENCES santri(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pengaturan_akademik (
  id TINYINT UNSIGNED PRIMARY KEY,
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_pengaturan_akademik_id CHECK (id = 1)
) ENGINE=InnoDB;

INSERT IGNORE INTO pengaturan_akademik (id, tahun_ajaran, semester)
SELECT
  1,
  CONCAT(
    IF(MONTH(CURDATE()) >= 7, YEAR(CURDATE()), YEAR(CURDATE()) - 1),
    '/',
    IF(MONTH(CURDATE()) >= 7, YEAR(CURDATE()) + 1, YEAR(CURDATE()))
  ),
  IF(MONTH(CURDATE()) >= 7, 'Ganjil', 'Genap');

CREATE TABLE IF NOT EXISTS arsip_tahun_ajaran (
  tahun_ajaran VARCHAR(9) PRIMARY KEY,
  diarsipkan_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS arsip_periode_akademik (
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  diarsipkan_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (tahun_ajaran, semester)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pembayaran_spp (
  santri_id VARCHAR(20) NOT NULL,
  tahun_ajaran VARCHAR(9) NOT NULL,
  bulan TINYINT UNSIGNED NOT NULL,
  lunas BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (santri_id, tahun_ajaran, bulan),
  CONSTRAINT chk_pembayaran_spp_bulan CHECK (bulan BETWEEN 1 AND 12),
  CONSTRAINT fk_pembayaran_spp_santri
    FOREIGN KEY (santri_id) REFERENCES santri(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. Header raport santri (mengacu pada RaportContext.jsx & RaportPage.jsx)
CREATE TABLE IF NOT EXISTS raport (
  id INT AUTO_INCREMENT PRIMARY KEY,
  santri_id VARCHAR(20) NOT NULL,
  pengajar_nama VARCHAR(100) NOT NULL,
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  UNIQUE KEY uq_raport_periode (santri_id, tahun_ajaran, semester),
  CONSTRAINT fk_raport_santri
    FOREIGN KEY (santri_id) REFERENCES santri(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. Detail nilai per aspek pada raport
CREATE TABLE IF NOT EXISTS raport_detail (
  id INT AUTO_INCREMENT PRIMARY KEY,
  raport_id INT NOT NULL,
  pelajaran VARCHAR(100) NOT NULL,
  nilai TINYINT UNSIGNED NOT NULL,
  predikat CHAR(1) NOT NULL,
  catatan TEXT NULL,
  CONSTRAINT fk_raport_detail_header
    FOREIGN KEY (raport_id) REFERENCES raport(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS raport_catatan (
  raport_id INT NOT NULL,
  aspek ENUM('bacaan', 'doa', 'tahfidz', 'hadits', 'adab') NOT NULL,
  catatan TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (raport_id, aspek),
  CONSTRAINT fk_raport_catatan_header
    FOREIGN KEY (raport_id) REFERENCES raport(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- =========================
-- Data awal sesuai frontend
-- =========================

INSERT INTO santri (id, nama, tempat_lahir, tanggal_lahir, sekolah, kelas, status, nama_ayah, nama_ibu, kontak, alamat) VALUES
('RSQ001', 'Jauza Askana', 'Bandung', '2017-03-12', 'SD Islam Al-Azhar', 'Pagi', 'Aktif', 'Hendra Saputra', 'Siti Aminah', '0812-3456-7890', 'Jl. Melati No. 12, Bandung'),
('RSQ002', 'Dinda Azzahra', 'Bandung', '2018-07-24', 'SDIT Insan Teladan', 'Sore', 'Aktif', 'Rizki Rahman', 'Rahmawati', '0813-4567-8901', 'Jl. Cempaka No. 8, Bandung'),
('RSQ003', 'Raffa Fadilla', 'Cimahi', '2016-11-05', 'SD Negeri Cibabat', 'Pagi', 'Waiting list', 'Faisal Hidayat', 'Nur Hasanah', '0814-5678-9012', 'Jl. Karya Bakti No. 5, Cimahi'),
('RSQ004', 'Dede Ridho', 'Bandung', '2017-01-19', 'SD Muhammadiyah 7', 'Pagi', 'Aktif', 'Ridwan Kamil', 'Dewi Lestari', '0815-6789-0123', 'Jl. Sukamaju No. 21, Bandung'),
('RSQ005', 'Kalila Haura', 'Sumedang', '2018-09-30', 'SDIT Al-Fitrah', 'Sore', 'Aktif', 'Fajar Nugraha', 'Nurul Hidayah', '0816-7890-1234', 'Jl. Anggrek No. 4, Sumedang'),
('RSQ006', 'Fauzan Najib Ali', NULL, NULL, NULL, 'Pagi', 'Aktif', 'Bapak Ahmad', NULL, NULL, NULL),
('RSQ007', 'Muhammad Fikri', NULL, NULL, NULL, 'Pagi', 'Aktif', NULL, NULL, NULL, NULL),
('RSQ008', 'Aisyah Putri', NULL, NULL, NULL, 'Sore', 'Aktif', NULL, NULL, NULL, NULL),
('RSQ009', 'Ahmad Rizky', NULL, NULL, NULL, 'Sore', 'Aktif', NULL, NULL, NULL, NULL),
('RSQ010', 'Zahra Nabila', NULL, NULL, NULL, 'Sore', 'Aktif', NULL, NULL, NULL, NULL);

-- shortcut: password demo disimpan plain teks sesuai akunDummy.js, ganti ke bcrypt hash saat endpoint auth dibuat
INSERT INTO users (id, username, password, role, nama, email, telepon, jabatan, alamat, hubungan, santri_id) VALUES
('ADM001', 'admin', 'admin123', 'admin', 'Administrator', 'admin@rsqkids.com', '081234567890', 'Administrator', NULL, NULL, NULL),
('PGJ001', 'pengajar', 'pengajar123', 'pengajar', 'Ustadzah Aisyah', 'Aisyah@gmail.com', '0824352427', NULL, NULL, NULL, NULL),
('WALI001', 'wali', 'wali123', 'walisantri', 'Bapak Ahmad', 'ahmad@gmail.com', '082534262725', NULL, 'Batam, Kepulauan Riau', 'Orang Tua', 'RSQ006');

INSERT INTO pengajar (id, user_id, kode_pengajar, nama, jabatan, no_hp, bidang) VALUES
(1, NULL, NULL, 'Ust. Ahmad', 'Pagi', '08536342239', 'Tahfidz Al-Qur''an'),
(2, NULL, NULL, 'Ust. Fatimah', 'Pagi', '08635426235', 'Tahfidz Al-Qur''an'),
(3, NULL, NULL, 'Ust. Hasan', 'Sore', '08356324373', 'Tahfidz Al-Qur''an'),
(4, 'PGJ001', 'PGJ-001', 'Ust. Aisyah', 'Sore', '08532352632', 'Tahfidz Al-Qur''an');

INSERT INTO kelas (id, nama, waktu, pengajar_id, jadwal, ruangan) VALUES
(1, 'Kelas Pagi', 'Pagi', 1, 'Senin - Kamis, 08.00 - 10.00', 'Ruang Abu Bakar'),
(2, 'Kelas Sore', 'Sore', 3, 'Senin - Kamis, 13.00 - 15.00', 'Ruang Umar bin Khattab');

INSERT INTO nilai_santri (santri_id, tahun_ajaran, semester, bacaan, doa, tahfidz, hadits, adab) VALUES
('RSQ001', '2026/2027', 'Ganjil', 90, 88, NULL, 88, 89),
('RSQ002', '2026/2027', 'Ganjil', 90, 87, 89, 88, 90),
('RSQ003', '2026/2027', 'Ganjil', 88, NULL, 87, 88, 90),
('RSQ004', '2026/2027', 'Ganjil', 88, 89, 88, 87, 90),
('RSQ005', '2026/2027', 'Ganjil', 90, 88, 89, 88, 89),
('RSQ006', '2026/2027', 'Ganjil', 90, 90, 90, 88, 89),
('RSQ007', '2026/2027', 'Ganjil', 89, 88, 90, 88, 86),
('RSQ008', '2026/2027', 'Ganjil', 88, 90, 87, 89, 90),
('RSQ009', '2026/2027', 'Ganjil', 85, 88, 90, 87, 89),
('RSQ010', '2026/2027', 'Ganjil', 92, 90, 91, 88, 90);

INSERT INTO progres_tilawah (
  id, santri_id, tanggal, tahun_ajaran, semester, hal, surah, ayat, nilai, kesalahan, keterangan, paraf_pengajar, catatan, dibuat_oleh
) VALUES
('RSQ001-tilawah-1', 'RSQ001', '2026-04-05', '2025/2026', 'Genap', '1', 'Al-Fatihah', '1-7', '90', NULL, NULL, 'Ust. Aisyah', 'Bacaan lancar dan makhraj semakin jelas.', 'Pengajar'),
('RSQ006-tilawah-demo-1', 'RSQ006', '2026-10-27', '2026/2027', 'Ganjil', '1', 'Al-Fatihah', '1-7', '90', NULL, NULL, 'Ust. Aisyah', 'Bacaan lancar, tajwid dan makhraj sudah baik.', 'Pengajar');

INSERT INTO progres_hafalan_quran (
  id, santri_id, tanggal, tahun_ajaran, semester, hal, surah, ayat, nilai, kesalahan, keterangan, paraf_pengajar, catatan, dibuat_oleh
) VALUES
('RSQ001-hafalan-quran-1', 'RSQ001', '2026-04-13', '2025/2026', 'Genap', '2', 'An-Nas', '1-6', 'Lancar', NULL, NULL, 'Ust. Aisyah', 'Setoran lancar, lanjutkan murojaah mandiri.', 'Pengajar'),
('RSQ006-hafalan-quran-demo-1', 'RSQ006', '2026-10-28', '2026/2027', 'Ganjil', '2', 'An-Nas', '1-6', 'Lancar', NULL, NULL, 'Ust. Aisyah', 'Setoran lancar. Tetap rutin murojaah di rumah.', 'Pengajar');

INSERT INTO progres_hafalan_doa (
  id, santri_id, tanggal, tahun_ajaran, semester, nama_doa, penilaian_doa, paraf_pengajar, catatan, dibuat_oleh
) VALUES
('RSQ001-hafalan-doa-1', 'RSQ001', '2026-04-15', '2025/2026', 'Genap', 'Doa sebelum makan', 'L', 'Ust. Aisyah', 'Hafalan sudah lancar dan pelafalan jelas.', 'Pengajar'),
('RSQ006-hafalan-doa-demo-1', 'RSQ006', '2026-10-29', '2026/2027', 'Ganjil', 'Doa sebelum makan', 'L.D.A', 'Ust. Aisyah', 'Hafalan lancar dan sudah dapat menyebutkan artinya.', 'Pengajar');

INSERT INTO progres_hafalan_hadist (
  id, santri_id, tanggal, tahun_ajaran, semester, nama_hadist, penilaian_hadist, catatan, dibuat_oleh
) VALUES
('RSQ006-hafalan-hadist-demo-1', 'RSQ006', '2026-10-30', '2026/2027', 'Ganjil', 'Hadist kebersihan', 'L', 'Lafal hadist sudah lancar. Perlu mengulang arti dan perawi.', 'Pengajar');

INSERT INTO raport (id, santri_id, pengajar_nama, tahun_ajaran, semester) VALUES
(1, 'RSQ006', 'Ustadzah Aisyah', '2026/2027', 'Ganjil');

INSERT INTO raport_detail (raport_id, pelajaran, nilai, predikat, catatan) VALUES
(1, 'Bacaan Iqro / Al-Qur''an', 90, 'A', 'Bacaan lancar dengan makhraj yang semakin baik.'),
(1, 'Hafalan Doa Harian', 90, 'A', 'Hafalan doa lancar dan pelafalan jelas.'),
(1, 'Hafalan Surat Pendek (Tahfidz)', 90, 'A', 'Setoran surah pendek baik, terus tingkatkan murojaah.'),
(1, 'Hafalan Hadits Pilihan', 88, 'B', 'Hafalan hadits lancar, perlu mengulang arti dan perawi.'),
(1, 'Adab dan Kedisiplinan', 89, 'B', 'Menunjukkan sikap santun dan disiplin saat belajar.');

INSERT INTO raport_catatan (raport_id, aspek, catatan)
SELECT
  raport_id,
  CASE pelajaran
    WHEN 'Bacaan Iqro / Al-Qur''an' THEN 'bacaan'
    WHEN 'Hafalan Doa Harian' THEN 'doa'
    WHEN 'Hafalan Surat Pendek (Tahfidz)' THEN 'tahfidz'
    WHEN 'Hafalan Hadits Pilihan' THEN 'hadits'
    WHEN 'Adab dan Kedisiplinan' THEN 'adab'
  END,
  catatan
FROM raport_detail
WHERE catatan IS NOT NULL
  AND pelajaran IN (
    'Bacaan Iqro / Al-Qur''an',
    'Hafalan Doa Harian',
    'Hafalan Surat Pendek (Tahfidz)',
    'Hafalan Hadits Pilihan',
    'Adab dan Kedisiplinan'
  );
