import { useCallback, useEffect, useState } from "react";
import {
  Add,
  BusinessOutlined,
  Clear,
  Delete,
  EditOutlined,
  Search,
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
import LayoutAdmin from "../../components/admin/LayoutAdmin";
import PaginasiTabel, { usePaginasi } from "../../components/PaginasiTabel";
import { getCabang } from "../../api/cabang";
import { getKelas } from "../../api/kelas";
import {
  createPengajar,
  deletePengajar,
  getPengajar,
  updatePengajar,
} from "../../api/pengajar";
import { usePengajar } from "../../context/PengajarContext";

const formKosong = {
  nama: "",
  noHp: "",
  cabangId: "",
  kelasPertamaId: "",
  kelasKeduaId: "",
};

const normalisasiJadwal = (jadwal) =>
  String(jadwal || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

export default function DataPengajar({ onNavigate, onLogout }) {
  const { setDataPengajar: setPengajarContext } = usePengajar();
  const [dataPengajar, setDataPengajar] = useState([]);
  const [pengajarLoading, setPengajarLoading] = useState(true);
  const [pengajarError, setPengajarError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [filterCabang, setFilterCabang] = useState("Semua");
  const [dataCabang, setDataCabang] = useState([]);
  const [cabangLoading, setCabangLoading] = useState(true);
  const [cabangError, setCabangError] = useState("");
  const [dataKelas, setDataKelas] = useState([]);
  const [kelasLoading, setKelasLoading] = useState(true);
  const [kelasError, setKelasError] = useState("");
  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [pengajarDiedit, setPengajarDiedit] = useState(null);
  const [pengajarDihapus, setPengajarDihapus] = useState(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const [menghapus, setMenghapus] = useState(false);
  const [form, setForm] = useState(formKosong);
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const namaCabang = (pengajar) =>
    dataCabang.find((cabang) => String(cabang.id) === String(pengajar.cabangId))?.nama ||
    pengajar.cabangNama ||
    "Belum ditentukan";

  const terapkanDataPengajar = useCallback((data) => {
    if (!Array.isArray(data)) {
      throw new Error("Respons daftar pengajar tidak valid.");
    }
    setDataPengajar(data);
    setPengajarContext(data);
  }, [setPengajarContext]);

  const muatPengajar = useCallback(() => {
    setPengajarLoading(true);
    setPengajarError("");
    getPengajar()
      .then(terapkanDataPengajar)
      .catch((error) => {
        setPengajarError(error.message || "Daftar pengajar gagal dimuat.");
      })
      .finally(() => setPengajarLoading(false));
  }, [terapkanDataPengajar]);

  useEffect(() => {
    const controller = new AbortController();
    getPengajar(controller.signal)
      .then(terapkanDataPengajar)
      .catch((error) => {
        if (error.name !== "AbortError") {
          setPengajarError(error.message || "Daftar pengajar gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setPengajarLoading(false);
      });
    return () => controller.abort();
  }, [terapkanDataPengajar]);

  useEffect(() => {
    const controller = new AbortController();
    getCabang(controller.signal)
      .then(setDataCabang)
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

  const muatCabang = async () => {
    setCabangLoading(true);
    setCabangError("");
    try {
      setDataCabang(await getCabang());
    } catch (error) {
      setCabangError(error.message || "Daftar cabang gagal dimuat.");
    } finally {
      setCabangLoading(false);
    }
  };

  const fetchKelas = useCallback((signal) => {
    getKelas(signal)
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("Respons daftar kelas tidak valid.");
        }
        setDataKelas(data);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setKelasError(error.message || "Daftar kelas gagal dimuat.");
        }
      })
      .finally(() => {
        if (!signal?.aborted) setKelasLoading(false);
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchKelas(controller.signal);
    return () => controller.abort();
  }, [fetchKelas]);

  const muatKelas = () => {
    setKelasLoading(true);
    setKelasError("");
    fetchKelas();
  };

  const kelasUntukPengajar = (pengajar) =>
    dataKelas.filter(
      (kelas) => String(kelas.pengajarId) === String(pengajar.id),
    );

  const dataTampil = dataPengajar.filter((pengajar) => {
    const pencarian = keyword.trim().toLowerCase();
    const cocokPencarian =
      pengajar.nama.toLowerCase().includes(pencarian) ||
      pengajar.noHp.toLowerCase().includes(pencarian) ||
      namaCabang(pengajar).toLowerCase().includes(pencarian) ||
      kelasUntukPengajar(pengajar).some((kelas) =>
        `${kelas.nama} ${kelas.jadwal}`.toLowerCase().includes(pencarian),
      );
    const cocokKategori =
      kategori === "Semua" ||
      kelasUntukPengajar(pengajar).some((kelas) => kelas.waktu === kategori);
    const cocokCabang =
      filterCabang === "Semua" ||
      (filterCabang === "Belum ditentukan"
        ? !pengajar.cabangId
        : String(pengajar.cabangId) === filterCabang);

    return cocokPencarian && cocokKategori && cocokCabang;
  });

  const paginasi = usePaginasi(dataTampil);

  const kelasDiCabang = dataKelas.filter(
    (kelas) => String(kelas.cabangId) === form.cabangId,
  );
  const pengajarMemilikiKelas = Boolean(
    pengajarDiedit &&
      dataKelas.some(
        (kelas) => String(kelas.pengajarId) === String(pengajarDiedit.id),
      ),
  );
  const cabangPengajarTerkunci =
    Boolean(pengajarDiedit) &&
    (kelasLoading || Boolean(kelasError) || pengajarMemilikiKelas);
  const kelasPertama = dataKelas.find(
    (kelas) => String(kelas.id) === form.kelasPertamaId,
  );
  const kelasKedua = dataKelas.find(
    (kelas) => String(kelas.id) === form.kelasKeduaId,
  );
  const kelasTersimpanUntukPengajar = kelasDiCabang.filter(
    (kelas) =>
      pengajarDiedit &&
      String(kelas.pengajarId) === String(pengajarDiedit.id),
  );
  const kelasIdsTersimpan = new Set(
    kelasTersimpanUntukPengajar.map((kelas) => String(kelas.id)),
  );
  const kelasYangBisaDipilih = kelasDiCabang.filter(
    (kelas) =>
      !kelas.pengajarId ||
      String(kelas.pengajarId) === String(pengajarDiedit?.id),
  );
  const kelasSelektorDisabled =
    !form.cabangId ||
    kelasLoading ||
    Boolean(kelasError) ||
    kelasDiCabang.length === 0 ||
    kelasYangBisaDipilih.length === 0;
  const helperKelas = !form.cabangId
    ? "Pilih cabang terlebih dahulu."
    : kelasLoading
      ? "Memuat daftar kelas..."
      : kelasError
        ? "Daftar kelas gagal dimuat."
        : kelasDiCabang.length === 0
          ? "Belum ada kelas pada cabang ini. Pengajar tetap bisa disimpan tanpa kelas."
          : kelasYangBisaDipilih.length === 0
            ? "Semua kelas pada cabang ini sudah ditugaskan. Pengajar tetap bisa disimpan tanpa kelas."
            : "Kelas pertama opsional. Kelas kedua dapat dipilih setelahnya dengan jadwal berbeda.";
  const opsiKelas = (kelasSaatIniId, kelasLainId) =>
    kelasDiCabang.map((kelas) => {
      const id = String(kelas.id);
      const ditugaskanKeLain =
        Boolean(kelas.pengajarId) &&
        String(kelas.pengajarId) !== String(pengajarDiedit?.id);
      const sudahDipilihDiFieldLain =
        id === kelasLainId && id !== kelasSaatIniId;
      const jadwalKelas = normalisasiJadwal(kelas.jadwal);
      const jadwalKelasLain = normalisasiJadwal(
        dataKelas.find((item) => String(item.id) === kelasLainId)?.jadwal,
      );
      const jadwalSama =
        id !== kelasSaatIniId &&
        id !== kelasLainId &&
        jadwalKelas &&
        jadwalKelas === jadwalKelasLain;

      return (
        <MenuItem
          key={kelas.id}
          value={id}
          disabled={ditugaskanKeLain || sudahDipilihDiFieldLain || jadwalSama}
        >
          {ditugaskanKeLain
            ? `${kelas.nama} (ditugaskan ke pengajar lain)`
            : sudahDipilihDiFieldLain
              ? `${kelas.nama} (sudah dipilih)`
              : jadwalSama
                ? `${kelas.nama} (jadwal sama dengan kelas lainnya)`
                : `${kelas.nama} · ${kelas.jadwal || "Jadwal belum ditentukan"}`}
        </MenuItem>
      );
    });

  const bukaFormTambah = () => {
    setPengajarDiedit(null);
    setForm(formKosong);
    setDialogTerbuka(true);
  };

  const bukaFormEdit = (pengajar) => {
    setPengajarDiedit(pengajar);
    const kelasIds = dataKelas
      .filter(
        (kelas) =>
          String(kelas.pengajarId) === String(pengajar.id) &&
          String(kelas.cabangId) === String(pengajar.cabangId),
      )
      .map((kelas) => String(kelas.id));
    setForm({
      nama: pengajar.nama,
      noHp: pengajar.noHp,
      cabangId: pengajar.cabangId ? String(pengajar.cabangId) : "",
      kelasPertamaId: kelasIds[0] || "",
      kelasKeduaId: kelasIds[1] || "",
    });
    setDialogTerbuka(true);
  };

  const simpanPengajar = async (event) => {
    event.preventDefault();
    const nama = form.nama.trim();
    const noHp = form.noHp.trim();
    const cabangTerpilih = dataCabang.find(
      (cabang) => String(cabang.id) === form.cabangId,
    );
    if (!nama || !noHp || !cabangTerpilih) {
      setToast({
        open: true,
        message: "Lengkapi nama, nomor HP, dan cabang pengajar.",
        severity: "error",
      });
      return;
    }
    const kelasIdsTersimpanPadaCabang = kelasDiCabang
      .filter(
        (kelas) =>
          pengajarDiedit &&
          String(kelas.pengajarId) === String(pengajarDiedit.id),
      )
      .map((kelas) => String(kelas.id));
    const kelasIds = [
      ...new Set([
        ...kelasIdsTersimpanPadaCabang,
        form.kelasPertamaId,
        form.kelasKeduaId,
      ].filter(Boolean)),
    ];
    const nilaiPengajar = {
      nama,
      noHp,
      cabangId: cabangTerpilih.id,
      kelasIds: kelasIds.map(Number),
    };

    setMenyimpan(true);
    try {
      const tersimpan = pengajarDiedit
        ? await updatePengajar(pengajarDiedit.id, nilaiPengajar)
        : await createPengajar(nilaiPengajar);
      const dataTerbaru = pengajarDiedit
        ? dataPengajar.map((pengajar) =>
            pengajar.id === pengajarDiedit.id ? tersimpan : pengajar
          )
        : [...dataPengajar, tersimpan];
      const kelasDipilih = new Set(kelasIds);
      setDataKelas((kelasSaatIni) =>
        kelasSaatIni.map((kelas) => {
          if (kelasDipilih.has(String(kelas.id))) {
            return {
              ...kelas,
              pengajarId: tersimpan.id,
              pengajar: tersimpan.nama,
            };
          }
          return String(kelas.pengajarId) === String(tersimpan.id)
            ? { ...kelas, pengajar: tersimpan.nama }
            : kelas;
        }),
      );
      setDataPengajar(dataTerbaru);
      setPengajarContext(dataTerbaru);
      setToast({
        open: true,
        message: pengajarDiedit
          ? `Data ${nama} berhasil diperbarui.`
          : `${nama} berhasil ditambahkan ke daftar pengajar.`,
        severity: "success",
      });
      setDialogTerbuka(false);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Data pengajar gagal disimpan.",
        severity: "error",
      });
    } finally {
      setMenyimpan(false);
    }
  };

  const hapusPengajar = async () => {
    if (!pengajarDihapus) return;
    setMenghapus(true);
    try {
      await deletePengajar(pengajarDihapus.id);
      const dataTerbaru = dataPengajar.filter(
        (pengajar) => pengajar.id !== pengajarDihapus.id
      );
      setDataPengajar(dataTerbaru);
      setPengajarContext(dataTerbaru);
      setDataKelas((kelasSaatIni) =>
        kelasSaatIni.map((kelas) =>
          String(kelas.pengajarId) === String(pengajarDihapus.id)
            ? { ...kelas, pengajarId: null, pengajar: null }
            : kelas
        ),
      );
      setToast({
        open: true,
        message: `Data ${pengajarDihapus.nama} berhasil dihapus.`,
        severity: "info",
      });
      setPengajarDihapus(null);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Data pengajar gagal dihapus.",
        severity: "error",
      });
    } finally {
      setMenghapus(false);
    }
  };

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout}>
      <Stack spacing={2.5} sx={{ width: "100%", maxWidth: 1280, mx: "auto", pb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "text.primary" }}>
          Daftar Pengajar
        </Typography>
        {cabangError ? (
          <Alert
            severity="error"
            action={
              <Button
                onClick={() => {
                  setCabangLoading(true);
                  setCabangError("");
                  void muatCabang();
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
            Tambahkan cabang terlebih dahulu sebelum menetapkan cabang pengajar.
          </Alert>
        ) : null}
        {kelasError ? (
          <Alert
            severity="error"
            action={
              <Button onClick={() => muatKelas()} sx={{ minHeight: 44 }}>
                Muat ulang
              </Button>
            }
          >
            {kelasError}
          </Alert>
        ) : kelasLoading ? (
          <Alert severity="info" role="status">Memuat daftar kelas...</Alert>
        ) : null}
        {pengajarError ? (
          <Alert
            severity="error"
            action={
              <Button
                onClick={() => {
                  setPengajarLoading(true);
                  setPengajarError("");
                  muatPengajar();
                }}
                sx={{ minHeight: 44 }}
              >
                Muat ulang
              </Button>
            }
          >
            {pengajarError}
          </Alert>
        ) : pengajarLoading ? (
          <Alert severity="info" role="status">Memuat data pengajar...</Alert>
        ) : null}

        <Stack spacing={1.25}>
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary", display: "block", mb: 0.75 }}>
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
              ...dataCabang.map((cabang) => ({
                id: String(cabang.id),
                label: cabang.nama,
              })),
              ...(dataPengajar.some((pengajar) => !pengajar.cabangId)
                ? [{ id: "Belum ditentukan", label: "Belum ditentukan" }]
                : []),
            ].map((cabang) => {
              const active = filterCabang === cabang.id;
              return (
                <Button
                  key={cabang.id}
                  onClick={() => setFilterCabang(cabang.id)}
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
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                sm: "repeat(2, minmax(0, 1fr))",
                md: "minmax(220px, 1.5fr) minmax(160px, 1fr) auto",
              },
              gap: 1.5,
              alignItems: "center",
            }}
          >
            <TextField
              size="small"
              fullWidth
              label="Cari pengajar"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Nama, HP, atau cabang..."
              sx={{
                minWidth: 0,
                gridColumn: { xs: "1 / -1", md: "auto" },
                "& .MuiInputBase-root": { minHeight: 44 },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    {keyword ? (
                      <IconButton
                        size="small"
                        aria-label="Hapus pencarian"
                        onClick={() => setKeyword("")}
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
              fullWidth
              label="Waktu Kelas"
              value={kategori}
              onChange={(event) => setKategori(event.target.value)}
              sx={{
                minWidth: 0,
                "& .MuiInputBase-root": { minHeight: 44 },
              }}
            >
              <MenuItem value="Semua">Semua</MenuItem>
              <MenuItem value="Pagi">Kelas Pagi</MenuItem>
              <MenuItem value="Sore">Kelas Sore</MenuItem>
              <MenuItem value="Malam">Kelas Malam</MenuItem>
            </TextField>

            <Button
              variant="contained"
              color="primary"
              startIcon={<Add />}
              onClick={bukaFormTambah}
              disabled={
                pengajarLoading ||
                Boolean(pengajarError) ||
                cabangLoading ||
                Boolean(cabangError) ||
                kelasLoading ||
                Boolean(kelasError) ||
                dataCabang.length === 0
              }
              sx={{
                minHeight: 44,
                flexShrink: 0,
                whiteSpace: "nowrap",
                gridColumn: { xs: "1 / -1", md: "auto" },
                justifySelf: { xs: "stretch", md: "end" },
              }}
            >
              Tambah Data Pengajar
            </Button>
          </Box>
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
            <Table sx={{ minWidth: 700 }}>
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
                  <TableCell>Nama Pengajar</TableCell>
                  <TableCell>Kelas yang Diajar</TableCell>
                  <TableCell>Cabang</TableCell>
                  <TableCell>No HP</TableCell>
                  <TableCell align="center" sx={{ width: 120 }}>Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pengajarLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        Memuat data pengajar...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : dataTampil.length > 0 ? (
                  paginasi.pagedItems.map((pengajar, index) => (
                    <TableRow key={pengajar.id} hover>
                      <TableCell align="center" sx={{ color: "text.secondary" }}>
                        {index + 1}.
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {pengajar.nama}
                      </TableCell>
                      <TableCell>
                        {kelasUntukPengajar(pengajar).length > 0 ? (
                          <Stack spacing={0.75}>
                            {kelasUntukPengajar(pengajar).map((kelas) => (
                              <Box key={kelas.id}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {kelas.nama}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {kelas.jadwal || "Jadwal belum ditentukan"}
                                </Typography>
                              </Box>
                            ))}
                          </Stack>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Belum ada kelas
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{namaCabang(pengajar)}</TableCell>
                      <TableCell sx={{ color: "text.secondary" }}>
                        {pengajar.noHp}
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.75} justifyContent="center">
                          <Tooltip title="Edit pengajar">
                            <IconButton
                              size="small"
                              aria-label={`Edit ${pengajar.nama}`}
                              onClick={() => bukaFormEdit(pengajar)}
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
                          <Tooltip title="Hapus pengajar">
                            <IconButton
                              size="small"
                              aria-label={`Hapus ${pengajar.nama}`}
                              onClick={() => setPengajarDihapus(pengajar)}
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
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        Tidak ada data pengajar yang cocok.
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
              Menampilkan {dataTampil.length} dari {dataPengajar.length} pengajar
            </Typography>
          </Box>
        </Paper>
      </Stack>

      <Dialog
        open={dialogTerbuka}
        onClose={() => {
          if (!menyimpan) setDialogTerbuka(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={simpanPengajar}>
          <DialogTitle sx={{ fontWeight: 800 }}>
            {pengajarDiedit ? "Edit Data Pengajar" : "Tambah Data Pengajar"}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                autoFocus
                required
                label="Nama Pengajar"
                value={form.nama}
                onChange={(event) =>
                  setForm((nilai) => ({ ...nilai, nama: event.target.value }))
                }
                fullWidth
              />
              <TextField
                select
                required
                label="Cabang yang Diajar"
                value={form.cabangId}
                onChange={(event) => {
                  const cabangId = event.target.value;
                  const kelasIds = pengajarDiedit
                    ? dataKelas
                        .filter(
                          (kelas) =>
                            String(kelas.cabangId) === cabangId &&
                            String(kelas.pengajarId) ===
                              String(pengajarDiedit.id),
                        )
                        .map((kelas) => String(kelas.id))
                    : [];
                  setForm((nilai) => ({
                    ...nilai,
                    cabangId,
                    kelasPertamaId: kelasIds[0] || "",
                    kelasKeduaId: kelasIds[1] || "",
                  }));
                }}
                fullWidth
                disabled={
                  cabangLoading ||
                  Boolean(cabangError) ||
                  dataCabang.length === 0 ||
                  cabangPengajarTerkunci
                }
                helperText={
                  cabangLoading
                    ? "Memuat daftar cabang..."
                    : cabangError
                      ? "Daftar cabang gagal dimuat."
                      : dataCabang.length === 0
                        ? "Tambahkan cabang terlebih dahulu."
                        : pengajarDiedit && kelasLoading
                          ? "Memuat kelas pengajar..."
                          : pengajarDiedit && kelasError
                            ? "Daftar kelas gagal dimuat. Cabang tidak dapat diubah."
                            : pengajarMemilikiKelas
                              ? "Cabang tidak dapat diubah selama pengajar masih memiliki kelas. Lepaskan penugasannya terlebih dahulu di Daftar Kelas."
                              : kelasLoading
                                ? "Memuat jumlah kelas pada cabang..."
                                : kelasError
                                  ? "Jumlah kelas pada cabang gagal dimuat."
                                  : "Jumlah kelas dan yang belum memiliki pengajar ditampilkan di setiap pilihan."
                }
              >
                {dataCabang.map((cabang) => {
                  const kelasDiCabang = dataKelas.filter(
                    (kelas) => String(kelas.cabangId) === String(cabang.id),
                  );
                  const belumAdaPengajar = kelasDiCabang.filter(
                    (kelas) => !kelas.pengajarId,
                  ).length;

                  return (
                    <MenuItem key={cabang.id} value={String(cabang.id)}>
                      {cabang.nama} ·{" "}
                      {kelasLoading
                        ? "memuat jumlah kelas..."
                        : kelasError
                          ? "jumlah kelas tidak tersedia"
                          : `(${kelasDiCabang.length} kelas), (${belumAdaPengajar} belum ada pengajar)`}
                    </MenuItem>
                  );
                })}
              </TextField>
              <TextField
                select
                label="Kelas pertama (opsional)"
                value={form.kelasPertamaId}
                onChange={(event) =>
                  setForm((nilai) => ({
                    ...nilai,
                    kelasPertamaId: event.target.value,
                    kelasKeduaId: event.target.value
                      ? nilai.kelasKeduaId
                      : "",
                  }))
                }
                fullWidth
                disabled={
                  kelasSelektorDisabled ||
                  kelasIdsTersimpan.has(form.kelasPertamaId)
                }
                slotProps={{
                  inputLabel: { shrink: true },
                  select: {
                    displayEmpty: true,
                  },
                }}
                helperText={
                  kelasPertama
                    ? `Jadwal: ${kelasPertama.jadwal || "Belum ditentukan"}`
                    : helperKelas
                }
              >
                <MenuItem value="">Tidak ditugaskan</MenuItem>
                {opsiKelas(form.kelasPertamaId, form.kelasKeduaId)}
              </TextField>
              <TextField
                select
                label="Kelas kedua (opsional)"
                value={form.kelasKeduaId}
                onChange={(event) =>
                  setForm((nilai) => ({
                    ...nilai,
                    kelasKeduaId: event.target.value,
                  }))
                }
                fullWidth
                disabled={
                  kelasSelektorDisabled ||
                  !form.kelasPertamaId ||
                  kelasIdsTersimpan.has(form.kelasKeduaId)
                }
                slotProps={{
                  inputLabel: { shrink: true },
                  select: {
                    displayEmpty: true,
                  },
                }}
                helperText={
                  kelasKedua
                    ? `Jadwal: ${kelasKedua.jadwal || "Belum ditentukan"}`
                    : form.kelasPertamaId
                      ? "Opsional. Pilih kelas kedua dengan jadwal berbeda."
                      : "Pilih kelas pertama sebelum memilih kelas kedua."
                }
              >
                <MenuItem value="">Tidak ditugaskan</MenuItem>
                {opsiKelas(form.kelasKeduaId, form.kelasPertamaId)}
              </TextField>
              {kelasTersimpanUntukPengajar.length > 2 && (
                <Typography variant="caption" color="text.secondary">
                  Kelas yang sudah ditugaskan lainnya tetap dipertahankan:{" "}
                  {kelasTersimpanUntukPengajar
                    .slice(2)
                    .map((kelas) => kelas.nama)
                    .join(", ")}
                </Typography>
              )}
              <TextField
                required
                label="No HP"
                type="tel"
                value={form.noHp}
                onChange={(event) =>
                  setForm((nilai) => ({ ...nilai, noHp: event.target.value }))
                }
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 2 }}>
            <Button onClick={() => setDialogTerbuka(false)} color="inherit" disabled={menyimpan}>
              Batal
            </Button>
            <Button type="submit" variant="contained" disabled={menyimpan}>
              {menyimpan ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={Boolean(pengajarDihapus)}
        onClose={() => {
          if (!menghapus) setPengajarDihapus(null);
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Hapus Data Pengajar?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Data {pengajarDihapus?.nama} akan dihapus dari database.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button onClick={() => setPengajarDihapus(null)} color="inherit" disabled={menghapus}>
            Batal
          </Button>
          <Button onClick={hapusPengajar} variant="contained" color="error" disabled={menghapus}>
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
