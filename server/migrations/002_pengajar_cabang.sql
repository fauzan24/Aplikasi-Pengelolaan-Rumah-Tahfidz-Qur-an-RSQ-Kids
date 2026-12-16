USE db_tahfidz_rsq;

ALTER TABLE pengajar
  ADD COLUMN cabang_id INT NULL AFTER no_hp,
  ADD CONSTRAINT fk_pengajar_cabang
    FOREIGN KEY (cabang_id) REFERENCES cabang(id)
    ON DELETE RESTRICT;
