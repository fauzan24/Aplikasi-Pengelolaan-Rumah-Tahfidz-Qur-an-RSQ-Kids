ALTER TABLE kelas
  MODIFY waktu ENUM('Pagi', 'Sore', 'Malam') NOT NULL;

ALTER TABLE santri
  MODIFY kelas ENUM('Pagi', 'Sore', 'Malam') NOT NULL DEFAULT 'Pagi',
  ADD COLUMN kelas_id INT NULL AFTER kelas;

ALTER TABLE kelas
  ADD UNIQUE KEY uq_kelas_id_cabang (id, cabang_id);

ALTER TABLE santri
  ADD KEY idx_santri_kelas_cabang (kelas_id, cabang_id),
  ADD CONSTRAINT fk_santri_kelas_cabang
    FOREIGN KEY (kelas_id, cabang_id) REFERENCES kelas(id, cabang_id)
    ON DELETE RESTRICT
    ON UPDATE RESTRICT;
