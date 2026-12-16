# Server and database

The API uses MySQL. Copy `.env.example` to `.env`, then set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` as needed before running `npm start` in this directory. Never commit `.env`.

For an existing database created before branch support, run `migrations/001_cabang.sql` once. Then run `migrations/002_pengajar_cabang.sql` once to add the teacher-to-branch relation. Existing santri, classes, and teachers remain in place; records without a branch remain unassigned until updated from the admin pages. A branch cannot be deleted while a santri, teacher, or class still references it.

Teacher management uses `GET`, `POST`, `PUT`, and `DELETE` on `/api/pengajar`. New and updated teachers must reference an existing branch.

Run `migrations/003_santri_kelas_cabang.sql` once on an existing database after the earlier migrations. It adds the santri-to-class relationship, supports evening classes, and leaves existing santri unassigned so an administrator can choose the correct class. The same relationship is included in `db_tahfidz_rsq.sql` for new databases.

Run `migrations/004_pengajar_kelas_opsional.sql` once on an existing database to allow classes without an assigned teacher.

Class management uses `GET`, `POST`, `PUT`, and `DELETE` on `/api/kelas`. New and updated classes must reference an existing branch; teacher assignment is optional. Santri can only be assigned to a class in their selected branch. A class cannot be deleted or moved to another branch while santri are assigned to it.

Semester scores use `GET /api/nilai`, `POST /api/nilai/periode` to prepare a period for registered santri, and `PUT /api/nilai/periode` to save score changes. Saving also creates period rows for newly registered santri. Each score is an integer from 0 to 100 or `null` when not entered. The `nilai_santri` table is defined in `db_tahfidz_rsq.sql`.

Progress records use `GET` and `POST /api/progres-belajar`, plus `PUT` and `DELETE /api/progres-belajar/:jenis/:id`. Each record is linked to an existing santri and stored in the table for its progress type. Run `migrations/005_progres_belajar.sql` once on an existing database; new databases include the same tables in `db_tahfidz_rsq.sql`.

The API listens on port `5000` by default. Set `FRONTEND_ORIGIN` to one or more comma-separated origins if the frontend is served from a different origin. In non-production mode, localhost and 127.0.0.1 development origins are also allowed.
