USE db_tahfidz_rsq;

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

RENAME TABLE pembayaran_spp TO pembayaran_spp_kalender_legacy;

CREATE TABLE pembayaran_spp (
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

INSERT INTO pembayaran_spp (santri_id, tahun_ajaran, bulan, lunas)
SELECT
  santri_id,
  CONCAT(
    IF(bulan >= 7, tahun, tahun - 1),
    '/',
    IF(bulan >= 7, tahun + 1, tahun)
  ),
  bulan,
  TRUE
FROM pembayaran_spp_kalender_legacy
WHERE status = 'Lunas';

INSERT IGNORE INTO arsip_tahun_ajaran (tahun_ajaran)
SELECT DISTINCT periode.tahun_ajaran
FROM (
  SELECT tahun_ajaran FROM nilai_santri
  UNION
  SELECT tahun_ajaran FROM progres_tilawah
  UNION
  SELECT tahun_ajaran FROM progres_hafalan_quran
  UNION
  SELECT tahun_ajaran FROM progres_hafalan_doa
  UNION
  SELECT tahun_ajaran FROM progres_hafalan_hadist
  UNION
  SELECT tahun_ajaran FROM raport
  UNION
  SELECT tahun_ajaran FROM pembayaran_spp
  UNION
  SELECT CONCAT(
    IF(bulan >= 7, tahun, tahun - 1),
    '/',
    IF(bulan >= 7, tahun + 1, tahun)
  ) AS tahun_ajaran
  FROM pembayaran_spp_kalender_legacy
) AS periode
JOIN pengaturan_akademik aktif ON aktif.id = 1
WHERE CAST(SUBSTRING_INDEX(periode.tahun_ajaran, '/', 1) AS UNSIGNED)
  < CAST(SUBSTRING_INDEX(aktif.tahun_ajaran, '/', 1) AS UNSIGNED);

INSERT IGNORE INTO arsip_periode_akademik (tahun_ajaran, semester)
SELECT DISTINCT periode.tahun_ajaran, periode.semester
FROM (
  SELECT tahun_ajaran, semester FROM nilai_santri
  UNION
  SELECT tahun_ajaran, semester FROM progres_tilawah
  UNION
  SELECT tahun_ajaran, semester FROM progres_hafalan_quran
  UNION
  SELECT tahun_ajaran, semester FROM progres_hafalan_doa
  UNION
  SELECT tahun_ajaran, semester FROM progres_hafalan_hadist
  UNION
  SELECT tahun_ajaran, semester FROM raport
) AS periode
JOIN pengaturan_akademik aktif ON aktif.id = 1
WHERE periode.tahun_ajaran <> aktif.tahun_ajaran
   OR periode.semester <> aktif.semester;
