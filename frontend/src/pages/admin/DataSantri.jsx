import { useCallback, useEffect, useState } from "react";
import {
  Add,
  Delete,
  EditOutlined,
  Search,
  Clear,
  PeopleAltOutlined,
  WbSunnyOutlined,
  NightsStayOutlined,
  HourglassEmptyRounded,
  BusinessOutlined,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Avatar,
  Tooltip,
  Snackbar,
  Alert,
} from "@mui/material";
import LayoutAdmin from "../../components/admin/LayoutAdmin";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";
import { getCabang } from "../../api/cabang";
import {
  createSantri,
  deleteSantri,
  getSantri,
  updateSantri,
} from "../../api/santri";
import { useKelasCabang } from "../../hooks/useKelasCabang";
import { cocokKelasSantri } from "../../utils/kelasFilter";

const buatFormKosong = () => ({
  nama: "",
  tempatLahir: "",
  tanggalLahir: "",
  sekolah: "",
  kelasId: "",
  status: "Aktif",
  namaAyah: "",
  namaIbu: "",
  kontak: "",
  alamat: "",
  cabangId: "",
});

const formatTanggalLahir = (tanggal) => {
  if (!tanggal) return "-";
  const [tahun, bulan, hari] = tanggal.split("-");
  return tahun && bulan && hari ? `${hari}/${bulan}/${tahun}` : tanggal;
};

const getFieldError = (field, value) => {
  if (!value) return field === "kelasId" ? "Pilih kelas terlebih dahulu." : "Data wajib diisi";

  const namaFields = {
    nama: "Nama santri",
    namaAyah: "Nama ayah",
    namaIbu: "Nama ibu",
  };
  if (namaFields[field] && /\p{N}/u.test(value)) {
    return `${namaFields[field]} tidak boleh mengandung angka`;
  }
  if (field === "kontak" && /\p{L}/u.test(value)) {
    return "Nomor telepon tidak boleh mengandung huruf";
  }
  return "";
};

