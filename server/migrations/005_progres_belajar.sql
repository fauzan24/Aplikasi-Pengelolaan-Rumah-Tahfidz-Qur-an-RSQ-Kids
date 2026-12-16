USE db_tahfidz_rsq;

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
