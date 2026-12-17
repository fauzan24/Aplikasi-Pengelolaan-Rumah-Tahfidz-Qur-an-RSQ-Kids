USE db_tahfidz_rsq;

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

INSERT IGNORE INTO raport_catatan (raport_id, aspek, catatan)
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
