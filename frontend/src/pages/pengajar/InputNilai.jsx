import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  InputAdornment,
  Button,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  MenuItem,
  Chip,
  Avatar,
  Snackbar,
  Alert,
} from "@mui/material";
import {
  Search,
  EditOutlined,
  Delete,
  SaveOutlined,
  Close,
} from "@mui/icons-material";
import LayoutPengajar from "../../components/pengajar/LayoutPengajar";
import { createNilaiPeriode, getNilai, saveNilaiPeriode } from "../../api/nilai";
import { useNilai } from "../../context/NilaiContext";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";
import { useCabangSantri } from "../../hooks/useCabangSantri";
import { useKelasCabang } from "../../hooks/useKelasCabang";
import { gabungkanNilaiSantri } from "../../utils/nilaiRoster";
import { cocokKelasSantri } from "../../utils/kelasFilter";
import {
  CABANG_BELUM_DITENTUKAN,
  cocokCabangSantri,
  SEMUA_CABANG,
} from "../../utils/cabangFilter";

const aspekPenilaian = [
  {
    key: "bacaan",
    label: "Bacaan Iqro / Al-Qur'an",
    short: "Bacaan",
    keterangan: "Kelancaran, makhraj, dan tajwid sesuai tingkat belajar.",
  },
  {
    key: "doa",
    label: "Hafalan Doa Harian",
    short: "Doa",
    keterangan: "Ketepatan lafaz dan kelancaran hafalan doa.",
  },
  {
    key: "tahfidz",
    label: "Hafalan Surat Pendek (Tahfidz)",
    short: "Tahfidz",
    keterangan: "Ketepatan dan kelancaran hafalan surat.",
  },
  {
    key: "hadits",
    label: "Hafalan Hadits Pilihan",
    short: "Hadits",
    keterangan: "Ketepatan lafaz dan pemahaman hadits.",
  },
  {
    key: "adab",
    label: "Adab & Kedisiplinan",
    short: "Adab",
    keterangan: "Sikap, sopan santun, dan kedisiplinan sehari-hari.",
  },
];

const predikatPenilaian = [
  { grade: "A", label: "Sangat Baik", rentang: "90–100", minimum: 90, color: "#166534", bg: "#DCFCE7" },
  { grade: "B", label: "Baik", rentang: "80–<90", minimum: 80, color: "#0E7490", bg: "#CFFAFE" },
  { grade: "C", label: "Cukup", rentang: "70–<80", minimum: 70, color: "#B45309", bg: "#FEF3C7" },
  { grade: "D", label: "Perlu Latihan", rentang: "0–<70", minimum: 0, color: "#991B1B", bg: "#FEE2E2" },
];

const nilaiKosong = (value) => value === "" || value === "-" || value == null;

const nilaiSama = (nilaiAwal, nilaiBaru) => {
  if (nilaiKosong(nilaiAwal) && nilaiKosong(nilaiBaru)) return true;
  return !nilaiKosong(nilaiAwal) && !nilaiKosong(nilaiBaru) && Number(nilaiAwal) === Number(nilaiBaru);
};

const getJenisPerubahan = (nilaiAwal, nilaiBaru) => {
  if (nilaiSama(nilaiAwal, nilaiBaru)) return "";
  return nilaiKosong(nilaiAwal) && !nilaiKosong(nilaiBaru) ? "Ditambahkan" : "Diubah";
};

const hitungRataRata = (item) => {
  const nilaiValid = aspekPenilaian
    .map((aspek) => item[aspek.key])
    .filter((nilai) => nilai !== "" && nilai !== "-" && Number.isFinite(Number(nilai)));
  if (!nilaiValid.length) return "0.0";
  const total = nilaiValid.reduce((sum, nilai) => sum + Number(nilai), 0);
  return (total / nilaiValid.length).toFixed(1);
};

const getPredikat = (score) => {
  const num = Number(score);
  return (
    predikatPenilaian.find((predikat) => num >= predikat.minimum) ??
    predikatPenilaian[predikatPenilaian.length - 1]
  );
};

