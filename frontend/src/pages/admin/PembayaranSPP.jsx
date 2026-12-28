import { useEffect, useMemo, useState } from "react";
import {
  ArrowBack,
  CalendarMonthOutlined,
  EditOutlined,
  InfoOutlined,
  Search,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Chip,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import LayoutAdmin from "../../components/admin/LayoutAdmin";
import PaginasiTabel, { usePaginasi } from "../../components/PaginasiTabel";
import {
  bulanIndonesia,
  buatStatusPembayaran,
  formatRupiah,
  nominalSPP,
} from "../../data/pembayaranSPP";
import { getPembayaranSpp, updatePembayaranSpp } from "../../api/pembayaranSpp";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";
import { useCabangSantri } from "../../hooks/useCabangSantri";
import { useKelasCabang } from "../../hooks/useKelasCabang";
import {
  CABANG_BELUM_DITENTUKAN,
  cocokCabangSantri,
  SEMUA_CABANG,
} from "../../utils/cabangFilter";
import { cocokKelasSantri } from "../../utils/kelasFilter";

function StatusPembayaran({ status }) {
  const warnaStatus = {
    Lunas: { warna: "success", label: "Lunas" },
    "Belum Lunas": { warna: "warning", label: "Belum Lunas" },
    Menunggak: { warna: "error", label: "Menunggak" },
    "Belum Jatuh Tempo": { warna: "default", label: "Belum Jatuh Tempo" },
  };
  const tampilan = warnaStatus[status];

  return (
    <Chip
      label={tampilan.label}
      color={tampilan.warna}
      size="small"
      variant={status === "Belum Jatuh Tempo" ? "outlined" : "filled"}
      sx={{ fontWeight: 700 }}
    />
  );
}

export default function PembayaranSPP({ onNavigate, onLogout }) {
  const { santriId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { periode, loading: periodeLoading, error: periodeError, muatUlang: muatUlangPeriode } =
    usePeriodeAkademik();
  const [sekarang] = useState(() => new Date());
  const tahunAjaranAktif = periode?.tahunAjaran || "";
  const tahunAjaran = searchParams.get("tahunAjaran") || tahunAjaranAktif;
  const tahunAjaranTersedia = useMemo(
    () => [...new Set([tahunAjaranAktif, ...(periode?.arsipTahunAjaran || [])].filter(Boolean))]
      .sort((a, b) => b.localeCompare(a)),
    [periode?.arsipTahunAjaran, tahunAjaranAktif],
  );
  const tahunArsip =
    tahunAjaran !== tahunAjaranAktif ||
    periode?.arsipTahunAjaran.includes(tahunAjaran);
  const bulanDariUrl = Number(searchParams.get("bulan"));
  const bulanDefault =
    Number.isInteger(bulanDariUrl) && bulanDariUrl >= 1 && bulanDariUrl <= 12
      ? bulanDariUrl
      : sekarang.getMonth() + 1;
  const semesterDariUrl = searchParams.get("semester");
  const semester =
    semesterDariUrl === "Ganjil" || semesterDariUrl === "Genap"
      ? semesterDariUrl
      : periode?.semester || (bulanDefault <= 6 ? "Genap" : "Ganjil");
  const labelSemester =
    semester === "Ganjil" ? "Ganjil (Juli - Desember)" : "Genap (Januari - Juni)";
  const [dataSantri, setDataSantri] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [ulangData, setUlangData] = useState(0);
  const [menyimpan, setMenyimpan] = useState(false);
  const [aksiError, setAksiError] = useState("");
  const [kataKunci, setKataKunci] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [filterCabang, setFilterCabang] = useState(SEMUA_CABANG);
  const [konfirmasiStatus, setKonfirmasiStatus] = useState(null);
  const {
    dataCabang,
    dataSantri: semuaSantri,
    indeksCabangSantri,
    loading: cabangLoading,
    error: cabangError,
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
  const santriById = useMemo(
    () => new Map(semuaSantri.map((santri) => [String(santri.id), santri])),
    [semuaSantri],
  );

  useEffect(() => {
    if (!tahunAjaran || !tahunAjaranTersedia.includes(tahunAjaran)) return undefined;
    const controller = new AbortController();
    getPembayaranSpp(tahunAjaran, controller.signal)
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Respons pembayaran SPP tidak valid.");
        setDataSantri(data);
        setDataError("");
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setDataError(error.message || "Data pembayaran SPP gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDataLoading(false);
      });
    return () => controller.abort();
  }, [tahunAjaran, tahunAjaranTersedia, ulangData]);

  const santriDetail = dataSantri.find((santri) => santri.id === santriId);
  const detailPembayaran = santriDetail
    ? buatStatusPembayaran(santriDetail, tahunAjaran, sekarang)
    : [];
  const pembayaranSemester = detailPembayaran.filter((item) =>
    semester === "Ganjil" ? item.bulan >= 7 : item.bulan <= 6
  );
  const dataTampil = dataSantri
    .map((santri) => {
      const riwayat = buatStatusPembayaran(santri, tahunAjaran, sekarang);
      const pembayaranSemester = riwayat.filter((item) =>
        semester === "Ganjil" ? item.bulan >= 7 : item.bulan <= 6
      );
      const statusSemester = pembayaranSemester.every(
        (item) => item.status === "Lunas"
      )
        ? "Lunas"
        : "Belum Lunas";
      const jumlahTunggakan = pembayaranSemester.filter(
        (item) => item.status === "Menunggak" || item.status === "Belum Lunas"
      ).length;

      return {
        ...santri,
        statusSemester,
        nominalSemester: pembayaranSemester.length * nominalSPP,
        tunggakan: jumlahTunggakan * nominalSPP,
      };
    })
    .filter((santri) => {
      const cocokKataKunci = `${santri.id} ${santri.nama}`
        .toLowerCase()
        .includes(kataKunci.trim().toLowerCase());
      const cocokStatus =
        filterStatus === "Semua Status" ||
        (filterStatus === "Lunas" && santri.statusSemester === "Lunas") ||
        (filterStatus === "Belum Lunas" &&
          santri.statusSemester !== "Lunas");
      const cocokCabang = cocokCabangSantri(
        santri,
        filterCabang,
        indeksCabangSantri
      );
      const cocokKelas = cocokKelasSantri(
        santriById.get(String(santri.id)),
        filterKelas,
        kelasTersedia,
      );

      return cocokKataKunci && cocokStatus && cocokCabang && cocokKelas;
    });

  const paginasi = usePaginasi(dataTampil);

  const pilihPeriode = (key, value) => {
    const params = new URLSearchParams(searchParams);
    params.set(key, value);
    if (key === "tahunAjaran" || key === "semester") {
      params.delete("bulan");
    }
    if (key === "tahunAjaran") {
      setDataLoading(true);
      setDataError("");
    }
    setSearchParams(params, { replace: true });
  };

  const mintaKonfirmasiStatus = (santri, bulan, status) => {
    setKonfirmasiStatus({ santri, bulan, status, tahunAjaran });
  };

  const konfirmasiPerubahanStatus = async () => {
    if (!konfirmasiStatus) return;
    setMenyimpan(true);
    setAksiError("");
    try {
      const lunas = konfirmasiStatus.status !== "Lunas";
      await updatePembayaranSpp({
        santriId: konfirmasiStatus.santri.id,
        tahunAjaran: konfirmasiStatus.tahunAjaran,
        bulan: konfirmasiStatus.bulan,
        lunas,
      });
      setDataLoading(true);
      setUlangData((jumlah) => jumlah + 1);
      setKonfirmasiStatus(null);
    } catch (error) {
      setAksiError(error.message || "Status pembayaran gagal diperbarui.");
    } finally {
      setMenyimpan(false);
    }
  };

  const bukaDetail = (id) =>
    navigate(`/admin/pembayaran-spp/${encodeURIComponent(id)}?${new URLSearchParams({
      tahunAjaran,
      semester,
    })}`);

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout}>
      <Stack spacing={3} sx={{ width: "100%", maxWidth: 1280, mx: "auto", pb: 4 }}>
        {periodeLoading ? (
          <Alert severity="info" role="status">Memuat periode akademik...</Alert>
        ) : periodeError ? (
          <Alert
            severity="error"
            action={<Button color="inherit" onClick={muatUlangPeriode}>Coba lagi</Button>}
          >
            Periode akademik gagal dimuat: {periodeError}
          </Alert>
        ) : !tahunAjaranTersedia.includes(tahunAjaran) ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" onClick={() => pilihPeriode("tahunAjaran", tahunAjaranAktif)}>
                Buka periode aktif
              </Button>
            }
          >
            Tahun ajaran yang dipilih tidak tersedia pada arsip.
          </Alert>
        ) : dataLoading ? (
          <Alert severity="info" role="status">Memuat arsip pembayaran SPP...</Alert>
        ) : dataError ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                onClick={() => {
                  setDataLoading(true);
                  setDataError("");
                  setUlangData((jumlah) => jumlah + 1);
                }}
              >
                Coba lagi
              </Button>
            }
          >
            Data pembayaran SPP gagal dimuat: {dataError}
          </Alert>
        ) : santriId && !santriDetail ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => navigate("/admin/pembayaran-spp")}>
                Kembali
              </Button>
            }
          >
            Data pembayaran untuk santri dengan NIS {santriId} tidak ditemukan.
          </Alert>
        ) : santriDetail ? (
          <>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{
                alignItems: { sm: "center" },
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Button
                  startIcon={<ArrowBack />}
                  onClick={() =>
                    navigate(`/admin/pembayaran-spp?${new URLSearchParams({
                      tahunAjaran,
                      semester,
                    })}`)
                  }
                  sx={{ mb: 1, px: 0, color: "primary.main" }}
                >
                  Kembali ke Pembayaran SPP
                </Button>
                <Typography variant="h5" sx={{ fontWeight: 800, color: "text.primary" }}>
                  Riwayat SPP Santri
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {santriDetail.id} · {santriDetail.nama} · T.A. {tahunAjaran}
                </Typography>
              </Box>
              <Chip
                icon={<CalendarMonthOutlined />}
                label={tahunAjaran}
                color="primary"
                variant="outlined"
              />
            </Stack>

            {tahunArsip && (
              <Alert severity="info">
                Tahun ajaran {tahunAjaran} adalah arsip. Riwayat pembayaran hanya dapat dilihat.
              </Alert>
            )}
            {aksiError && <Alert severity="error">{aksiError}</Alert>}
            <Paper
              elevation={0}
              sx={{ p: { xs: 2, sm: 3 }, border: "1px solid", borderColor: "divider" }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <InfoOutlined color="primary" fontSize="small" />
                <Typography variant="body2" color="text.secondary">
                  Status pembayaran bulanan untuk Semester {labelSemester}, T.A. {tahunAjaran}.
                </Typography>
              </Stack>
              <TableContainer>
                <Table sx={{ minWidth: 520 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>BULAN</TableCell>
                      <TableCell align="right">NOMINAL</TableCell>
                      <TableCell align="center">STATUS PEMBAYARAN</TableCell>
                      <TableCell align="center">AKSI</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pembayaranSemester.map((item) => (
                      <TableRow key={item.bulan}>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {item.namaBulan} {item.tahun}
                        </TableCell>
                        <TableCell align="right">{formatRupiah(nominalSPP)}</TableCell>
                        <TableCell align="center">
                          <StatusPembayaran status={item.status} />
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip
                            title={
                              item.status === "Lunas"
                                ? "Batalkan status lunas"
                                : "Tandai pembayaran lunas"
                            }
                          >
                            <span>
                              <IconButton
                                aria-label={
                                  item.status === "Lunas"
                                    ? `Batalkan status lunas ${item.namaBulan}`
                                    : `Tandai ${item.namaBulan} lunas`
                                }
                                size="small"
                                disabled={tahunArsip || item.status === "Belum Jatuh Tempo" || menyimpan}
                                onClick={() =>
                                  mintaKonfirmasiStatus(
                                    santriDetail,
                                    item.bulan,
                                    item.status
                                  )
                                }
                                sx={{
                                  color: "primary.main",
                                  backgroundColor: "action.hover",
                                  "&:hover": { backgroundColor: "primary.light", color: "common.white" },
                                }}
                              >
                                <EditOutlined fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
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
            </Paper>
          </>
        ) : (
          <>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{
                alignItems: { sm: "center" },
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: "text.primary" }}>
                  Pembayaran SPP
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Kelola pembayaran SPP untuk Semester {labelSemester}, T.A. {tahunAjaran}.
                </Typography>
              </Box>
            </Stack>

            {aksiError && <Alert severity="error">{aksiError}</Alert>}
            <Paper
              elevation={0}
              sx={{ overflow: "hidden", border: "1px solid", borderColor: "divider" }}
            >
              {cabangError && (
                <Alert severity="error" sx={{ m: 2 }}>
                  Filter cabang tidak tersedia: {cabangError}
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
              {tahunArsip && (
                <Alert severity="info" sx={{ mx: 2, mt: 2 }}>
                  Arsip tahun ajaran {tahunAjaran}, status pembayaran hanya dapat dilihat.
                </Alert>
              )}
              <Stack spacing={1.5} sx={{ p: { xs: 2, sm: 2.5 } }}>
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
                    { id: SEMUA_CABANG, label: "Semua Cabang" },
                    ...(semuaSantri.some((santri) => !santri.cabangId)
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
                </Box>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "minmax(0, 1fr)",
                      md: "repeat(2, minmax(0, 1fr))",
                      lg: "repeat(5, minmax(0, 1fr))",
                    },
                    gap: 1.5,
                  }}
                >
                  <TextField
                    select
                    size="small"
                    label="Tahun Ajaran"
                    value={tahunAjaran}
                    onChange={(event) => pilihPeriode("tahunAjaran", event.target.value)}
                    sx={{ width: "100%", minWidth: 0 }}
                  >
                    {tahunAjaranTersedia.map((tahun) => (
                      <MenuItem key={tahun} value={tahun}>
                        {tahun}{tahunArsip && tahun === tahunAjaran ? " (Arsip dipilih)" : tahun === tahunAjaranAktif && !periode.arsipTahunAjaran.includes(tahun) ? " (Aktif)" : " (Arsip)"}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label="Semester"
                    value={semester}
                    onChange={(event) => pilihPeriode("semester", event.target.value)}
                    sx={{ width: "100%", minWidth: 0 }}
                  >
                    <MenuItem value="Ganjil">Ganjil (Juli - Desember)</MenuItem>
                    <MenuItem value="Genap">Genap (Januari - Juni)</MenuItem>
                  </TextField>
                  <TextField
                    size="small"
                    value={kataKunci}
                    onChange={(event) => setKataKunci(event.target.value)}
                    placeholder="Cari berdasarkan nama atau NIS..."
                    aria-label="Cari berdasarkan nama atau NIS"
                    sx={{ width: "100%", minWidth: 0 }}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search fontSize="small" color="action" />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                  <TextField
                    select
                    size="small"
                    value={filterStatus}
                    onChange={(event) => setFilterStatus(event.target.value)}
                    sx={{ width: "100%", minWidth: 0 }}
                    label="Status pembayaran"
                  >
                    {["Semua Status", "Lunas", "Belum Lunas"].map((status) => (
                      <MenuItem key={status} value={status}>
                        {status}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label="Kelas"
                    value={filterKelas}
                    onChange={(event) => setFilterKelas(event.target.value)}
                    disabled={
                      kelasLoading ||
                      cabangLoading ||
                      Boolean(kelasError) ||
                      Boolean(cabangError)
                    }
                    helperText={
                      kelasLoading || cabangLoading ? "Memuat daftar kelas dan santri..." : ""
                    }
                    sx={{ width: "100%", minWidth: 0 }}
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
                </Box>
              </Stack>

              <TableContainer>
                <Table sx={{ minWidth: 760 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell align="center" sx={{ width: 64 }}>NO</TableCell>
                      <TableCell>NIS</TableCell>
                      <TableCell>NAMA SANTRI</TableCell>
                      <TableCell>SEMESTER</TableCell>
                      <TableCell align="right">NOMINAL SEMESTER</TableCell>
                      <TableCell align="right">TUNGGAKAN SEMESTER</TableCell>
                      <TableCell align="center">STATUS</TableCell>
                      <TableCell align="center">AKSI</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dataTampil.length > 0 ? (
                      paginasi.pagedItems.map((santri, index) => (
                        <TableRow key={santri.id} hover>
                          <TableCell align="center" sx={{ color: "text.secondary" }}>
                            {index + 1}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 700, color: "primary.main" }}>
                            {santri.id}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{santri.nama}</TableCell>
                          <TableCell>{labelSemester}</TableCell>
                          <TableCell align="right">{formatRupiah(santri.nominalSemester)}</TableCell>
                          <TableCell align="right">
                            <Typography
                              component="span"
                              variant="body2"
                              sx={{
                                color: santri.tunggakan ? "error.main" : "text.secondary",
                                fontWeight: santri.tunggakan ? 700 : 400,
                              }}
                            >
                              {formatRupiah(santri.tunggakan)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <StatusPembayaran status={santri.statusSemester} />
                          </TableCell>
                          <TableCell align="center">
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => bukaDetail(santri.id)}
                            >
                              Detail
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                          <Typography color="text.secondary">
                            Tidak ada data pembayaran yang sesuai dengan semester dan filter.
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
            </Paper>
          </>
        )}
      </Stack>
      <Dialog
        open={Boolean(konfirmasiStatus)}
        onClose={() => setKonfirmasiStatus(null)}
        aria-labelledby="konfirmasi-status-title"
        aria-describedby="konfirmasi-status-description"
      >
        <DialogTitle id="konfirmasi-status-title">
          Konfirmasi perubahan status
        </DialogTitle>
        <DialogContent>
          <Typography id="konfirmasi-status-description" color="text.secondary">
            {konfirmasiStatus?.status === "Lunas"
              ? `Batalkan status lunas SPP ${bulanIndonesia[(konfirmasiStatus?.bulan ?? 1) - 1]} untuk ${konfirmasiStatus?.santri.nama} pada tahun ajaran ${konfirmasiStatus?.tahunAjaran}?`
              : `Tandai SPP ${bulanIndonesia[(konfirmasiStatus?.bulan ?? 1) - 1]} untuk ${konfirmasiStatus?.santri.nama} pada tahun ajaran ${konfirmasiStatus?.tahunAjaran} sebagai lunas?`}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setKonfirmasiStatus(null)} disabled={menyimpan}>Batal</Button>
          <Button
            variant="contained"
            color={konfirmasiStatus?.status === "Lunas" ? "error" : "primary"}
            onClick={konfirmasiPerubahanStatus}
            disabled={menyimpan}
          >
            Ya, ubah status
          </Button>
        </DialogActions>
      </Dialog>
    </LayoutAdmin>
  );
}
