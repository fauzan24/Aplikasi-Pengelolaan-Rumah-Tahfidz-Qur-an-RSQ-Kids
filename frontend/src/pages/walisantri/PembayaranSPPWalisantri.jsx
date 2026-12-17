import { useEffect, useState } from "react";
import {
  AccountBalanceWalletOutlined,
  ArrowBack,
  CalendarMonthOutlined,
  InfoOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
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
  useTheme,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import LayoutWalisantri from "../../components/walisantri/LayoutWalisantri";
import { getPembayaranSpp } from "../../api/pembayaranSpp";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";
import {
  buatStatusPembayaran,
  formatRupiah,
  nominalSPP,
} from "../../data/pembayaranSPP";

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

export default function PembayaranSPPWalisantri({ pengguna, onLogout }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    periode,
    loading: periodeLoading,
    error: periodeError,
    muatUlang: muatUlangPeriode,
  } = usePeriodeAkademik();
  const santriId = pengguna?.santriId;
  const [tahunAjaranPilihan, setTahunAjaranPilihan] = useState("");
  const [santri, setSantri] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [ulangData, setUlangData] = useState(0);
  const [sekarang] = useState(() => new Date());
  const tahunAjaran = tahunAjaranPilihan || periode?.tahunAjaran || "";
  const tahunArsip =
    tahunAjaran !== periode?.tahunAjaran ||
    periode?.arsipTahunAjaran.includes(tahunAjaran);
  const tahunTersedia = [
    ...new Set([periode?.tahunAjaran, ...(periode?.arsipTahunAjaran || [])].filter(Boolean)),
  ].sort((a, b) => b.localeCompare(a));
  const riwayatPembayaran = santri
    ? buatStatusPembayaran(santri, tahunAjaran, sekarang)
    : [];
  const jumlahTunggakan = riwayatPembayaran.filter(
    (item) => item.status === "Menunggak" || item.status === "Belum Lunas"
  ).length;
  const jumlahLunas = riwayatPembayaran.filter(
    (item) => item.status === "Lunas"
  ).length;

  useEffect(() => {
    if (!periode || !tahunAjaran || !santriId) return undefined;
    const controller = new AbortController();
    getPembayaranSpp(tahunAjaran, controller.signal, santriId)
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Respons pembayaran SPP tidak valid.");
        setSantri(data.find((item) => String(item.id) === String(santriId)) || null);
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
  }, [periode, santriId, tahunAjaran, ulangData]);

  return (
    <LayoutWalisantri pengguna={pengguna} onLogout={onLogout}>
      <Stack spacing={3} sx={{ width: "100%", maxWidth: 1280, mx: "auto", pb: 4 }}>
        {periodeLoading ? (
          <Alert severity="info" role="status">Memuat periode akademik...</Alert>
        ) : periodeError ? (
          <Alert severity="error" action={<Button color="inherit" onClick={muatUlangPeriode}>Coba lagi</Button>}>
            Periode akademik gagal dimuat: {periodeError}
          </Alert>
        ) : !santriId ? (
          <Alert severity="info">
            Akun wali belum terhubung dengan NIS santri. Silakan hubungi administrator.
          </Alert>
        ) : dataLoading ? (
          <Alert severity="info" role="status">Memuat riwayat pembayaran SPP...</Alert>
        ) : dataError ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                onClick={() => {
                  setDataLoading(true);
                  setDataError("");
                  setUlangData((count) => count + 1);
                }}
              >
                Coba lagi
              </Button>
            }
          >
            Data pembayaran SPP gagal dimuat: {dataError}
          </Alert>
        ) : !santri ? (
          <Alert severity="info">
            Data pembayaran belum tersedia atau belum terhubung ke akun wali ini.
          </Alert>
        ) : (
          <>
            <Stack spacing={2}>
              <Box>
                <Button
                  startIcon={<ArrowBack />}
                  onClick={() => navigate("/walisantri/dashboard")}
                  sx={{ mb: 1, px: 0, color: "primary.main" }}
                >
                  Kembali ke Beranda
                </Button>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  Riwayat SPP Santri
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {santri.id} · {santri.nama} · T.A. {tahunAjaran}
                </Typography>
              </Box>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                alignItems={{ sm: "center" }}
              >
                <TextField
                  select
                  size="small"
                  label="Tahun ajaran"
                  value={tahunAjaran}
                  onChange={(event) => {
                    setDataLoading(true);
                    setDataError("");
                    setTahunAjaranPilihan(event.target.value);
                  }}
                  sx={{ width: { xs: "100%", sm: 220 }, minWidth: 0 }}
                >
                  {tahunTersedia.map((tahun) => (
                    <MenuItem key={tahun} value={tahun}>
                      {tahun}{tahun === tahunAjaran && tahunArsip ? " (Arsip dipilih)" : tahun === periode.tahunAjaran && !periode.arsipTahunAjaran.includes(tahun) ? " (Aktif)" : " (Arsip)"}
                    </MenuItem>
                  ))}
                </TextField>
                <Chip
                  icon={<CalendarMonthOutlined />}
                  label={tahunAjaran}
                  color="primary"
                  variant="outlined"
                  sx={{ alignSelf: "flex-start" }}
                />
              </Stack>
            </Stack>

            {tahunArsip && (
              <Alert severity="info">
                Tahun ajaran {tahunAjaran} adalah arsip. Riwayat pembayaran hanya dapat dilihat.
              </Alert>
            )}

            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: `${theme.shape.borderRadius + 4}px`,
              }}
            >
              <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                <Avatar sx={{ width: 52, height: 52, bgcolor: "primary.light" }}>
                  <AccountBalanceWalletOutlined />
                </Avatar>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Nominal SPP per bulan
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>
                    {formatRupiah(nominalSPP)}
                  </Typography>
                </Box>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  sx={{ ml: "auto", alignItems: { xs: "flex-end", sm: "center" } }}
                >
                  <Chip label={`${jumlahLunas} bulan lunas`} color="success" size="small" />
                  <Chip
                    label={`${jumlahTunggakan} bulan perlu dibayar`}
                    color={jumlahTunggakan ? "warning" : "default"}
                    size="small"
                  />
                </Stack>
              </Stack>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: `${theme.shape.borderRadius + 4}px`,
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2 }}>
                <InfoOutlined color="primary" fontSize="small" />
                <Typography variant="body2" color="text.secondary">
                  Riwayat status pembayaran setiap bulan pada tahun ajaran {tahunAjaran}.
                </Typography>
              </Stack>
              <TableContainer>
                <Table sx={{ minWidth: 520 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>BULAN</TableCell>
                      <TableCell align="right">NOMINAL</TableCell>
                      <TableCell align="center">STATUS PEMBAYARAN</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {riwayatPembayaran.map((item) => (
                      <TableRow key={`${item.tahun}-${item.bulan}`} hover>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {item.namaBulan} {item.tahun}
                        </TableCell>
                        <TableCell align="right">{formatRupiah(nominalSPP)}</TableCell>
                        <TableCell align="center">
                          <StatusPembayaran status={item.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </>
        )}
      </Stack>
    </LayoutWalisantri>
  );
}