export default function DataSantri({ onNavigate, onLogout }) {
  const { periode, loading: periodeLoading } = usePeriodeAkademik();
  const [dataSantri, setDataSantri] = useState([]);
  const [dataCabang, setDataCabang] = useState([]);
  const [cabangLoading, setCabangLoading] = useState(true);
  const [cabangError, setCabangError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [filterCabang, setFilterCabang] = useState("Semua");
  const {
    dataKelas,
    kelasTersedia,
    opsiFilterKelas,
    filterKelas,
    setFilterKelas,
    loading: kelasLoading,
    error: kelasError,
    muatUlang: muatDataKelas,
  } = useKelasCabang(filterCabang);
  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [dialogHapusTerbuka, setDialogHapusTerbuka] = useState(false);
  const [form, setForm] = useState(buatFormKosong);
  const [formErrors, setFormErrors] = useState({});
  const [idDiedit, setIdDiedit] = useState(null);
  const [santriDihapus, setSantriDihapus] = useState(null);
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const muatDataSantri = useCallback(async (signal) => {
    setLoading(true);
    setLoadError("");
    try {
      setDataSantri(await getSantri(signal));
    } catch (error) {
      if (error.name !== "AbortError") {
        setLoadError(error.message || "Data santri gagal dimuat.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  const muatDataCabang = useCallback(async (signal) => {
    try {
      setDataCabang(await getCabang(signal));
    } catch (error) {
      if (error.name !== "AbortError") {
        setCabangError(error.message || "Daftar cabang gagal dimuat.");
      }
    } finally {
      if (!signal?.aborted) setCabangLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void muatDataSantri(controller.signal);
    return () => controller.abort();
  }, [muatDataSantri]);

  useEffect(() => {
    const controller = new AbortController();
    void muatDataCabang(controller.signal);
    return () => controller.abort();
  }, [muatDataCabang]);

  const totalSantri = dataSantri.length;
  const santriPagi = dataSantri.filter((s) => s.kelas === "Pagi").length;
  const santriSore = dataSantri.filter((s) => s.kelas === "Sore").length;
  const santriMalam = dataSantri.filter((s) => s.kelas === "Malam").length;
  const waitingList = dataSantri.filter((s) => s.status === "Waiting list").length;
  const kelasUntukCabang = dataKelas.filter(
    (kelas) => String(kelas.cabangId) === String(form.cabangId),
  );
  const opsiFilterCabang = [
    { id: "Semua", label: "Semua Cabang" },
    ...dataCabang.map((cabang) => ({
      id: String(cabang.id),
      label: cabang.nama,
    })),
    ...(dataSantri.some((santri) => !santri.cabangId)
      ? [{ id: "Belum ditentukan", label: "Belum ditentukan" }]
      : []),
  ];

  const dataTampil = dataSantri.filter((santri) => {
    const pencarian = keyword.trim().toLowerCase();
    const cocokPencarian =
      santri.nama.toLowerCase().includes(pencarian) ||
      santri.id.toLowerCase().includes(pencarian) ||
      (santri.namaAyah || santri.wali || "").toLowerCase().includes(pencarian) ||
      (santri.namaIbu || "").toLowerCase().includes(pencarian) ||
      (santri.cabangNama || "").toLowerCase().includes(pencarian);

    const cocokStatus = kategori === "Semua" || santri.status === kategori;
    const cocokCabang =
      filterCabang === "Semua" ||
      (filterCabang === "Belum ditentukan"
        ? !santri.cabangId
        : String(santri.cabangId) === filterCabang);
    const cocokKelas = cocokKelasSantri(santri, filterKelas, kelasTersedia);

    return cocokPencarian && cocokStatus && cocokCabang && cocokKelas;
  });

  const bukaFormTambah = () => {
    setIdDiedit(null);
    setForm(buatFormKosong());
    setFormErrors({});
    setDialogTerbuka(true);
    void muatDataKelas();
  };

  const bukaFormEdit = (santri) => {
    setIdDiedit(santri.id);
    setForm({
      nama: santri.nama,
      tempatLahir: santri.tempatLahir || "",
      tanggalLahir: santri.tanggalLahir || "",
      sekolah: santri.sekolah || "",
      kelasId: santri.kelasId ? String(santri.kelasId) : "",
      status: santri.status,
      namaAyah: santri.namaAyah || santri.wali || "",
      namaIbu: santri.namaIbu || "",
      kontak: santri.kontak || "",
      alamat: santri.alamat || "",
      cabangId: santri.cabangId ? String(santri.cabangId) : "",
    });
    setFormErrors({});
    setDialogTerbuka(true);
    void muatDataKelas();
  };

  const ubahField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === "cabangId" ? { kelasId: "" } : {}),
    }));
    setFormErrors((current) => {
      if (!current[field] && field !== "cabangId") return current;
      const next = { ...current };
      if (current[field]) {
        const error = getFieldError(field, value.trim());
        if (error) next[field] = error;
        else delete next[field];
      }
      if (field === "cabangId") delete next.kelasId;
      return next;
    });
  };

  const simpanSantri = async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(
      Object.entries(form).map(([field, value]) => [field, value.trim()]),
    );
    const errors = Object.fromEntries(
      Object.entries(payload)
        .map(([field, value]) => [field, getFieldError(field, value)])
        .filter(([, error]) => error),
    );
    setFormErrors(errors);
    if (Object.keys(errors).length) {
      return;
    }

    const nama = payload.nama;
    setSaving(true);
    try {
      if (idDiedit) {
        const santriDiperbarui = await updateSantri(idDiedit, payload);
        setDataSantri((data) =>
          data.map((santri) => santri.id === idDiedit ? santriDiperbarui : santri)
        );
        setToast({ open: true, message: `Data santri ${nama} berhasil diperbarui.`, severity: "success" });
      } else {
        const santriBaru = await createSantri(payload);
        setDataSantri((data) => [...data, santriBaru]);
        setToast({ open: true, message: `Santri baru ${nama} berhasil ditambahkan.`, severity: "success" });
      }
      setDialogTerbuka(false);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Data santri gagal disimpan.",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const hapusSantri = async () => {
    if (!santriDihapus) return;
    setDeleting(true);
    try {
      await deleteSantri(santriDihapus.id);
      setDataSantri((data) => data.filter((santri) => santri.id !== santriDihapus.id));
      setToast({ open: true, message: `Data santri ${santriDihapus.nama} berhasil dihapus.`, severity: "info" });
      setDialogHapusTerbuka(false);
      setSantriDihapus(null);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Data santri gagal dihapus.",
        severity: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout}>
      <Stack spacing={3} sx={{ width: "100%", maxWidth: 1280, mx: "auto", pb: 4 }}>
        {/* Header Title & Action */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          alignItems={{ sm: "center" }}
          justifyContent="space-between"
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "#1B2A1E" }}>
              Data & Manajemen Santri
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Pantau status santri, pembagian kelas, serta kontak wali santri RSQ-Kids.
            </Typography>
            <Typography variant="caption" sx={{ display: "block", color: "#526756", mt: 0.5 }}>
              Data induk seluruh periode · Periode aktif:{" "}
              {periodeLoading ? "memuat..." : periode ? `${periode.tahunAjaran}, Semester ${periode.semester}` : "belum tersedia"}
            </Typography>
          </Box>

        </Stack>
        {cabangError ? (
          <Alert
            severity="error"
            action={
              <Button
                onClick={() => {
                  setCabangLoading(true);
                  setCabangError("");
                  void muatDataCabang();
                }}
                sx={{ minHeight: 44 }}
              >
                Muat ulang
              </Button>
            }
          >
            {cabangError}
          </Alert>
        ) : !cabangLoading && dataCabang.length === 0 ? (
          <Alert
            severity="info"
            action={
              <Button onClick={() => onNavigate?.("Kelola Cabang")} sx={{ minHeight: 44 }}>
                Kelola cabang
              </Button>
            }
          >
            Tambahkan cabang terlebih dahulu sebelum mendaftarkan santri.
          </Alert>
        ) : null}
        {kelasError && (
          <Alert
            severity="error"
            action={
              <Button onClick={muatDataKelas} sx={{ minHeight: 44 }}>
                Muat ulang
              </Button>
            }
          >
            Daftar kelas gagal dimuat: {kelasError}
          </Alert>
        )}

        {/* Summary Cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              md: "repeat(3, minmax(0, 1fr))",
              lg: "repeat(5, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          {[
            { label: "Total Terdaftar", count: loading ? "..." : loadError ? "-" : totalSantri, icon: PeopleAltOutlined, color: "#2E6F40", bg: "#EBF5ED" },
            { label: "Kelas Pagi", count: loading ? "..." : loadError ? "-" : santriPagi, icon: WbSunnyOutlined, color: "#D97706", bg: "#FEF3C7" },
            { label: "Kelas Sore", count: loading ? "..." : loadError ? "-" : santriSore, icon: NightsStayOutlined, color: "#2563EB", bg: "#EFF6FF" },
            { label: "Kelas Malam", count: loading ? "..." : loadError ? "-" : santriMalam, icon: NightsStayOutlined, color: "#4F46E5", bg: "#EEF2FF" },
            { label: "Waiting List", count: loading ? "..." : loadError ? "-" : waitingList, icon: HourglassEmptyRounded, color: "#DC2626", bg: "#FEE2E2" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.label}
                sx={{
                  p: 2,
                  borderRadius: "14px",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
                  },
                }}
              >
                <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
                  <Stack
                    direction="row"
                    alignItems="flex-start"
                    justifyContent="space-between"
                    spacing={1.5}
                    sx={{ width: "100%" }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: "#6A7D6E" }}>
                        {item.label}
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800, mt: 1, color: "#1B2A1E" }}>
                        {item.count}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: "10px",
                        backgroundColor: item.bg,
                        color: item.color,
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon sx={{ fontSize: 18 }} />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Box>

        {/* Filter and Table Container */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: "18px",
            border: "1px solid #E5ECE4",
            backgroundColor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          {/* Controls Bar */}
          <Box sx={{ p: { xs: 2, sm: 2.75 }, borderBottom: "1px solid #EEF3ED" }}>
            <Stack spacing={1.5}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    md: "minmax(0, 1fr) minmax(200px, 240px) auto",
                  },
                  gap: 1.5,
                  alignItems: "center",
                }}
              >
                <TextField
                  fullWidth
                  size="small"
                  label="Cari santri"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Cari berdasarkan nama, NIS, atau wali..."
                  sx={{
                    minWidth: 0,
                    "& .MuiInputBase-root": { minHeight: 44 },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ color: "#7A8E7D", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                    endAdornment: keyword && (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          aria-label="Hapus kata kunci pencarian"
                          onClick={() => setKeyword("")}
                          sx={{ minWidth: 44, minHeight: 44 }}
                        >
                          <Clear fontSize="small" aria-hidden="true" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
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
                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  startIcon={<Add fontSize="small" />}
                  onClick={bukaFormTambah}
                  disabled={loading || cabangLoading || Boolean(cabangError) || dataCabang.length === 0}
                  sx={{
                    height: { xs: 44, sm: 48 },
                    minHeight: { xs: 44, sm: 48 },
                    px: 2,
                    fontSize: "0.875rem",
                    flexShrink: 0,
                    whiteSpace: "nowrap",
                    gridColumn: { xs: "1 / -1", md: "auto" },
                    justifySelf: { xs: "start", md: "end" },
                  }}
                >
                  Tambah Santri Baru
                </Button>
              </Box>
              <Box>
                <Stack spacing={1}>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <BusinessOutlined
                      sx={{ fontSize: 18, color: "primary.main" }}
                      aria-hidden="true"
                    />
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      Pilih Cabang
                    </Typography>
                    {cabangLoading && (
                      <Typography role="status" variant="caption" color="text.secondary">
                        Memuat daftar cabang...
                      </Typography>
                    )}
                  </Stack>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {opsiFilterCabang.map((cabang) => {
                      const active = filterCabang === cabang.id;
                      return (
                        <Chip
                          key={cabang.id}
                          label={cabang.label}
                          onClick={() => {
                            setFilterCabang(cabang.id);
                            setFilterKelas("Semua");
                          }}
                          clickable
                          disabled={cabangLoading || Boolean(cabangError)}
                          aria-pressed={active}
                          sx={{
                            minHeight: 44,
                            fontWeight: 700,
                            backgroundColor: active ? "primary.main" : "action.hover",
                            color: active ? "primary.contrastText" : "text.primary",
                            "&:hover": {
                              backgroundColor: active ? "primary.dark" : "action.selected",
                            },
                          }}
                        />
                      );
                    })}
                  </Box>
                </Stack>
              </Box>
              <Stack component="section" spacing={1} aria-label="Filter status santri">
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  Status Santri
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                  {[
                    { id: "Semua", label: "Semua Data" },
                    { id: "Waiting list", label: "Waiting List" },
                    { id: "Nonaktif", label: "Nonaktif" },
                  ].map((cat) => {
                    const active = kategori === cat.id;
                    return (
                      <Chip
                        key={cat.id}
                        label={cat.label}
                        onClick={() => setKategori(cat.id)}
                        clickable
                        aria-pressed={active}
                        sx={{
                          minHeight: 44,
                          cursor: "pointer",
                          fontWeight: 700,
                          fontSize: "0.8rem",
                          py: 0.5,
                          backgroundColor: active ? "#2E6F40" : "#F1F5F1",
                          color: active ? "#FFFFFF" : "#4A5E4E",
                          "&:hover": {
                            backgroundColor: active ? "#245A33" : "#E2EBE2",
                          },
                        }}
                      />
                    );
                  })}
                </Stack>
              </Stack>
            </Stack>
          </Box>

          {/* Table */}
          <Box sx={{ display: { xs: "block", md: "none" }, p: { xs: 1.5, sm: 2 } }}>
            {loading ? (
              <Stack role="status" aria-live="polite" direction="row" spacing={1.5} alignItems="center" sx={{ py: 4, justifyContent: "center" }}>
                <CircularProgress size={22} aria-hidden="true" />
                <Typography>Memuat data santri...</Typography>
              </Stack>
            ) : loadError ? (
              <Alert
                severity="error"
                action={
                  <Button onClick={() => void muatDataSantri()} sx={{ minHeight: 44 }}>
                    Coba lagi
                  </Button>
                }
              >
                {loadError}
              </Alert>
            ) : dataTampil.length === 0 ? (
              <Typography role="status" align="center" sx={{ py: 4 }}>
                {dataSantri.length === 0
                  ? "Belum ada data santri. Gunakan tombol Tambah Santri Baru untuk mengisi data."
                  : "Santri tidak ditemukan. Ubah kata kunci atau filter."}
              </Typography>
            ) : (
              <Stack spacing={1.5}>
                {dataTampil.map((santri) => (
                  <Paper key={santri.id} variant="outlined" sx={{ p: 2 }}>
                    <Stack direction="row" justifyContent="space-between" spacing={1} alignItems="flex-start">
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, overflowWrap: "anywhere" }}>
                          {santri.nama}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">{santri.id}</Typography>
                      </Box>
                      <Chip size="small" label={santri.status} />
                    </Stack>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                        gap: 1.5,
                        mt: 2,
                      }}
                    >
                      {[
                        [
                          "Kelas",
                          santri.kelasNama
                            ? `${santri.kelasNama} (${santri.kelasWaktu || santri.kelas})`
                            : `Belum dipilih (${santri.kelas})`,
                        ],
                        ["Cabang", santri.cabangNama || "Belum ditentukan"],
                        ["Tempat lahir", santri.tempatLahir],
                        ["Tanggal lahir", formatTanggalLahir(santri.tanggalLahir)],
                        ["Sekolah", santri.sekolah],
                        ["Nama ayah", santri.namaAyah || santri.wali],
                        ["Nama ibu", santri.namaIbu],
                        ["Nomor HP", santri.kontak],
                        ["Alamat", santri.alamat],
                      ].map(([label, value]) => (
                        <Box key={label} sx={{ minWidth: 0 }}>
                          <Typography variant="caption" color="text.secondary">{label}</Typography>
                          <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
                            {value || "-"}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                    <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 1.5 }}>
                      <Tooltip title="Edit data">
                        <IconButton
                          aria-label={`Edit data ${santri.nama}`}
                          onClick={() => bukaFormEdit(santri)}
                          sx={{ minWidth: 44, minHeight: 44, color: "#2563EB", backgroundColor: "#EFF6FF" }}
                        >
                          <EditOutlined aria-hidden="true" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Hapus santri">
                        <IconButton
                          aria-label={`Hapus data ${santri.nama}`}
                          onClick={() => {
                            setSantriDihapus(santri);
                            setDialogHapusTerbuka(true);
                          }}
                          sx={{ minWidth: 44, minHeight: 44, color: "#DC2626", backgroundColor: "#FEF2F2" }}
                        >
                          <Delete aria-hidden="true" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Box>

          <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
            <Table sx={{ minWidth: 1200 }}>
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ width: 60 }}>NO</TableCell>
                  <TableCell>NIS</TableCell>
                  <TableCell>NAMA SANTRI</TableCell>
                  <TableCell>TEMPAT LAHIR</TableCell>
                  <TableCell>TANGGAL LAHIR</TableCell>
                  <TableCell>SEKOLAH</TableCell>
                  <TableCell>KELAS</TableCell>
                  <TableCell>CABANG</TableCell>
                  <TableCell>NAMA AYAH</TableCell>
                  <TableCell>NAMA IBU</TableCell>
                  <TableCell>NOMOR HP</TableCell>
                  <TableCell>ALAMAT</TableCell>
                  <TableCell>STATUS</TableCell>
                  <TableCell align="center">AKSI</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={14} align="center" sx={{ py: 6 }}>
                      <Stack role="status" aria-live="polite" direction="row" spacing={1.5} alignItems="center" justifyContent="center">
                        <CircularProgress size={22} aria-hidden="true" />
                        <Typography>Memuat data santri...</Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : loadError ? (
                  <TableRow>
                    <TableCell colSpan={14}>
                      <Alert
                        severity="error"
                        action={
                          <Button onClick={() => void muatDataSantri()} sx={{ minHeight: 44 }}>
                            Coba lagi
                          </Button>
                        }
                      >
                        {loadError}
                      </Alert>
                    </TableCell>
                  </TableRow>
                ) : dataTampil.length > 0 ? (
                  dataTampil.map((santri, idx) => {
                    const isAktif = santri.status === "Aktif";
                    const initials = santri.nama
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("");

                    return (
                      <TableRow key={santri.id} hover>
                        <TableCell align="center" sx={{ color: "#8E9E90", fontWeight: 600 }}>
                          {idx + 1}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#2E6F40", fontSize: "0.84rem" }}>
                          {santri.id}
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
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 700, color: "#1A251D" }}>
                                {santri.nama}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ color: "#5E6E60", fontSize: "0.85rem" }}>
                          {santri.tempatLahir || "-"}
                        </TableCell>
                        <TableCell sx={{ color: "#5E6E60", fontSize: "0.85rem", whiteSpace: "nowrap" }}>
                          {formatTanggalLahir(santri.tanggalLahir)}
                        </TableCell>
                        <TableCell sx={{ color: "#5E6E60", fontSize: "0.85rem" }}>
                          {santri.sekolah || "-"}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={
                              santri.kelasNama
                                ? `${santri.kelasNama} (${santri.kelasWaktu || santri.kelas})`
                                : `Belum dipilih (${santri.kelas})`
                            }
                            size="small"
                            sx={{
                              backgroundColor: santri.kelas === "Pagi" ? "#FEF3C7" : "#EFF6FF",
                              color: santri.kelas === "Pagi" ? "#92400E" : "#1E40AF",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: "#5E6E60", fontSize: "0.85rem" }}>
                          {santri.cabangNama || "Belum ditentukan"}
                        </TableCell>
                        <TableCell sx={{ color: "#5E6E60", fontSize: "0.85rem" }}>
                          {santri.namaAyah || santri.wali || "-"}
                        </TableCell>
                        <TableCell sx={{ color: "#5E6E60", fontSize: "0.85rem" }}>
                          {santri.namaIbu || "-"}
                        </TableCell>
                        <TableCell sx={{ color: "#5E6E60", fontSize: "0.85rem", whiteSpace: "nowrap" }}>
                          {santri.kontak || "-"}
                        </TableCell>
                        <TableCell sx={{ color: "#5E6E60", fontSize: "0.85rem", minWidth: 200, maxWidth: 280 }}>
                          {santri.alamat || "-"}
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={santri.status}
                            sx={{
                              backgroundColor: isAktif ? "#DCFCE7" : "#FEE2E2",
                              color: isAktif ? "#166534" : "#991B1B",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Stack direction="row" spacing={0.5} justifyContent="center">
                            <Tooltip title="Edit data">
                              <IconButton
                                aria-label={`Edit data ${santri.nama}`}
                                onClick={() => bukaFormEdit(santri)}
                                sx={{
                                  minWidth: 44,
                                  minHeight: 44,
                                  color: "#2563EB",
                                  backgroundColor: "#EFF6FF",
                                  "&:hover": { backgroundColor: "#DBEAFE" },
                                }}
                              >
                                <EditOutlined fontSize="small" aria-hidden="true" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Hapus santri">
                              <IconButton
                                aria-label={`Hapus data ${santri.nama}`}
                                onClick={() => {
                                  setSantriDihapus(santri);
                                  setDialogHapusTerbuka(true);
                                }}
                                sx={{
                                  minWidth: 44,
                                  minHeight: 44,
                                  color: "#DC2626",
                                  backgroundColor: "#FEF2F2",
                                  "&:hover": { backgroundColor: "#FEE2E2" },
                                }}
                              >
                                <Delete fontSize="small" aria-hidden="true" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={14} align="center" sx={{ py: 6, color: "#8E9E90" }}>
                      {dataSantri.length === 0
                        ? "Belum ada data santri. Gunakan tombol Tambah Santri Baru untuk mengisi data."
                        : "Santri tidak ditemukan. Ubah kata kunci atau filter."}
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
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Menampilkan {dataTampil.length} dari total {dataSantri.length} santri terdaftar
            </Typography>
          </Box>
        </Paper>
      </Stack>

      {/* Modal Tambah / Edit */}
      <Dialog
        open={dialogTerbuka}
        onClose={() => !saving && setDialogTerbuka(false)}
        fullWidth
        maxWidth="md"
      >
        <Box component="form" noValidate onSubmit={simpanSantri}>
          <DialogTitle sx={{ fontWeight: 800, color: "#1B2A1E", pt: 3, px: 3 }}>
            {idDiedit ? "Perbarui Data Santri" : "Tambah Data Santri Baru"}
          </DialogTitle>
          <DialogContent sx={{ px: 3, pt: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Lengkapi data santri dan data wali santri.
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) 1px minmax(0, 1fr)" },
                columnGap: { xs: 0, sm: 3 },
              }}
            >
              <Stack spacing={1.5} sx={{ gridColumn: { xs: "1", sm: "1" } }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "text.primary" }}>
                  Data Santri
                </Typography>
                <TextField
                  required
                  fullWidth
                  label="Nama Santri"
                  placeholder="Nama lengkap santri"
                  error={Boolean(formErrors.nama)}
                  helperText={formErrors.nama}
                  value={form.nama}
                  onChange={(e) => ubahField("nama", e.target.value)}
                />
                <TextField
                  required
                  fullWidth
                  label="Tempat Lahir"
                  placeholder="Kota tempat lahir"
                  error={Boolean(formErrors.tempatLahir)}
                  helperText={formErrors.tempatLahir}
                  value={form.tempatLahir}
                  onChange={(e) => ubahField("tempatLahir", e.target.value)}
                />
                <TextField
                  required
                  fullWidth
                  type="date"
                  label="Tanggal Lahir"
                  error={Boolean(formErrors.tanggalLahir)}
                  helperText={formErrors.tanggalLahir}
                  value={form.tanggalLahir}
                  onChange={(e) => ubahField("tanggalLahir", e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  required
                  fullWidth
                  label="Sekolah"
                  placeholder="Nama sekolah"
                  error={Boolean(formErrors.sekolah)}
                  helperText={formErrors.sekolah}
                  value={form.sekolah}
                  onChange={(e) => ubahField("sekolah", e.target.value)}
                />
                <TextField
                  select
                  required
                  fullWidth
                  label="Cabang"
                  error={Boolean(formErrors.cabangId)}
                  helperText={
                    formErrors.cabangId ||
                    (cabangLoading
                      ? "Memuat daftar cabang..."
                      : dataCabang.length === 0
                        ? "Tambahkan cabang terlebih dahulu."
                        : "")
                  }
                  value={form.cabangId}
                  onChange={(e) => ubahField("cabangId", e.target.value)}
                  disabled={cabangLoading || Boolean(cabangError) || dataCabang.length === 0}
                >
                  {dataCabang.map((cabang) => (
                    <MenuItem key={cabang.id} value={String(cabang.id)}>
                      {cabang.nama}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  required
                  fullWidth
                  label="Pilihan Kelas"
                  error={Boolean(formErrors.kelasId)}
                  helperText={
                    formErrors.kelasId ||
                    (!form.cabangId
                      ? "Pilih cabang terlebih dahulu."
                      : kelasLoading
                        ? "Memuat daftar kelas..."
                        : kelasError ||
                          (kelasUntukCabang.length === 0
                          ? "Belum ada kelas di cabang ini. Tambahkan melalui menu Daftar Kelas."
                            : ""))
                  }
                  value={form.kelasId}
                  onChange={(e) => ubahField("kelasId", e.target.value)}
                  disabled={
                    !form.cabangId ||
                    kelasLoading ||
                    Boolean(kelasError) ||
                    kelasUntukCabang.length === 0
                  }
                >
                  {kelasUntukCabang.map((kelas) => (
                    <MenuItem key={kelas.id} value={String(kelas.id)}>
                      <Box sx={{ display: "flex", flexDirection: "column" }}>
                        <Typography variant="body2">
                          {kelas.nama} ({kelas.waktu})
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Jadwal: {kelas.jadwal}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  required
                  fullWidth
                  label="Status Santri"
                  error={Boolean(formErrors.status)}
                  helperText={formErrors.status}
                  value={form.status}
                  onChange={(e) => ubahField("status", e.target.value)}
                >
                  <MenuItem value="Aktif">Aktif</MenuItem>
                  <MenuItem value="Waiting list">Waiting List</MenuItem>
                  <MenuItem value="Nonaktif">Nonaktif</MenuItem>
                </TextField>
              </Stack>

              <Divider
                orientation="vertical"
                flexItem
                sx={{
                  gridColumn: { xs: "1", sm: "2" },
                  display: { xs: "none", sm: "block" },
                }}
              />

              <Stack spacing={1.5} sx={{ gridColumn: { xs: "1", sm: "3" } }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "text.primary" }}>
                  Data Wali Santri
                </Typography>
                <TextField
                  required
                  fullWidth
                  label="Nama Ayah"
                  placeholder="Nama ayah"
                  error={Boolean(formErrors.namaAyah)}
                  helperText={formErrors.namaAyah}
                  value={form.namaAyah}
                  onChange={(e) => ubahField("namaAyah", e.target.value)}
                />
                <TextField
                  required
                  fullWidth
                  label="Nama Ibu"
                  placeholder="Nama ibu"
                  error={Boolean(formErrors.namaIbu)}
                  helperText={formErrors.namaIbu}
                  value={form.namaIbu}
                  onChange={(e) => ubahField("namaIbu", e.target.value)}
                />
                <TextField
                  required
                  fullWidth
                  label="Nomor Handphone"
                  placeholder="Contoh: 0812-3456-7890"
                  error={Boolean(formErrors.kontak)}
                  helperText={formErrors.kontak}
                  value={form.kontak}
                  onChange={(e) => ubahField("kontak", e.target.value)}
                />
                <TextField
                  required
                  fullWidth
                  multiline
                  minRows={2}
                  label="Alamat Tempat Tinggal"
                  placeholder="Alamat lengkap"
                  error={Boolean(formErrors.alamat)}
                  helperText={formErrors.alamat}
                  value={form.alamat}
                  onChange={(e) => ubahField("alamat", e.target.value)}
                />
              </Stack>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 1 }}>
            <Button onClick={() => setDialogTerbuka(false)} sx={{ color: "#6A7D6E" }}>
              Kembali
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{
                minHeight: 44,
                backgroundColor: "#2E6F40",
                px: 3,
                "&:hover": { backgroundColor: "#235933" },
              }}
            >
              {saving ? "Menyimpan..." : idDiedit ? "Simpan Perubahan" : "Simpan Data Santri"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Modal Hapus */}
      <Dialog
        open={dialogHapusTerbuka}
        onClose={() => !deleting && setDialogHapusTerbuka(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, color: "#1B2A1E", pt: 3, px: 3 }}>
          Hapus Data Santri?
        </DialogTitle>
        <DialogContent sx={{ px: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Apakah Anda yakin ingin menghapus data santri{" "}
            <strong>{santriDihapus?.nama} ({santriDihapus?.id})</strong>? Tindakan ini tidak dapat dibatalkan.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setDialogHapusTerbuka(false)} disabled={deleting} sx={{ minHeight: 44, color: "#6A7D6E" }}>
            Batal
          </Button>
          <Button onClick={hapusSantri} color="error" variant="contained" disabled={deleting} sx={{ minHeight: 44 }}>
            {deleting ? "Menghapus..." : "Ya, Hapus Data"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} sx={{ borderRadius: "10px" }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </LayoutAdmin>
  );
}
