USE db_tahfidz_rsq;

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
