import { useState } from "react";
import { Alert, Box, Button, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import LayoutAdmin from "../../components/admin/LayoutAdmin";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";

const urutanPeriode = (tahunMulai, semester) =>
  Number(tahunMulai) * 2 + (semester === "Genap" ? 1 : 0);

export default function PengaturanAkademik({ onNavigate, onLogout }) {
  const { periode, loading, error, muatUlang, simpanPeriode } = usePeriodeAkademik();
  const [tahunMulai, setTahunMulai] = useState("");
  const [semester, setSemester] = useState("");
  const [saving, setSaving] = useState(false);
  const [aksiError, setAksiError] = useState("");
  const [success, setSuccess] = useState("");

  const nilaiTahun = tahunMulai || periode?.tahunAjaran.split("/")[0] || "";
  const nilaiSemester = semester || periode?.semester || "";
  const tahunAjaranKandidat = /^\d{4}$/.test(nilaiTahun)
    ? `${nilaiTahun}/${Number(nilaiTahun) + 1}`
    : "";
  const kandidatMundur =
    Boolean(periode && tahunAjaranKandidat) &&
    urutanPeriode(nilaiTahun, nilaiSemester) <
      urutanPeriode(periode.tahunAjaran.split("/")[0], periode.semester);
  const kandidatSudahArsip =
    Boolean(tahunAjaranKandidat) &&
    (periode?.arsipTahunAjaran.includes(tahunAjaranKandidat) ||
      (periode?.arsipPeriode || []).some(
        (item) =>
          item.tahunAjaran === tahunAjaranKandidat &&
          item.semester === nilaiSemester
      ));
  const kandidatSama =
    periode &&
    tahunAjaranKandidat === periode.tahunAjaran &&
    nilaiSemester === periode.semester;
  const kandidatValid =
    periode &&
    /^\d{4}$/.test(nilaiTahun) &&
    Number(nilaiTahun) < 9999 &&
    ["Ganjil", "Genap"].includes(nilaiSemester);
  const periodeSaatIniArsip =
    Boolean(periode?.arsipTahunAjaran.includes(periode.tahunAjaran)) ||
    Boolean(
      periode?.arsipPeriode.some(
        (item) =>
          item.tahunAjaran === periode.tahunAjaran &&
          item.semester === periode.semester
      )
    );

  const simpan = async (event, bukaKembali = false) => {
    event.preventDefault();
    if (!kandidatValid || (kandidatSama && !bukaKembali)) return;

    setSaving(true);
    setAksiError("");
    setSuccess("");
    try {
      const periodeBaru = await simpanPeriode({
        tahunAjaran: tahunAjaranKandidat,
        semester: nilaiSemester,
        bukaKembali,
      });
      const periodeBaruArsip =
        periodeBaru.arsipTahunAjaran.includes(periodeBaru.tahunAjaran) ||
        periodeBaru.arsipPeriode.some(
          (item) =>
            item.tahunAjaran === periodeBaru.tahunAjaran &&
            item.semester === periodeBaru.semester
        );
      setTahunMulai("");
      setSemester("");
      setSuccess(
        bukaKembali
          ? `Tahun ajaran ${periodeBaru.tahunAjaran}, Semester ${periodeBaru.semester} dibuka kembali dan dapat diedit.`
          : periodeBaruArsip
            ? `Tahun ajaran ${periodeBaru.tahunAjaran}, Semester ${periodeBaru.semester} dipilih sebagai arsip. Data hanya dapat dilihat.`
            : `Tahun ajaran ${periodeBaru.tahunAjaran}, Semester ${periodeBaru.semester} ditetapkan sebagai periode aktif dan dapat diedit.`
      );
    } catch (saveError) {
      setAksiError(saveError.message || "Pengaturan periode gagal disimpan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout}>
      <Stack spacing={3} sx={{ width: "100%", maxWidth: 960, mx: "auto", pb: 4 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#1B2A1E" }}>
            Pengaturan Tahun Ajaran
          </Typography>
          <Typography variant="body2" sx={{ color: "#526756", mt: 0.5 }}>
            Atur periode yang dipakai untuk nilai, progres belajar, dan pembayaran SPP.
          </Typography>
        </Box>

        {loading ? (
          <Alert severity="info" role="status">Memuat periode aktif dari database...</Alert>
        ) : error ? (
          <Alert
            severity="error"
            action={<Button color="inherit" onClick={muatUlang}>Coba lagi</Button>}
          >
            Gagal memuat periode aktif: {error}
          </Alert>
        ) : (
          <>
            <Paper
              component="form"
              onSubmit={simpan}
              elevation={0}
              sx={{ p: { xs: 2, sm: 3 }, border: "1px solid #DCE6DC", borderRadius: "14px" }}
            >
              <Stack spacing={2.5}>
                <Box>
                  <Typography variant="subtitle1" sx={{ color: "#1B2A1E", fontWeight: 800 }}>
                    {periodeSaatIniArsip ? "Periode terpilih" : "Periode aktif"}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#526756", mt: 0.5 }}>
                    {periode.tahunAjaran} · Semester {periode.semester}
                  </Typography>
                  <Alert
                    severity={periodeSaatIniArsip ? "warning" : "success"}
                    role="status"
                    sx={{ mt: 1.5 }}
                  >
                    {periodeSaatIniArsip
                      ? "Status: Arsip. Data hanya dapat dilihat dan tidak dapat diubah."
                      : "Status: Tahun ajaran aktif."}
                  </Alert>
                </Box>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Tahun mulai"
                    value={nilaiTahun}
                    onChange={(event) => setTahunMulai(event.target.value)}
                    slotProps={{
                      htmlInput: {
                        max: 9998,
                        step: 1,
                      },
                    }}
                    helperText={`Tahun ajaran: ${nilaiTahun || "YYYY"}/${nilaiTahun ? Number(nilaiTahun) + 1 : "YYYY"}`}
                  />
                  <TextField
                    fullWidth
                    select
                    label="Semester"
                    value={nilaiSemester}
                    onChange={(event) => setSemester(event.target.value)}
                  >
                    <MenuItem value="Ganjil">Ganjil</MenuItem>
                    <MenuItem value="Genap">Genap</MenuItem>
                  </TextField>
                </Stack>
                <Alert severity="info">
                  Periode yang diarsipkan tetap baca-saja saat dipilih. Gunakan tombol Buka
                  Kembali dan Edit untuk mengaktifkan pengeditan pada periode tersebut.
                </Alert>
                {(kandidatSudahArsip || kandidatMundur) && (
                  <Alert severity={kandidatSudahArsip ? "warning" : "info"}>
                    {kandidatSudahArsip
                      ? `Tahun ajaran ${tahunAjaranKandidat}, Semester ${nilaiSemester} sudah diarsipkan. Pilih arsip untuk melihat saja, atau buka kembali agar dapat diedit.`
                      : `Periode ${tahunAjaranKandidat}, Semester ${nilaiSemester} akan diaktifkan. Periode yang ditinggalkan tetap diarsipkan.`}
                  </Alert>
                )}
                {aksiError && <Alert severity="error">{aksiError}</Alert>}
                {success && <Alert severity="success">{success}</Alert>}
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving || !kandidatValid || kandidatSama}
                    sx={{
                      minHeight: 44,
                      backgroundColor: "#2E6F40",
                      "&:hover": { backgroundColor: "#245A33" },
                    }}
                  >
                    {saving
                      ? "Menyimpan..."
                      : kandidatSudahArsip
                        ? "Pilih Arsip (Baca Saja)"
                        : "Simpan Periode"}
                  </Button>
                  {kandidatSudahArsip && (
                    <Button
                      type="button"
                      variant="outlined"
                      disabled={saving || !kandidatValid}
                      onClick={(event) => simpan(event, true)}
                      sx={{
                        minHeight: 44,
                        color: "#2E6F40",
                        borderColor: "#2E6F40",
                        "&:hover": {
                          borderColor: "#245A33",
                          backgroundColor: "rgba(46, 111, 64, 0.04)",
                        },
                      }}
                    >
                      {saving ? "Membuka Arsip..." : "Buka Kembali dan Edit"}
                    </Button>
                  )}
                </Stack>
              </Stack>
            </Paper>

            <Box>
              <Typography variant="h6" sx={{ color: "#1B2A1E", fontWeight: 800, mb: 1.5 }}>
                Arsip Tahun Ajaran
              </Typography>
              {periode.arsipTahunAjaran.length ? (
                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  sx={{ flexWrap: "wrap" }}
                >
                  {periode.arsipTahunAjaran.map((tahun) => (
                    <Paper
                      key={tahun}
                      variant="outlined"
                      sx={{ px: 1.75, py: 1, borderRadius: "10px", color: "#526756" }}
                    >
                      Tahun ajaran {tahun} · Arsip
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" sx={{ color: "#526756" }}>
                  Arsip akan muncul setelah tahun ajaran aktif dimajukan.
                </Typography>
              )}
            </Box>
          </>
        )}
      </Stack>
    </LayoutAdmin>
  );
}
