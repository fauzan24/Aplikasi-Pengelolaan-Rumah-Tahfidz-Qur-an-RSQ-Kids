USE db_tahfidz_rsq;

CREATE TABLE IF NOT EXISTS arsip_periode_akademik (
  tahun_ajaran VARCHAR(9) NOT NULL,
  semester ENUM('Ganjil', 'Genap') NOT NULL,
  diarsipkan_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (tahun_ajaran, semester)
) ENGINE=InnoDB;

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
