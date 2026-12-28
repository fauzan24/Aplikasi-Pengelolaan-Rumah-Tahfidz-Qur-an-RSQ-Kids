import { useCallback, useEffect, useState } from "react";
import {
  ArrowBack,
  Add,
  Clear,
  Delete,
  EditOutlined,
  InfoOutlined,
  Search,
  BusinessOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../../components/admin/LayoutAdmin";
import PaginasiTabel, { usePaginasi } from "../../components/PaginasiTabel";
import {
  createKelas,
  deleteKelas,
  getKelas,
  updateKelas,
} from "../../api/kelas";
import { getCabang } from "../../api/cabang";
import { getPengajar } from "../../api/pengajar";
import { getSantri } from "../../api/santri";
import { useKelas } from "../../context/KelasContext";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";

const formKosong = {
  nama: "",
  waktu: "Pagi",
  pengajarId: "",
  jadwal: "",
  ruangan: "",
  cabangId: "",
};

export default function DaftarKelas({ onNavigate, onLogout }) {
  const navigate = useNavigate();
  const { cabangId: cabangIdDetail } = useParams();
  const { setDataKelas: setKelasContext } = useKelas();
  const { periode, loading: periodeLoading } = usePeriodeAkademik();
  const [dataKelas, setDataKelas] = useState([]);
  const [kelasLoading, setKelasLoading] = useState(true);
  const [kelasError, setKelasError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [filterCabang, setFilterCabang] = useState("Semua");
  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [kelasDiedit, setKelasDiedit] = useState(null);
  const [kelasDihapus, setKelasDihapus] = useState(null);
  const [kelasDetail, setKelasDetail] = useState(null);
  const [santri, setSantri] = useState([]);
  const [pengajar, setPengajar] = useState([]);
  const [pengajarLoading, setPengajarLoading] = useState(true);
  const [pengajarError, setPengajarError] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [menghapus, setMenghapus] = useState(false);
  const [form, setForm] = useState(formKosong);
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [cabang, setCabang] = useState([]);
  const [cabangLoading, setCabangLoading] = useState(true);
  const [cabangError, setCabangError] = useState("");

  const terapkanDataKelas = useCallback((data) => {
    if (!Array.isArray(data)) {
      throw new Error("Respons daftar kelas tidak valid.");
    }
    setDataKelas(data);
    setKelasContext(data);
  }, [setKelasContext]);

  const muatKelas = useCallback(() => {
    setKelasLoading(true);
    setKelasError("");
    getKelas()
      .then(terapkanDataKelas)
      .catch((error) => {
        setKelasError(error.message || "Daftar kelas gagal dimuat.");
      })
      .finally(() => setKelasLoading(false));
  }, [terapkanDataKelas]);

  useEffect(() => {
    const controller = new AbortController();
    getKelas(controller.signal)
      .then(terapkanDataKelas)
      .catch((error) => {
        if (error.name !== "AbortError") {
          setKelasError(error.message || "Daftar kelas gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setKelasLoading(false);
      });
    return () => controller.abort();
  }, [terapkanDataKelas]);

  useEffect(() => {
    const controller = new AbortController();
    getSantri(controller.signal)
      .then((data) => {
        if (Array.isArray(data)) setSantri(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getCabang(controller.signal)
      .then(setCabang)
      .catch((error) => {
        if (error.name !== "AbortError") {
          setCabangError(error.message || "Daftar cabang gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCabangLoading(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getPengajar(controller.signal)
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("Respons daftar pengajar tidak valid.");
        }
        setPengajar(data);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setPengajarError(error.message || "Daftar pengajar gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setPengajarLoading(false);
      });
    return () => controller.abort();
  }, []);

  const muatCabang = () => {
    setCabangLoading(true);
    setCabangError("");
    getCabang()
      .then(setCabang)
      .catch((error) => {
        setCabangError(error.message || "Daftar cabang gagal dimuat.");
      })
      .finally(() => setCabangLoading(false));
  };

  const muatPengajar = () => {
    setPengajarLoading(true);
    setPengajarError("");
    getPengajar()
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("Respons daftar pengajar tidak valid.");
        }
        setPengajar(data);
      })
      .catch((error) => {
        setPengajarError(error.message || "Daftar pengajar gagal dimuat.");
      })
      .finally(() => setPengajarLoading(false));
  };

  const cabangDetail = cabang.find(
    (item) => String(item.id) === String(cabangIdDetail),
  );
  const kelasCabang = cabangIdDetail
    ? dataKelas.filter(
        (kelas) => String(kelas.cabangId) === String(cabangIdDetail),
      )
    : filterCabang === "Semua"
      ? dataKelas
      : filterCabang === "Belum ditentukan"
        ? dataKelas.filter((kelas) => !kelas.cabangId)
        : dataKelas.filter(
            (kelas) => String(kelas.cabangId) === filterCabang,
          );

  const dataTampil = kelasCabang.filter((kelas) => {
    const pencarian = keyword.trim().toLowerCase();
    const cocokPencarian = [
      kelas.nama,
      kelas.pengajar || "",
      kelas.jadwal,
      kelas.ruangan,
      kelas.cabangNama || "",
    ].some((nilai) => String(nilai).toLowerCase().includes(pencarian));
    const cocokKategori = kategori === "Semua" || kelas.waktu === kategori;

    return cocokPencarian && cocokKategori;
  });

  const paginasi = usePaginasi(dataTampil);

  const statistikKelasPerCabang = cabang.map((item) => ({
    ...item,
    jumlahKelas: dataKelas.filter(
      (kelas) => String(kelas.cabangId) === String(item.id),
    ).length,
  }));

  const bukaFormTambah = () => {
    setKelasDiedit(null);
    setForm({ ...formKosong, cabangId: cabangIdDetail || "" });
    setDialogTerbuka(true);
  };

  const bukaFormEdit = (kelas) => {
    setKelasDiedit(kelas);
    setForm({
      nama: kelas.nama,
      waktu: kelas.waktu,
      pengajarId: kelas.pengajarId ? String(kelas.pengajarId) : "",
      jadwal: kelas.jadwal,
      ruangan: kelas.ruangan,
      cabangId: kelas.cabangId ? String(kelas.cabangId) : "",
    });
    setDialogTerbuka(true);
  };

  const simpanKelas = async (event) => {
    event.preventDefault();
    const nilaiKelas = {
      nama: form.nama.trim(),
      waktu: form.waktu,
      pengajarId: form.pengajarId ? Number(form.pengajarId) : null,
      jadwal: form.jadwal.trim(),
      ruangan: form.ruangan.trim(),
      cabangId: Number(cabangIdDetail || form.cabangId),
    };

    if (
      !nilaiKelas.nama ||
      !nilaiKelas.jadwal ||
      !nilaiKelas.ruangan ||
      !nilaiKelas.cabangId ||
      Boolean(cabangIdDetail && !cabangDetail) ||
      !["Pagi", "Sore", "Malam"].includes(nilaiKelas.waktu)
    ) {
      setToast({
        open: true,
        message: "Lengkapi nama, waktu, cabang, jadwal, dan ruangan.",
        severity: "error",
      });
      return;
    }

    setMenyimpan(true);
    try {
      const tersimpan = kelasDiedit
        ? await updateKelas(kelasDiedit.id, nilaiKelas)
        : await createKelas(nilaiKelas);
      const dataTerbaru = kelasDiedit
        ? dataKelas.map((kelas) =>
            kelas.id === kelasDiedit.id ? tersimpan : kelas
          )
        : [...dataKelas, tersimpan];
      setDataKelas(dataTerbaru);
      setKelasContext(dataTerbaru);
      setToast({
        open: true,
        message: kelasDiedit
          ? `Data ${nilaiKelas.nama} berhasil diperbarui.`
          : `${nilaiKelas.nama} berhasil ditambahkan.`,
        severity: "success",
      });
      setDialogTerbuka(false);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Data kelas gagal disimpan.",
        severity: "error",
      });
    } finally {
      setMenyimpan(false);
    }
  };

  const hapusKelas = async () => {
    if (!kelasDihapus) return;
    setMenghapus(true);
    try {
      await deleteKelas(kelasDihapus.id);
      const dataTerbaru = dataKelas.filter((kelas) => kelas.id !== kelasDihapus.id);
      setDataKelas(dataTerbaru);
      setKelasContext(dataTerbaru);
      setToast({
        open: true,
        message: `Data ${kelasDihapus.nama} berhasil dihapus.`,
        severity: "info",
      });
      setKelasDihapus(null);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Data kelas gagal dihapus.",
        severity: "error",
      });
    } finally {
      setMenghapus(false);
    }
  };

  const formDisabled =
    kelasLoading ||
    Boolean(kelasError) ||
    cabangLoading ||
    Boolean(cabangError) ||
    cabang.length === 0 ||
    Boolean(cabangIdDetail && !cabangDetail);

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout}>
      <Stack spacing={2.5} sx={{ width: "100%", maxWidth: 1280, mx: "auto", pb: 4 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "text.primary" }}>
              {cabangIdDetail
                ? cabangDetail
                  ? `Kelas Cabang ${cabangDetail.nama}`
                  : "Detail Cabang"
                : "Daftar Kelas"}
            </Typography>
            {cabangIdDetail && cabangDetail && (
              <Typography variant="body2" color="text.secondary">
                {cabangDetail.alamat || "Kelola kelas yang berada di cabang ini."}
              </Typography>
            )}
            <Typography variant="caption" sx={{ display: "block", color: "#526756", mt: 0.5 }}>
              Data induk seluruh periode · Periode aktif:{" "}
              {periodeLoading ? "memuat..." : periode ? `${periode.tahunAjaran}, Semester ${periode.semester}` : "belum tersedia"}
            </Typography>
          </Box>
          {cabangIdDetail && (
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate("/admin/kelola-cabang")}
              sx={{ minHeight: 44, alignSelf: { xs: "stretch", sm: "auto" } }}
            >
              Kembali ke Daftar Cabang
            </Button>
          )}
        </Stack>
        {kelasError ? (
          <Alert
            severity="error"
            action={
              <Button onClick={muatKelas} sx={{ minHeight: 44 }}>
                Muat ulang
              </Button>
            }
          >
            {kelasError}
          </Alert>
        ) : kelasLoading ? (
          <Alert severity="info" role="status">Memuat daftar kelas...</Alert>
        ) : null}
        {cabangError ? (
          <Alert
            severity="error"
            action={
              <Button onClick={muatCabang} sx={{ minHeight: 44 }}>
                Muat ulang
              </Button>
            }
          >
            {cabangError}
          </Alert>
        ) : cabangLoading ? (
          <Alert severity="info" role="status">Memuat daftar cabang...</Alert>
        ) : null}
        {!cabangIdDetail &&
          !cabangLoading &&
          !cabangError &&
          cabang.length === 0 && (
          <Alert
            severity="info"
            action={
              <Button onClick={() => onNavigate?.("Kelola Cabang")} sx={{ minHeight: 44 }}>
                Kelola cabang
              </Button>
            }
          >
            Tambahkan cabang terlebih dahulu untuk mengatur kelas.
          </Alert>
        )}
        {cabangIdDetail &&
          !cabangLoading &&
          !cabangError &&
          !cabangDetail && (
            <Alert severity="error">
              Cabang tidak ditemukan. Kembali ke daftar cabang untuk memilih cabang lain.
            </Alert>
          )}
        {pengajarError ? (
          <Alert
            severity="error"
            action={
              <Button onClick={muatPengajar} sx={{ minHeight: 44 }}>
                Muat ulang
              </Button>
            }
          >
            {pengajarError}
          </Alert>
        ) : !pengajarLoading && pengajar.length === 0 ? (
          <Alert severity="info">
            Belum ada data pengajar. Kelas tetap dapat ditambahkan tanpa pengajar.
          </Alert>
        ) : null}

        {!cabangIdDetail &&
          !kelasLoading &&
          !kelasError &&
          !cabangLoading &&
          !cabangError &&
          cabang.length > 0 && (
            <Box component="section" aria-labelledby="statistik-kelas-cabang">
              <Typography
                id="statistik-kelas-cabang"
                variant="h6"
                sx={{ mb: 1.25, fontWeight: 700 }}
              >
                Jumlah Kelas per Cabang
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 1.5,
                }}
              >
                {statistikKelasPerCabang.map((item) => (
                  <Paper
                    key={item.id}
                    elevation={0}
                    role="group"
                    aria-label={`${item.nama}: ${item.jumlahKelas} kelas`}
                    sx={{
                      p: 2,
                      border: 1,
                      borderColor: "divider",
                      borderRadius: 2,
                      backgroundColor: "background.paper",
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      {item.nama}
                    </Typography>
                    <Stack direction="row" spacing={0.75} alignItems="baseline">
                      <Typography variant="h5" sx={{ fontWeight: 800 }}>
                        {item.jumlahKelas}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        kelas
                      </Typography>
                    </Stack>
                  </Paper>
                ))}
              </Box>
            </Box>
          )}

          {!cabangIdDetail && (
            <Stack
              component="section"
              spacing={1}
              aria-labelledby="daftar-kelas-filter-cabang"
            >
              
              <Typography
                id="daftar-kelas-filter-cabang"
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
                  { id: "Semua", label: "Semua Cabang" },
                  ...(dataKelas.some((kelas) => !kelas.cabangId)
                    ? [{ id: "Belum ditentukan", label: "Belum ditentukan" }]
                    : []),
                  ...cabang.map((item) => ({
                    id: String(item.id),
                    label: item.nama,
                  })),
                ].map((item) => {
                  const active = filterCabang === item.id;
                  return (
                    <Button
                      key={item.id}
                      onClick={() => setFilterCabang(item.id)}
                      disabled={
                        cabangLoading || Boolean(cabangError) || cabang.length === 0
                      }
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
                      {item.label}
                    </Button>
                  );
                })}
              </Box>
            </Stack>
          )}
        </Stack>

        <Stack spacing={1.5}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.5}
            sx={{ alignItems: { md: "center" } }}
          >
            <Button
              variant="contained"
              color="primary"
              startIcon={<Add />}
              onClick={bukaFormTambah}
              disabled={formDisabled}
              sx={{ minHeight: 44, flexShrink: 0 }}
            >
              Tambah Data Kelas
            </Button>

            <TextField
              size="small"
              fullWidth
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Cari nama kelas, pengajar, atau jadwal"
              inputProps={{ "aria-label": "Cari nama kelas, pengajar, atau jadwal" }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    {keyword ? (
                      <IconButton
                        size="small"
                        aria-label="Hapus pencarian"
                        onClick={() => setKeyword("")}
                        sx={{ minWidth: 44, minHeight: 44 }}
                      >
                        <Clear fontSize="small" />
                      </IconButton>
                    ) : (
                      <Search sx={{ color: "text.secondary", fontSize: 20 }} />
                    )}
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              select
              size="small"
              label="Kategori"
              value={kategori}
              onChange={(event) => setKategori(event.target.value)}
              sx={{ width: { xs: "100%", md: 160 }, flexShrink: 0 }}
            >
              <MenuItem value="Semua">Semua</MenuItem>
              <MenuItem value="Pagi">Kelas Pagi</MenuItem>
              <MenuItem value="Sore">Kelas Sore</MenuItem>
              <MenuItem value="Malam">Kelas Malam</MenuItem>
            </TextField>
          </Stack>

          

        <Paper
          elevation={0}
          sx={{
            overflow: "hidden",
            border: 1,
            borderColor: "divider",
            borderRadius: 2,
            backgroundColor: "background.paper",
          }}
        >
          <TableContainer>
            <Table sx={{ minWidth: 760 }}>
              <TableHead>
                <TableRow
                  sx={{
                    "& .MuiTableCell-head": {
                      backgroundColor: "primary.main",
                      color: "primary.contrastText",
                      fontSize: "0.78rem",
                    },
                  }}
                >
                  <TableCell align="center" sx={{ width: 64 }}>No</TableCell>
                  <TableCell>Nama Kelas</TableCell>
                  <TableCell>Cabang</TableCell>
                  <TableCell>Pengajar</TableCell>
                  <TableCell>Jadwal</TableCell>
                  <TableCell>Ruangan</TableCell>
                  <TableCell align="center" sx={{ width: 120 }}>Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {kelasLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        Memuat daftar kelas...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : dataTampil.length > 0 ? (
                  paginasi.pagedItems.map((kelas, index) => (
                    <TableRow key={kelas.id} hover>
                      <TableCell align="center" sx={{ color: "text.secondary" }}>
                        {index + 1}.
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.75} alignItems="flex-start">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {kelas.nama}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>{kelas.cabangNama || "Belum ditentukan"}</TableCell>
                      <TableCell>{kelas.pengajar || "Belum ditentukan"}</TableCell>
                      <TableCell sx={{ color: "text.secondary" }}>
                        {kelas.jadwal}
                      </TableCell>
                      <TableCell sx={{ color: "text.secondary" }}>
                        {kelas.ruangan}
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.75} justifyContent="center">
                          <Tooltip title="Info kelas">
                            <IconButton
                              size="small"
                              aria-label={`Info ${kelas.nama}`}
                              onClick={() => navigate(`/admin/daftar-kelas/${kelas.id}`)}
                              sx={{
                                minWidth: 44,
                                minHeight: 44,
                                color: "info.main",
                                backgroundColor: "action.hover",
                                "&:hover": { backgroundColor: "info.light" },
                              }}
                            >
                              <InfoOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit kelas">
                            <IconButton
                              size="small"
                              aria-label={`Edit ${kelas.nama}`}
                              onClick={() => bukaFormEdit(kelas)}
                              disabled={formDisabled}
                              sx={{
                                minWidth: 44,
                                minHeight: 44,
                                color: "primary.main",
                                backgroundColor: "action.hover",
                                "&:hover": { backgroundColor: "success.light" },
                              }}
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Hapus kelas">
                            <IconButton
                              size="small"
                              aria-label={`Hapus ${kelas.nama}`}
                              onClick={() => setKelasDihapus(kelas)}
                              sx={{
                                minWidth: 44,
                                minHeight: 44,
                                color: "error.main",
                                backgroundColor: "error.light",
                                "&:hover": {
                                  backgroundColor: "error.light",
                                  filter: "brightness(0.96)",
                                },
                              }}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        {keyword ||
                        kategori !== "Semua" ||
                        (!cabangIdDetail && filterCabang !== "Semua")
                          ? "Tidak ada data kelas yang cocok dengan pencarian atau filter."
                          : cabangIdDetail
                            ? "Belum ada kelas di cabang ini. Tambahkan kelas untuk memulai."
                            : "Belum ada data kelas. Tambahkan kelas untuk memulai."}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <PaginasiTabel
            count={dataTampil.length}
            page={paginasi.page}
            rowsPerPage={paginasi.rowsPerPage}
            onPageChange={paginasi.setPage}
            onRowsPerPageChange={(rows) => {
              paginasi.setRowsPerPage(rows);
              paginasi.setPage(0);
            }}
          />
          <Box sx={{ px: 2.5, py: 1.5, borderTop: 1, borderColor: "divider" }}>
            <Typography variant="caption" color="text.secondary">
              Menampilkan {dataTampil.length} dari {kelasCabang.length} kelas
            </Typography>
          </Box>
        </Paper>
      </Stack>

      <Dialog
        open={Boolean(kelasDetail)}
        onClose={() => setKelasDetail(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Detail Info Kelas</DialogTitle>
        {kelasDetail && (() => {
          const santriKelas = santri.filter(
            (s) => String(s.kelasId) === String(kelasDetail.id),
          );
          return (
            <DialogContent dividers>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {kelasDetail.nama}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {kelasDetail.waktu} · {kelasDetail.jadwal} · {kelasDetail.ruangan}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cabang: {kelasDetail.cabangNama || "-"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Pengajar
                  </Typography>
                  <Typography variant="body2">
                    {kelasDetail.pengajar || "Belum ditentukan"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
                    Santri Terdaftar ({santriKelas.length})
                  </Typography>
                  {santriKelas.length > 0 ? (
                    <Stack spacing={0.75}>
                      {santriKelas.map((s) => (
                        <Paper key={s.id} variant="outlined" sx={{ p: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {s.nama} ({s.id})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Status: {s.status}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Belum ada santri yang terdaftar di kelas ini.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </DialogContent>
          );
        })()}
        <DialogActions>
          <Button onClick={() => setKelasDetail(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={dialogTerbuka}
        onClose={() => {
          if (!menyimpan) setDialogTerbuka(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={simpanKelas}>
          <Dialog
        open={Boolean(kelasDetail)}
        onClose={() => setKelasDetail(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Detail Info Kelas</DialogTitle>
        {kelasDetail && (() => {
          const santriKelas = santri.filter(
            (s) => String(s.kelasId) === String(kelasDetail.id),
          );
          return (
            <DialogContent dividers>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {kelasDetail.nama}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {kelasDetail.waktu} · {kelasDetail.jadwal} · {kelasDetail.ruangan}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cabang: {kelasDetail.cabangNama || "-"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Pengajar
                  </Typography>
                  <Typography variant="body2">
                    {kelasDetail.pengajar || "Belum ditentukan"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
                    Santri Terdaftar ({santriKelas.length})
                  </Typography>
                  {santriKelas.length > 0 ? (
                    <Stack spacing={0.75}>
                      {santriKelas.map((s) => (
                        <Paper key={s.id} variant="outlined" sx={{ p: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {s.nama} ({s.id})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Status: {s.status}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Belum ada santri yang terdaftar di kelas ini.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </DialogContent>
          );
        })()}
        <DialogActions>
          <Button onClick={() => setKelasDetail(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>

      <DialogTitle sx={{ fontWeight: 800 }}>
            {kelasDiedit ? "Edit Data Kelas" : "Tambah Data Kelas"}
          </DialogTitle>
          <Dialog
        open={Boolean(kelasDetail)}
        onClose={() => setKelasDetail(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Detail Info Kelas</DialogTitle>
        {kelasDetail && (() => {
          const santriKelas = santri.filter(
            (s) => String(s.kelasId) === String(kelasDetail.id),
          );
          return (
            <DialogContent dividers>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {kelasDetail.nama}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {kelasDetail.waktu} · {kelasDetail.jadwal} · {kelasDetail.ruangan}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cabang: {kelasDetail.cabangNama || "-"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Pengajar
                  </Typography>
                  <Typography variant="body2">
                    {kelasDetail.pengajar || "Belum ditentukan"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
                    Santri Terdaftar ({santriKelas.length})
                  </Typography>
                  {santriKelas.length > 0 ? (
                    <Stack spacing={0.75}>
                      {santriKelas.map((s) => (
                        <Paper key={s.id} variant="outlined" sx={{ p: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {s.nama} ({s.id})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Status: {s.status}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Belum ada santri yang terdaftar di kelas ini.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </DialogContent>
          );
        })()}
        <DialogActions>
          <Button onClick={() => setKelasDetail(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>

      <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                autoFocus
                required
                label="Nama Kelas"
                value={form.nama}
                onChange={(event) =>
                  setForm((nilai) => ({ ...nilai, nama: event.target.value }))
                }
                fullWidth
              />
              <TextField
                select
                required
                label="Kategori Waktu"
                value={form.waktu}
                onChange={(event) =>
                  setForm((nilai) => ({ ...nilai, waktu: event.target.value }))
                }
                fullWidth
              >
                <MenuItem value="Pagi">Kelas Pagi</MenuItem>
                <MenuItem value="Sore">Kelas Sore</MenuItem>
                <MenuItem value="Malam">Kelas Malam</MenuItem>
              </TextField>
              <TextField
                select
                label="Pengajar (Opsional)"
                value={form.pengajarId}
                onChange={(event) =>
                  setForm((nilai) => ({ ...nilai, pengajarId: event.target.value }))
                }
                fullWidth
                disabled={
                  pengajarLoading ||
                  Boolean(pengajarError)
                }
                slotProps={{
                  select: { displayEmpty: true },
                  inputLabel: { shrink: true },
                }}
                helperText={
                  pengajarLoading
                    ? "Memuat daftar pengajar..."
                    : pengajarError
                      ? "Daftar pengajar gagal dimuat. Kelas tetap dapat disimpan tanpa pengajar."
                      : pengajar.length === 0
                        ? "Belum ada pengajar. Kelas tetap dapat disimpan tanpa pengajar."
                        : kelasLoading
                          ? "Memuat jumlah kelas pengajar..."
                          : kelasError
                            ? "Jumlah kelas pengajar gagal dimuat."
                            : "Jumlah kelas yang diajar ditampilkan di setiap pilihan."
                }
              >
                <MenuItem value="">Tanpa pengajar</MenuItem>
                {pengajar.map((item) => {
                  const jumlahKelas = dataKelas.filter(
                    (kelas) => String(kelas.pengajarId) === String(item.id),
                  ).length;

                  return (
                    <MenuItem key={item.id} value={String(item.id)}>
                      {item.nama} ·{" "}
                      {kelasLoading
                        ? "memuat jumlah kelas..."
                        : kelasError
                          ? "jumlah kelas tidak tersedia"
                          : `(${jumlahKelas} kelas)`}
                    </MenuItem>
                  );
                })}
              </TextField>
              <TextField
                select
                required
                label="Cabang"
                value={form.cabangId}
                onChange={(event) =>
                  setForm((nilai) => ({ ...nilai, cabangId: event.target.value }))
                }
                fullWidth
                disabled={
                  Boolean(cabangIdDetail) ||
                  cabangLoading ||
                  Boolean(cabangError) ||
                  cabang.length === 0
                }
                helperText={
                  cabangIdDetail
                    ? `Cabang tetap: ${cabangDetail?.nama || ""}`
                    : cabangLoading
                    ? "Memuat daftar cabang..."
                    : cabangError
                      ? "Daftar cabang gagal dimuat."
                      : cabang.length === 0
                        ? "Tambahkan cabang terlebih dahulu."
                        : ""
                }
              >
                {cabang.map((item) => (
                  <MenuItem key={item.id} value={String(item.id)}>
                    {item.nama}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                required
                label="Jadwal"
                placeholder="Contoh: Senin - Kamis, 08.00 - 10.00"
                value={form.jadwal}
                onChange={(event) =>
                  setForm((nilai) => ({ ...nilai, jadwal: event.target.value }))
                }
                fullWidth
              />
              <TextField
                required
                label="Ruangan"
                value={form.ruangan}
                onChange={(event) =>
                  setForm((nilai) => ({ ...nilai, ruangan: event.target.value }))
                }
                fullWidth
              />
            </Stack>
          </DialogContent>
          <Dialog
        open={Boolean(kelasDetail)}
        onClose={() => setKelasDetail(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Detail Info Kelas</DialogTitle>
        {kelasDetail && (() => {
          const santriKelas = santri.filter(
            (s) => String(s.kelasId) === String(kelasDetail.id),
          );
          return (
            <DialogContent dividers>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {kelasDetail.nama}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {kelasDetail.waktu} · {kelasDetail.jadwal} · {kelasDetail.ruangan}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cabang: {kelasDetail.cabangNama || "-"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Pengajar
                  </Typography>
                  <Typography variant="body2">
                    {kelasDetail.pengajar || "Belum ditentukan"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
                    Santri Terdaftar ({santriKelas.length})
                  </Typography>
                  {santriKelas.length > 0 ? (
                    <Stack spacing={0.75}>
                      {santriKelas.map((s) => (
                        <Paper key={s.id} variant="outlined" sx={{ p: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {s.nama} ({s.id})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Status: {s.status}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Belum ada santri yang terdaftar di kelas ini.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </DialogContent>
          );
        })()}
        <DialogActions>
          <Button onClick={() => setKelasDetail(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>

      <DialogActions sx={{ p: 3, pt: 2 }}>
            <Button
              onClick={() => setDialogTerbuka(false)}
              color="inherit"
              disabled={menyimpan}
            >
              Batal
            </Button>
            <Button type="submit" variant="contained" disabled={menyimpan || formDisabled}>
              {menyimpan ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={Boolean(kelasDetail)}
        onClose={() => setKelasDetail(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Detail Info Kelas</DialogTitle>
        {kelasDetail && (() => {
          const santriKelas = santri.filter(
            (s) => String(s.kelasId) === String(kelasDetail.id),
          );
          return (
            <DialogContent dividers>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {kelasDetail.nama}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {kelasDetail.waktu} · {kelasDetail.jadwal} · {kelasDetail.ruangan}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cabang: {kelasDetail.cabangNama || "-"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Pengajar
                  </Typography>
                  <Typography variant="body2">
                    {kelasDetail.pengajar || "Belum ditentukan"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
                    Santri Terdaftar ({santriKelas.length})
                  </Typography>
                  {santriKelas.length > 0 ? (
                    <Stack spacing={0.75}>
                      {santriKelas.map((s) => (
                        <Paper key={s.id} variant="outlined" sx={{ p: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {s.nama} ({s.id})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Status: {s.status}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Belum ada santri yang terdaftar di kelas ini.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </DialogContent>
          );
        })()}
        <DialogActions>
          <Button onClick={() => setKelasDetail(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(kelasDihapus)}
        onClose={() => {
          if (!menghapus) setKelasDihapus(null);
        }}
        fullWidth
        maxWidth="xs"
      >
        <Dialog
        open={Boolean(kelasDetail)}
        onClose={() => setKelasDetail(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Detail Info Kelas</DialogTitle>
        {kelasDetail && (() => {
          const santriKelas = santri.filter(
            (s) => String(s.kelasId) === String(kelasDetail.id),
          );
          return (
            <DialogContent dividers>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {kelasDetail.nama}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {kelasDetail.waktu} · {kelasDetail.jadwal} · {kelasDetail.ruangan}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cabang: {kelasDetail.cabangNama || "-"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Pengajar
                  </Typography>
                  <Typography variant="body2">
                    {kelasDetail.pengajar || "Belum ditentukan"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
                    Santri Terdaftar ({santriKelas.length})
                  </Typography>
                  {santriKelas.length > 0 ? (
                    <Stack spacing={0.75}>
                      {santriKelas.map((s) => (
                        <Paper key={s.id} variant="outlined" sx={{ p: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {s.nama} ({s.id})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Status: {s.status}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Belum ada santri yang terdaftar di kelas ini.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </DialogContent>
          );
        })()}
        <DialogActions>
          <Button onClick={() => setKelasDetail(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>

      <DialogTitle sx={{ fontWeight: 800 }}>Hapus Data Kelas?</DialogTitle>
        <Dialog
        open={Boolean(kelasDetail)}
        onClose={() => setKelasDetail(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Detail Info Kelas</DialogTitle>
        {kelasDetail && (() => {
          const santriKelas = santri.filter(
            (s) => String(s.kelasId) === String(kelasDetail.id),
          );
          return (
            <DialogContent dividers>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {kelasDetail.nama}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {kelasDetail.waktu} · {kelasDetail.jadwal} · {kelasDetail.ruangan}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cabang: {kelasDetail.cabangNama || "-"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Pengajar
                  </Typography>
                  <Typography variant="body2">
                    {kelasDetail.pengajar || "Belum ditentukan"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
                    Santri Terdaftar ({santriKelas.length})
                  </Typography>
                  {santriKelas.length > 0 ? (
                    <Stack spacing={0.75}>
                      {santriKelas.map((s) => (
                        <Paper key={s.id} variant="outlined" sx={{ p: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {s.nama} ({s.id})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Status: {s.status}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Belum ada santri yang terdaftar di kelas ini.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </DialogContent>
          );
        })()}
        <DialogActions>
          <Button onClick={() => setKelasDetail(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>

      <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Data {kelasDihapus?.nama} akan dihapus dari database.
          </Typography>
        </DialogContent>
        <Dialog
        open={Boolean(kelasDetail)}
        onClose={() => setKelasDetail(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Detail Info Kelas</DialogTitle>
        {kelasDetail && (() => {
          const santriKelas = santri.filter(
            (s) => String(s.kelasId) === String(kelasDetail.id),
          );
          return (
            <DialogContent dividers>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {kelasDetail.nama}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {kelasDetail.waktu} · {kelasDetail.jadwal} · {kelasDetail.ruangan}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cabang: {kelasDetail.cabangNama || "-"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Pengajar
                  </Typography>
                  <Typography variant="body2">
                    {kelasDetail.pengajar || "Belum ditentukan"}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
                    Santri Terdaftar ({santriKelas.length})
                  </Typography>
                  {santriKelas.length > 0 ? (
                    <Stack spacing={0.75}>
                      {santriKelas.map((s) => (
                        <Paper key={s.id} variant="outlined" sx={{ p: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {s.nama} ({s.id})
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Status: {s.status}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Belum ada santri yang terdaftar di kelas ini.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </DialogContent>
          );
        })()}
        <DialogActions>
          <Button onClick={() => setKelasDetail(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>

      <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button onClick={() => setKelasDihapus(null)} color="inherit" disabled={menghapus}>
            Batal
          </Button>
          <Button onClick={hapusKelas} variant="contained" color="error" disabled={menghapus}>
            {menghapus ? "Menghapus..." : "Hapus"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((nilai) => ({ ...nilai, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((nilai) => ({ ...nilai, open: false }))}
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </LayoutAdmin>
  );
}
