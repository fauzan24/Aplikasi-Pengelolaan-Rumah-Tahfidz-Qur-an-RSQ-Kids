USE db_tahfidz_rsq;

-- Menyamakan kolom kontak yang dipakai API dengan database lama.
SET @kolom_kontak_ada = (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'users'
    AND column_name = 'kontak'
);

SET @tambah_kontak = IF(
  @kolom_kontak_ada = 0,
  'ALTER TABLE users ADD COLUMN kontak VARCHAR(20) NULL AFTER email',
  'SELECT 1'
);

PREPARE tambah_kontak_stmt FROM @tambah_kontak;
EXECUTE tambah_kontak_stmt;
DEALLOCATE PREPARE tambah_kontak_stmt;

SET @kolom_telepon_ada = (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'users'
    AND column_name = 'telepon'
);

SET @salin_kontak = IF(
  @kolom_telepon_ada > 0,
  'UPDATE users SET kontak = telepon WHERE (kontak IS NULL OR kontak = '''') AND telepon IS NOT NULL',
  'SELECT 1'
);

PREPARE salin_kontak_stmt FROM @salin_kontak;
EXECUTE salin_kontak_stmt;
DEALLOCATE PREPARE salin_kontak_stmt;

-- Profil wali dibuat saat registrasi, sebelum wali memiliki santri aktif.
CREATE TABLE IF NOT EXISTS walisantri (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(20) NOT NULL UNIQUE,
  hubungan VARCHAR(50) NOT NULL DEFAULT 'Orang Tua',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_walisantri_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- Melengkapi tabel lama yang sudah pernah dibuat tanpa kolom hubungan.
SET @kolom_hubungan_ada = (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'walisantri'
    AND column_name = 'hubungan'
);

SET @tambah_hubungan = IF(
  @kolom_hubungan_ada = 0,
  'ALTER TABLE walisantri ADD COLUMN hubungan VARCHAR(50) NOT NULL DEFAULT ''Orang Tua''',
  'SELECT 1'
);

PREPARE tambah_hubungan_stmt FROM @tambah_hubungan;
EXECUTE tambah_hubungan_stmt;
DEALLOCATE PREPARE tambah_hubungan_stmt;

-- Relasi ini diisi saat Admin menerima pendaftaran santri.
SET @kolom_walisantri_id_ada = (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'santri'
    AND column_name = 'walisantri_id'
);

SET @tambah_walisantri_id = IF(
  @kolom_walisantri_id_ada = 0,
  'ALTER TABLE santri ADD COLUMN walisantri_id INT NULL AFTER cabang_id',
  'SELECT 1'
);

PREPARE tambah_walisantri_id_stmt FROM @tambah_walisantri_id;
EXECUTE tambah_walisantri_id_stmt;
DEALLOCATE PREPARE tambah_walisantri_id_stmt;
