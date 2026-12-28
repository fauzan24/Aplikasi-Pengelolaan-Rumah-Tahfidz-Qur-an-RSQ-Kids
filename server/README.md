# Server and database

The API uses MySQL. Copy `.env.example` to `.env`, then set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` as needed before running `npm start` in this directory. Never commit `.env`.

For an existing database created before branch support, run `migrations/001_cabang.sql` once. Then run `migrations/002_pengajar_cabang.sql` once to add the teacher-to-branch relation. Existing santri, classes, and teachers remain in place; records without a branch remain unassigned until updated from the admin pages. A branch cannot be deleted while a santri, teacher, or class still references it.

Teacher management uses `GET`, `POST`, `PUT`, and `DELETE` on `/api/pengajar`. New and updated teachers must reference an existing branch.

Run `migrations/003_santri_kelas_cabang.sql` once on an existing database after the earlier migrations. It adds the santri-to-class relationship, supports evening classes, and leaves existing santri unassigned so an administrator can choose the correct class. The same relationship is included in `db_tahfidz_rsq.sql` for new databases.

Run `migrations/004_pengajar_kelas_opsional.sql` once on an existing database to allow classes without an assigned teacher.

Class management uses `GET`, `POST`, `PUT`, and `DELETE` on `/api/kelas`. New and updated classes must reference an existing branch; teacher assignment is optional. Santri can only be assigned to a class in their selected branch. A class cannot be deleted or moved to another branch while santri are assigned to it.

Semester scores use `GET /api/nilai`, `POST /api/nilai/periode` to prepare a period for registered santri, and `PUT /api/nilai/periode` to save score changes. Saving also creates period rows for newly registered santri. Each score is an integer from 0 to 100 or `null` when not entered. The `nilai_santri` table is defined in `db_tahfidz_rsq.sql`.

Progress records use `GET` and `POST /api/progres-belajar`, plus `PUT` and `DELETE /api/progres-belajar/:jenis/:id`. Each record is linked to an existing santri and stored in the table for its progress type. Run `migrations/005_progres_belajar.sql` once on an existing database; new databases include the same tables in `db_tahfidz_rsq.sql`.

Academic-period settings use `GET` and `PUT /api/periode-akademik`. Administrators can select periods in either direction; moving backward archives the periods being left while keeping the selected period editable if it was not already archived. An archived period stays read-only when merely selected, but the settings page can explicitly reopen one with `bukaKembali: true`; other semesters in that year remain archived. Run `migrations/006_periode_akademik_spp.sql` once on an existing database after migrations 001–005. It initializes the active period, archives older years and semesters with existing academic records, moves legacy calendar-year SPP payments to academic years, and keeps the original SPP table as `pembayaran_spp_kalender_legacy`. Back up the database before running it. If migration 006 was already applied before semester archives were added, run `migrations/007_archived_academic_periods.sql` afterward to create and seed the semester archive table. New databases include the current schema in `db_tahfidz_rsq.sql`. SPP records use `GET` and `PUT /api/pembayaran-spp`; only an unarchived active academic year can be changed.

Raport scores are read directly from `nilai_santri`; missing development notes are generated from each score grade, while saved notes remain customizable. Notes are stored separately. Run `migrations/008_raport_catatan.sql` on existing databases after the academic-period migrations. It creates the report-note table and copies existing notes from `raport_detail`.

Attendance uses `GET /api/absensi?tahunAjaran=YYYY/YYYY&semester=Ganjil|Genap` to read active santri records, and `PUT /api/absensi` to save a status for a date. A student can have one status per date, and saving again updates that date. Only the active academic period can be changed. Run `migrations/009_absensi_santri.sql` on existing databases; new databases include the table in `db_tahfidz_rsq.sql`.

Wali Santri accounts can register through `POST /api/register/walisantri` before registering a student. Run `migrations/010_walisantri_registration.sql` on legacy databases so the `kontak`, `walisantri`, and `santri.walisantri_id` fields used by the registration flow exist.

The API listens on port `5000` by default. Set `FRONTEND_ORIGIN` to one or more comma-separated origins if the frontend is served from a different origin. In non-production mode, localhost and 127.0.0.1 development origins are also allowed.