const normalisasiNilai = (data) =>
  data.map((item) => ({
    ...item,
    ...Object.fromEntries(
      aspekPenilaian.map((aspek) => [aspek.key, item[aspek.key] ?? "-"])
    ),
  }));

const nilaiUntukApi = (item) => {
  const nilai = { nis: item.nis };
  for (const aspek of aspekPenilaian) {
    if (nilaiKosong(item[aspek.key])) {
      nilai[aspek.key] = null;
      continue;
    }

    const score = Number(item[aspek.key]);
    if (!Number.isInteger(score) || score < 0 || score > 100) {
      throw new Error(`Nilai ${aspek.label} harus bilangan bulat 0 sampai 100.`);
    }
    nilai[aspek.key] = score;
  }
  return nilai;
};

export default function InputNilai({
  onLogout,
  onNavigate,
  Layout = LayoutPengajar,
}) {
  const { nilai, setNilai } = useNilai();
  const {
    periode: periodeBerjalan,
    loading: periodeLoading,
    error: periodeError,
    muatUlang: muatUlangPeriode,
  } = usePeriodeAkademik();
  const [nilaiMemuat, setNilaiMemuat] = useState(true);
  const [nilaiError, setNilaiError] = useState("");
  const [aksiError, setAksiError] = useState("");
  const [nilaiMenyimpan, setNilaiMenyimpan] = useState(false);
  const [ulangMuat, setUlangMuat] = useState(0);
  const [tahunAjaranPilihan, setTahunAjaranPilihan] = useState("");
  const [semesterPilihan, setSemesterPilihan] = useState("");
  const [keyword, setKeyword] = useState("");
  const [filterCabang, setFilterCabang] = useState(SEMUA_CABANG);
  const {
    dataCabang,
    dataSantri,
    indeksCabangSantri,
    loading: cabangLoading,
    error: cabangError,
    muatUlang: muatUlangCabangSantri,
  } = useCabangSantri();
  const {
    kelasTersedia,
    opsiFilterKelas,
    filterKelas,
    setFilterKelas,
    loading: kelasLoading,
    error: kelasError,
    muatUlang: muatUlangKelas,
  } = useKelasCabang(filterCabang);
  const tahunAjaran = tahunAjaranPilihan || periodeBerjalan?.tahunAjaran || "";
  const semester = semesterPilihan || periodeBerjalan?.semester || "";
  const periodeDiarsipkan =
    periodeBerjalan?.arsipTahunAjaran.includes(tahunAjaran) ||
    periodeBerjalan?.arsipPeriode?.some(
      (item) => item.tahunAjaran === tahunAjaran && item.semester === semester
    );
  const periodeBisaDiubah =
    Boolean(periodeBerjalan) &&
    !periodeDiarsipkan &&
    tahunAjaran === periodeBerjalan.tahunAjaran &&
    semester === periodeBerjalan.semester;
  const [modeEdit, setModeEdit] = useState(false);
  const [draftNilai, setDraftNilai] = useState([]);
  const [santriHapus, setSantriHapus] = useState(null);
  const [dialogHapus, setDialogHapus] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "" });

  useEffect(() => {
    const controller = new AbortController();

    getNilai(controller.signal)
      .then((data) => setNilai(normalisasiNilai(data)))
      .catch((error) => {
        if (error.name !== "AbortError") setNilaiError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setNilaiMemuat(false);
      });

    return () => controller.abort();
  }, [setNilai, ulangMuat]);

  const tahunAjaranTersedia = useMemo(() => {
    const tahun = new Set(periodeBerjalan ? [periodeBerjalan.tahunAjaran] : []);
    nilai.forEach((item) => tahun.add(item.tahunAjaran));
    return [...tahun].sort((a, b) => b.localeCompare(a));
  }, [nilai, periodeBerjalan]);

  const nilaiPeriodeTersimpan = useMemo(
    () =>
      nilai.filter(
        (item) => item.tahunAjaran === tahunAjaran && item.semester === semester
      ),
    [nilai, tahunAjaran, semester]
  );

  const nilaiPeriode = useMemo(() => {
    return gabungkanNilaiSantri(
      dataSantri,
      nilaiPeriodeTersimpan,
      { tahunAjaran, semester },
      aspekPenilaian
    );
  }, [nilaiPeriodeTersimpan, dataSantri, tahunAjaran, semester]);

  const nilaiPeriodeCabang = useMemo(
    () =>
      nilaiPeriode.filter((item) =>
        cocokCabangSantri(item, filterCabang, indeksCabangSantri)
      ),
    [nilaiPeriode, filterCabang, indeksCabangSantri]
  );

  const nilaiAsliByNis = useMemo(
    () => new Map(nilaiPeriode.map((item) => [item.nis, item])),
    [nilaiPeriode]
  );

  const daftarSantri = useMemo(() => {
    const kata = keyword.trim().toLowerCase();
    const dataTampil = modeEdit ? draftNilai : nilaiPeriode;
    return dataTampil.filter((item) => {
      const cocokPencarian =
        item.nama.toLowerCase().includes(kata) || item.nis.toLowerCase().includes(kata);
      const cocokKelas = cocokKelasSantri(item, filterKelas, kelasTersedia);
      const cocokCabang = cocokCabangSantri(
        item,
        filterCabang,
        indeksCabangSantri
      );
      return cocokPencarian && cocokKelas && cocokCabang;
    });
  }, [
    nilaiPeriode,
    draftNilai,
    modeEdit,
    keyword,
    filterKelas,
    kelasTersedia,
    filterCabang,
    indeksCabangSantri,
  ]);

  const gantiNilaiPeriode = (data, tahun = tahunAjaran, term = semester) => {
    const periodeBaru = normalisasiNilai(data);
    setNilai((sebelumnya) => [
      ...sebelumnya.filter(
        (item) => item.tahunAjaran !== tahun || item.semester !== term
      ),
      ...periodeBaru,
    ]);
    return periodeBaru;
  };

  const mulaiPenilaianPeriode = async () => {
    setAksiError("");
    setNilaiMenyimpan(true);
    try {
      const data = await createNilaiPeriode({ tahunAjaran, semester });
      const periodeBaru = gantiNilaiPeriode(data);
      setToast({
        open: true,
        message: `Periode penilaian ${tahunAjaran} semester ${semester} disiapkan untuk ${periodeBaru.length} santri.`,
      });
    } catch (error) {
      setAksiError(error.message);
    } finally {
      setNilaiMenyimpan(false);
    }
  };

  const mulaiEdit = () => {
    setDraftNilai(nilaiPeriode.map((item) => ({ ...item })));
    setModeEdit(true);
  };

  const simpanNilai = async () => {
    setAksiError("");
    setNilaiMenyimpan(true);
    try {
      const data = await saveNilaiPeriode({
        tahunAjaran,
        semester,
        nilai: draftNilai.map(nilaiUntukApi),
      });
      gantiNilaiPeriode(data);
      setModeEdit(false);
      setDraftNilai([]);
      setToast({ open: true, message: "Perubahan nilai berhasil disimpan." });
    } catch (error) {
      setAksiError(error.message);
    } finally {
      setNilaiMenyimpan(false);
    }
  };

  const batalkanEdit = () => {
    setModeEdit(false);
    setDraftNilai([]);
  };

  const konfirmasiHapus = async () => {
    if (!santriHapus) return;

    setAksiError("");
    setNilaiMenyimpan(true);
    try {
      const data = await saveNilaiPeriode({
        tahunAjaran,
        semester,
        nilai: [
          nilaiUntukApi({
            ...santriHapus,
            ...Object.fromEntries(aspekPenilaian.map((aspek) => [aspek.key, "-"])),
          }),
        ],
      });
      gantiNilaiPeriode(data);
      setDraftNilai((prev) =>
        prev.map((item) =>
          item.nis === santriHapus.nis
            ? {
                ...item,
                ...Object.fromEntries(aspekPenilaian.map((aspek) => [aspek.key, "-"])),
              }
            : item
        )
      );
      setDialogHapus(false);
      setToast({
        open: true,
        message: `Semua penilaian ${santriHapus.nama} berhasil dihapus. Data santri tetap tersimpan.`,
      });
      setSantriHapus(null);
    } catch (error) {
      setAksiError(error.message);
    } finally {
      setNilaiMenyimpan(false);
    }
  };

  const ulangiPemuatan = () => {
    if (nilaiError) {
      setNilaiError("");
      setNilaiMemuat(true);
      setUlangMuat((nilai) => nilai + 1);
    }
    if (cabangError) muatUlangCabangSantri();
  };

  const errorPemuatan = [periodeError, nilaiError, cabangError].filter(Boolean).join(" ");

  return (
    <Layout onLogout={onLogout} onNavigate={onNavigate}>
      <Stack spacing={3.5} sx={{ width: "100%", maxWidth: 1380, mx: "auto", pb: 4 }}>
        {/* Header Title */}
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#1B2A1E" }}>
            Input & Penilaian Santri
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Kelola nilai hafalan Al-Qur'an, doa, hadits, dan adab santri secara akurat dan terintegrasi.
          </Typography>
        </Box>

        {/* Paper Container */}
        {periodeLoading || nilaiMemuat || cabangLoading ? (
          <Alert severity="info">Memuat nilai dan daftar santri dari database...</Alert>
        ) : errorPemuatan ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => {
                  if (periodeError) muatUlangPeriode();
                  ulangiPemuatan();
                }}
              >
                Coba lagi
              </Button>
            }
          >
            Gagal memuat data nilai atau daftar santri: {errorPemuatan}
          </Alert>
        ) : (
        <Paper
          elevation={0}
          sx={{
            borderRadius: "18px",
            border: "1px solid #E5ECE4",
            backgroundColor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          {aksiError && (
            <Alert severity="error" sx={{ m: 2 }}>
              Operasi nilai gagal: {aksiError}
            </Alert>
          )}
          {!periodeBisaDiubah && (
            <Alert severity="info" sx={{ m: 2 }}>
              Periode {tahunAjaran}, Semester {semester} adalah arsip baca-saja.
            </Alert>
          )}
          {kelasError && (
            <Alert
              severity="error"
              sx={{ m: 2 }}
              action={
                <Button color="inherit" size="small" onClick={muatUlangKelas}>
                  Coba lagi
                </Button>
              }
            >
              Daftar kelas gagal dimuat: {kelasError}
            </Alert>
          )}
          {/* Controls Bar */}
          <Box sx={{ p: { xs: 2, sm: 2.75 }, borderBottom: "1px solid #EEF3ED" }}>
            <Stack spacing={2}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    lg: "minmax(130px, 150px) minmax(120px, 140px) minmax(160px, 210px) minmax(180px, 1fr) minmax(130px, max-content)",
                  },
                  gap: 1.5,
                }}
              >
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Tahun Ajaran"
                  value={tahunAjaran}
                  onChange={(event) => setTahunAjaranPilihan(event.target.value)}
                  disabled={modeEdit}
                  sx={{
                    minWidth: 0,
                    "& .MuiInputBase-root": { minHeight: 44 },
                  }}
                >
                  {tahunAjaranTersedia.map((tahun) => (
                    <MenuItem key={tahun} value={tahun}>{tahun}</MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Semester"
                  value={semester}
                  onChange={(event) => setSemesterPilihan(event.target.value)}
                  disabled={modeEdit}
                  sx={{
                    minWidth: 0,
                    "& .MuiInputBase-root": { minHeight: 44 },
                  }}
                >
                  <MenuItem value="Ganjil">Ganjil</MenuItem>
                  <MenuItem value="Genap">Genap</MenuItem>
                </TextField>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Kelas"
                  value={filterKelas}
                  onChange={(event) => setFilterKelas(event.target.value)}
                  disabled={kelasLoading || Boolean(kelasError)}
                  helperText={kelasLoading ? "Memuat daftar kelas..." : ""}
                  sx={{
                    minWidth: 0,
                    "& .MuiInputBase-root": { minHeight: 44 },
                  }}
                >
                  <MenuItem value="Semua">Semua Kelas</MenuItem>
                  {opsiFilterKelas.map((opsi) => (
                    <MenuItem key={opsi.value} value={opsi.value}>
                      {opsi.label}
                    </MenuItem>
                  ))}
                  {!opsiFilterKelas.length && !kelasLoading && (
                    <MenuItem disabled>Belum ada kelas di cabang ini</MenuItem>
                  )}
                </TextField>
                <TextField
                  fullWidth
                  size="small"
                  label="Cari santri"
                  placeholder="Cari nama atau NIS santri..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  sx={{
                    minWidth: 0,
                    "& .MuiInputBase-root": { minHeight: 44 },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ color: "#8E9E90", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <Stack
                  direction="row"
                  useFlexGap
                  spacing={1}
                  sx={{
                    width: "100%",
                    minWidth: 0,
                    flexWrap: "wrap",
                    justifyContent: { xs: "flex-start", lg: "flex-end" },
                  }}
                >
                  {!nilaiPeriodeTersimpan.length && nilaiPeriode.length > 0 && (
                    <Button
                      variant="outlined"
                      onClick={mulaiPenilaianPeriode}
                      disabled={modeEdit || nilaiMenyimpan || !periodeBisaDiubah}
                      sx={{ minHeight: 44, whiteSpace: "nowrap" }}
                    >
                      Mulai Penilaian Periode Ini
                    </Button>
                  )}
                  {modeEdit ? (
                    <>
                      <Button
                        variant="outlined"
                        startIcon={<Close />}
                        onClick={batalkanEdit}
                        disabled={nilaiMenyimpan}
                        sx={{ minHeight: 44, color: "#6A7D6E", borderColor: "#D5DED5" }}
                      >
                        Batal
                      </Button>
                      <Button
                        variant="contained"
                        startIcon={<SaveOutlined />}
                        onClick={simpanNilai}
                        disabled={nilaiMenyimpan || !periodeBisaDiubah}
                        sx={{
                          minHeight: 44,
                          backgroundColor: "#2E6F40",
                          "&:hover": { backgroundColor: "#235933" },
                        }}
                      >
                        {nilaiMenyimpan ? "Menyimpan..." : "Simpan Nilai"}
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="contained"
                      startIcon={<EditOutlined />}
                      onClick={mulaiEdit}
                      disabled={!nilaiPeriode.length || nilaiMenyimpan || !periodeBisaDiubah}
                      sx={{
                        minHeight: 44,
                        backgroundColor: "#2E6F40",
                        "&:hover": { backgroundColor: "#235933" },
                      }}
                    >
                      Edit Nilai
                    </Button>
                  )}
                </Stack>
              </Box>
              <Stack spacing={1.5}>
                <Stack
                  component="section"
                  spacing={1}
                  aria-labelledby="input-nilai-filter-cabang"
                >
                  <Typography
                    id="input-nilai-filter-cabang"
                    variant="caption"
                    sx={{ fontWeight: 700, color: "text.secondary" }}
                  >
                    Filter Cabang
                  </Typography>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "repeat(2, minmax(0, 1fr))",
                        sm: "repeat(auto-fit, minmax(150px, 1fr))",
                      },
                      gap: 1,
                      p: 0.75,
                      borderRadius: "12px",
                      backgroundColor: "#F4F7F3",
                      border: "1px solid #E5ECE4",
                    }}
                    role="group"
                    aria-label="Filter cabang"
                  >
                    {[
                      { id: SEMUA_CABANG, label: "Semua Cabang" },
                      ...(dataSantri.some((santri) => !santri.cabangId)
                        ? [{ id: CABANG_BELUM_DITENTUKAN, label: "Belum ditentukan" }]
                        : []),
                      ...dataCabang.map((cabang) => ({
                        id: String(cabang.id),
                        label: cabang.nama,
                      })),
                    ].map((cabang) => {
                      const active = filterCabang === cabang.id;
                      return (
                        <Button
                          key={cabang.id}
                          onClick={() => {
                            setFilterCabang(cabang.id);
                            setFilterKelas("Semua");
                          }}
                          disabled={cabangLoading || Boolean(cabangError)}
                          aria-pressed={active}
                          sx={{
                            minHeight: 40,
                            px: 1.5,
                            borderRadius: "9px",
                            fontWeight: 700,
                            fontSize: "0.82rem",
                            textTransform: "none",
                            justifyContent: "center",
                            backgroundColor: active ? "primary.main" : "#FFFFFF",
                            color: active ? "primary.contrastText" : "text.primary",
                            border: "1px solid",
                            borderColor: active ? "primary.main" : "#E2EAE1",
                            boxShadow: "none",
                            "&:hover": {
                              backgroundColor: active ? "primary.dark" : "#F8FAF8",
                              borderColor: active ? "primary.dark" : "#C5D8C7",
                              boxShadow: "none",
                              transform: "none",
                            },
                          }}
                        >
                          {cabang.label}
                        </Button>
                      );
                    })}
                  </Box>
                </Stack>
              </Stack>
            </Stack>
          </Box>

          <Box
            sx={{
              mx: { xs: 2, sm: 2.75 },
              my: 2,
              p: { xs: 2, sm: 2.5 },
              borderRadius: "14px",
              backgroundColor: "#F8FBF8",
              border: "1px solid #E1EAE1",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ sm: "center" }}
              spacing={0.5}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#1B2A1E" }}>
                  Keterangan Penilaian
                </Typography>
                <Typography variant="caption" sx={{ color: "#6A7D6E" }}>
                  Panduan aspek yang dinilai dan kategori hasil rata-rata.
                </Typography>
              </Box>
              <Chip
                label="Skala nilai 0–100"
                size="small"
                sx={{
                  alignSelf: { xs: "flex-start", sm: "center" },
                  backgroundColor: "#E8F2E9",
                  color: "#2E6F40",
                  fontWeight: 700,
                }}
              />
            </Stack>

            <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1.25}>
              {aspekPenilaian.map((aspek) => (
                <Box
                  key={aspek.key}
                  sx={{
                    flex: { xs: "1 1 100%", sm: "1 1 calc(50% - 10px)", lg: "1 1 calc(33.333% - 10px)" },
                    minWidth: 0,
                    p: 1.5,
                    borderRadius: "10px",
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E8EEE8",
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700, color: "#2E6F40", mb: 0.35 }}>
                    {aspek.short}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#5F7062", lineHeight: 1.5 }}>
                    {aspek.keterangan}
                  </Typography>
                </Box>
              ))}
            </Stack>

            <Box sx={{ mt: 2 }}>
              <Typography variant="caption" sx={{ display: "block", color: "#5F7062", mb: 0.75 }}>
                Predikat ditentukan dari rata-rata aspek yang sudah diisi:
              </Typography>
              <Stack direction="row" useFlexGap flexWrap="wrap" spacing={0.75}>
                {predikatPenilaian.map((predikat) => (
                  <Chip
                    key={predikat.grade}
                    size="small"
                    label={`${predikat.grade} · ${predikat.rentang} · ${predikat.label}`}
                    sx={{
                      backgroundColor: predikat.bg,
                      color: predikat.color,
                      fontWeight: 700,
                    }}
                  />
                ))}
              </Stack>
            </Box>
          </Box>

          {modeEdit && (
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ mx: { xs: 2, sm: 2.75 }, mb: 1 }}
            >
              <Typography variant="caption" sx={{ color: "#6A7D6E", fontWeight: 700 }}>
                Tanda perubahan:
              </Typography>
              <Chip
                size="small"
                label="Ditambahkan"
                sx={{ height: 22, backgroundColor: "#DCFCE7", color: "#166534", fontWeight: 700 }}
              />
              <Chip
                size="small"
                label="Diubah"
                sx={{ height: 22, backgroundColor: "#FEF3C7", color: "#92400E", fontWeight: 700 }}
              />
            </Stack>
          )}

          {/* Table */}
          <TableContainer>
            <Table sx={{ minWidth: 1050 }}>
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ width: 55 }}>NO</TableCell>
                  <TableCell>NIS</TableCell>
                  <TableCell sx={{ minWidth: 170 }}>NAMA SANTRI</TableCell>
                  <TableCell align="center">KELAS</TableCell>
                  <TableCell align="center">BACAAN</TableCell>
                  <TableCell align="center">DOA</TableCell>
                  <TableCell align="center">TAHFIDZ</TableCell>
                  <TableCell align="center">HADITS</TableCell>
                  <TableCell align="center">ADAB</TableCell>
                  <TableCell align="center">RATA-RATA</TableCell>
                  <TableCell align="center">PREDIKAT</TableCell>
                  <TableCell align="center">AKSI</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {daftarSantri.length > 0 ? (
                  daftarSantri.map((item, idx) => {
                    const avg = hitungRataRata(item);
                    const pred = getPredikat(avg);
                    const initials = item.nama
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("");

                    return (
                      <TableRow key={item.nis} hover>
                        <TableCell align="center" sx={{ color: "#8E9E90", fontWeight: 600 }}>
                          {idx + 1}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#2E6F40", fontSize: "0.84rem" }}>
                          {item.nis}
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Avatar
                              sx={{
                                width: 34,
                                height: 34,
                                fontSize: "0.78rem",
                                fontWeight: 700,
                                backgroundColor: "#E3EFE5",
                                color: "#2E6F40",
                              }}
                            >
                              {initials}
                            </Avatar>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: "#1A251D" }}>
                              {item.nama}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={
                              item.kelasNama
                                ? `${item.kelasNama} (${item.kelasWaktu || item.kelas})`
                                : `Belum dipilih (${item.kelas})`
                            }
                            size="small"
                            sx={{
                              backgroundColor: item.kelas === "Pagi" ? "#FEF3C7" : "#EFF6FF",
                              color: item.kelas === "Pagi" ? "#92400E" : "#1E40AF",
                              fontWeight: 700,
                              fontSize: "0.74rem",
                            }}
                          />
                        </TableCell>

                        {/* Aspek Penilaian */}
                        {aspekPenilaian.map((a) => {
                          const val = item[a.key];
                          const isValid = val !== "" && val !== null && val !== "-";
                          const nilaiAwal = nilaiAsliByNis.get(item.nis)?.[a.key];
                          const jenisPerubahan = modeEdit
                            ? getJenisPerubahan(nilaiAwal, val)
                            : "";
                          const warnaPerubahan =
                            jenisPerubahan === "Ditambahkan"
                              ? { bg: "#F0FDF4", border: "#86EFAC", color: "#166534" }
                              : { bg: "#FFFBEB", border: "#FCD34D", color: "#92400E" };
                          return (
                            <TableCell
                              key={a.key}
                              align="center"
                              sx={
                                jenisPerubahan
                                  ? { backgroundColor: warnaPerubahan.bg }
                                  : undefined
                              }
                            >
                              {modeEdit ? (
                                <Stack spacing={0.5} alignItems="center">
                                  <TextField
                                    type="number"
                                    size="small"
                                    value={val === "-" ? "" : val}
                                    placeholder="0–100"
                                    disabled={nilaiMenyimpan}
                                    inputProps={{ min: 0, max: 100, step: 1, "aria-label": `${a.label} ${item.nama}` }}
                                    onChange={(event) => {
                                      const input = event.target.value;
                                      const value =
                                        input === ""
                                          ? ""
                                          : Math.max(0, Math.min(100, Number(input)));
                                      setDraftNilai((prev) =>
                                        prev.map((baris) =>
                                          baris.nis === item.nis
                                            ? { ...baris, [a.key]: value }
                                            : baris
                                        )
                                      );
                                    }}
                                    sx={{
                                      width: 82,
                                      "& input": { textAlign: "center", px: 0.75 },
                                      ...(jenisPerubahan && {
                                        "& .MuiOutlinedInput-root": {
                                          backgroundColor: "#FFFFFF",
                                          "& fieldset": { borderColor: warnaPerubahan.border },
                                          "&:hover fieldset": { borderColor: warnaPerubahan.color },
                                        },
                                      }),
                                    }}
                                  />
                                  {jenisPerubahan && (
                                    <Chip
                                      size="small"
                                      label={jenisPerubahan}
                                      sx={{
                                        height: 20,
                                        fontSize: "0.62rem",
                                        backgroundColor:
                                          jenisPerubahan === "Ditambahkan" ? "#DCFCE7" : "#FEF3C7",
                                        color: warnaPerubahan.color,
                                        fontWeight: 700,
                                      }}
                                    />
                                  )}
                                </Stack>
                              ) : (
                                <Box
                                  sx={{
                                    display: "inline-block",
                                    px: 1.25,
                                    py: 0.35,
                                    borderRadius: "6px",
                                    fontWeight: 700,
                                    fontSize: "0.82rem",
                                    backgroundColor: isValid ? "#F1F5F2" : "#FEE2E2",
                                    color: isValid ? "#2E4733" : "#DC2626",
                                  }}
                                >
                                  {isValid ? val : "-"}
                                </Box>
                              )}
                            </TableCell>
                          );
                        })}

                        <TableCell align="center">
                          <Typography variant="body2" sx={{ fontWeight: 800, color: "#1B2A1E" }}>
                            {avg}
                          </Typography>
                        </TableCell>

                        <TableCell align="center">
                          <Chip
                            size="small"
                            label={`${pred.grade} (${pred.label})`}
                            sx={{
                              backgroundColor: pred.bg,
                              color: pred.color,
                              fontWeight: 700,
                              fontSize: "0.74rem",
                            }}
                          />
                        </TableCell>

                        <TableCell align="center">
                          <Stack direction="row" spacing={0.5} justifyContent="center">
                            <Tooltip title={modeEdit ? "Hapus dari daftar" : "Aktifkan mode edit untuk menghapus"}>
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSantriHapus(item);
                                  setDialogHapus(true);
                                }}
                                disabled={!modeEdit || nilaiMenyimpan || !periodeBisaDiubah}
                                sx={{
                                  color: "#DC2626",
                                  backgroundColor: "#FEF2F2",
                                  "&:hover": { backgroundColor: "#FEE2E2" },
                                }}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={12} align="center" sx={{ py: 6, color: "#8E9E90" }}>
                      {nilaiPeriode.length
                        ? "Santri tidak ditemukan pada filter ini."
                        : "Belum ada santri yang dapat dinilai. Santri berstatus Waiting list tidak masuk daftar nilai."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box
            sx={{
              p: 2,
              px: 3,
              backgroundColor: "#FCFDFC",
              borderTop: "1px solid #EEF3ED",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Menampilkan {daftarSantri.length} dari {nilaiPeriodeCabang.length} santri
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Riwayat penilaian · Semester {semester} · T.A {tahunAjaran}
            </Typography>
          </Box>
        </Paper>
        )}
      </Stack>

      {/* Modal Hapus */}
      <Dialog
        open={dialogHapus}
        onClose={() => {
          if (!nilaiMenyimpan) setDialogHapus(false);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, color: "#1B2A1E", pt: 3, px: 3 }}>
          Hapus Penilaian?
        </DialogTitle>
        <DialogContent sx={{ px: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Semua nilai pada baris <strong>{santriHapus?.nama}</strong> akan dikosongkan.
            Data santri tetap tersimpan di daftar.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button
            onClick={() => setDialogHapus(false)}
            disabled={nilaiMenyimpan}
            sx={{ color: "#6A7D6E" }}
          >
            Batal
          </Button>
          <Button onClick={konfirmasiHapus} color="error" variant="contained" disabled={nilaiMenyimpan}>
            {nilaiMenyimpan ? "Menghapus..." : "Ya, Hapus Penilaian"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity="success" sx={{ borderRadius: "10px" }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Layout>
  );
}
