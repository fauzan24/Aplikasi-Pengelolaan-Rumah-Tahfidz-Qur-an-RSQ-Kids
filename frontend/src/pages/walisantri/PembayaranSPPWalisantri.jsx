import { useEffect, useMemo, useState } from "react";
import {
  AccountBalanceWalletOutlined,
  ArrowBack,
  CalendarMonthOutlined,
  InfoOutlined,
  CloudUploadOutlined,
  SendOutlined,
  ReceiptLongOutlined,
  RefreshOutlined,
} from "@mui/icons-material";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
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

import {
  getPembayaranSpp,
  getPengajuanSpp,
  ajukanPembayaranSpp,
  unggahUlangBuktiSpp,
} from "../../api/pembayaranSpp";

import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";

import {
  buatStatusPembayaran,
  formatRupiah,
  nominalSPP,
} from "../../data/pembayaranSPP";

// =====================================================
// KONFIGURASI REKENING SPP
// =====================================================

const REKENING_SPP = {
  bank: "BNI",
  nomorRekening: "215436253",
  atasNama: "Maftuhatang",
};

const REKENING_RESMI_SUDAH_DIISI = Boolean(
  REKENING_SPP.bank.trim() &&
  REKENING_SPP.nomorRekening.trim() &&
  REKENING_SPP.atasNama.trim()
);

// =====================================================
// KONFIGURASI SEMESTER
// =====================================================

const DAFTAR_SEMESTER = {
  Ganjil: {
    nama: "Semester Ganjil",
    periode: "Juli - Desember",
    bulan: [7, 8, 9, 10, 11, 12],
  },
  Genap: {
    nama: "Semester Genap",
    periode: "Januari - Juni",
    bulan: [1, 2, 3, 4, 5, 6],
  },
};

// =====================================================
// HELPER
// =====================================================

function ambilDaftarPengajuan(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.pengajuan)) return data.pengajuan;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function formatTanggal(tanggal) {
  if (!tanggal) return "-";

  const hasil = new Date(tanggal);

  if (Number.isNaN(hasil.getTime())) return "-";

  return hasil.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function statusPengajuan(status) {
  if (status === "Disetujui" || status === "Diterima") {
    return { label: "Diterima", warna: "success" };
  }

  if (status === "Ditolak") {
    return { label: "Ditolak", warna: "error" };
  }

  return {
    label: "Menunggu Verifikasi",
    warna: "warning",
  };
}

function StatusPembayaran({ status }) {
  const warnaStatus = {
    Lunas: { warna: "success", label: "Lunas" },
    "Belum Lunas": { warna: "warning", label: "Belum Lunas" },
    Menunggak: { warna: "error", label: "Menunggak" },
    "Belum Jatuh Tempo": {
      warna: "default",
      label: "Belum Jatuh Tempo",
    },
  };

  const tampilan = warnaStatus[status] || {
    warna: "default",
    label: status || "-",
  };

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

// =====================================================
// KOMPONEN UTAMA
// =====================================================

export default function PembayaranSPPWalisantri({
  pengguna,
  onLogout,
}) {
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
  const [semester, setSemester] = useState("Ganjil");
  const [santri, setSantri] = useState(null);
  const [pengajuan, setPengajuan] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [ulangData, setUlangData] = useState(0);
  const [buktiTransfer, setBuktiTransfer] = useState(null);
  const [mengirim, setMengirim] = useState(false);
  const [pesan, setPesan] = useState(null);
  const [sekarang] = useState(() => new Date());

  const tahunAjaran =
    tahunAjaranPilihan || periode?.tahunAjaran || "";

  const tahunArsip =
    Boolean(tahunAjaran) &&
    (
      tahunAjaran !== periode?.tahunAjaran ||
      (periode?.arsipTahunAjaran || []).includes(tahunAjaran)
    );

  const tahunTersedia = [
    ...new Set(
      [
        periode?.tahunAjaran,
        ...(periode?.arsipTahunAjaran || []),
      ].filter(Boolean)
    ),
  ].sort((a, b) => b.localeCompare(a));

  const informasiSemester = DAFTAR_SEMESTER[semester];

  // =====================================================
  // RIWAYAT SPP BULANAN
  // =====================================================

  const riwayatPembayaran = useMemo(() => {
    if (!santri) return [];

    return buatStatusPembayaran(
      santri,
      tahunAjaran,
      sekarang
    );
  }, [santri, tahunAjaran, sekarang]);

  const jumlahTunggakan = riwayatPembayaran.filter(
    (item) =>
      item.status === "Menunggak" ||
      item.status === "Belum Lunas"
  ).length;

  const jumlahLunas = riwayatPembayaran.filter(
    (item) => item.status === "Lunas"
  ).length;

  const pembayaranSemester = riwayatPembayaran.filter((item) =>
    semester === "Ganjil" ? item.bulan >= 7 : item.bulan <= 6
  );
  const jumlahBulanSemester = pembayaranSemester.length;
  const nominalSemester = jumlahBulanSemester * nominalSPP;
  const periodeTagihan = pembayaranSemester.length
    ? pembayaranSemester
        .map((item) => `${item.namaBulan} ${item.tahun}`)
        .join(", ")
    : "Tidak ada bulan tagihan";

  // =====================================================
  // PENGAJUAN SEMESTER
  // =====================================================

  const pengajuanSemester = useMemo(() => {
    return pengajuan
      .filter(
        (item) =>
          String(item.tahun_ajaran) === String(tahunAjaran) &&
          item.semester === semester
      )
      .sort(
        (a, b) =>
          new Date(b.tanggal_pengajuan) -
          new Date(a.tanggal_pengajuan)
      );
  }, [pengajuan, tahunAjaran, semester]);

  const pengajuanTerakhir = pengajuanSemester[0] || null;

  const statusTerakhir = pengajuanTerakhir
    ? statusPengajuan(pengajuanTerakhir.status)
    : null;

  const sudahDiajukan =
    pengajuanTerakhir &&
    (
      pengajuanTerakhir.status === "Menunggu Verifikasi" ||
      pengajuanTerakhir.status === "Disetujui" ||
      pengajuanTerakhir.status === "Diterima"
    );

  const bisaUnggahUlang =
    pengajuanTerakhir?.status === "Ditolak";

  // =====================================================
  // MEMUAT DATA
  // =====================================================

  useEffect(() => {
    if (!periode || !tahunAjaran || !santriId) {
      setDataLoading(false);
      return undefined;
    }

    const controller = new AbortController();

    async function muatData() {
      setDataLoading(true);
      setDataError("");

      try {
        const [dataBulanan, dataPengajuan] = await Promise.all([
          getPembayaranSpp(
            tahunAjaran,
            controller.signal,
            santriId
          ),
          getPengajuanSpp(
            tahunAjaran,
            controller.signal
          ),
        ]);

        if (!Array.isArray(dataBulanan)) {
          throw new Error("Respons pembayaran SPP tidak valid.");
        }

        const dataSantri = dataBulanan.find(
          (item) => String(item.id) === String(santriId)
        );

        setSantri(dataSantri || null);
        setPengajuan(ambilDaftarPengajuan(dataPengajuan));
      } catch (error) {
        if (error.name !== "AbortError") {
          setDataError(
            error.message || "Data pembayaran SPP gagal dimuat."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setDataLoading(false);
        }
      }
    }

    muatData();

    return () => controller.abort();
  }, [periode, santriId, tahunAjaran, ulangData]);

  // =====================================================
  // PILIH FILE
  // =====================================================

  function pilihBukti(event) {
    const file = event.target.files?.[0];

    setPesan(null);
    setBuktiTransfer(null);

    if (!file) return;

    const tipeDiizinkan = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!tipeDiizinkan.includes(file.type)) {
      setPesan({
        tipe: "error",
        teks: "Bukti transfer harus berupa JPG, PNG, atau WEBP.",
      });

      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPesan({
        tipe: "error",
        teks: "Ukuran bukti transfer maksimal 5 MB.",
      });

      event.target.value = "";
      return;
    }

    setBuktiTransfer(file);
  }

  // =====================================================
  // KIRIM PEMBAYARAN
  // =====================================================

  async function kirimBuktiPembayaran() {
    if (!buktiTransfer) {
      setPesan({
        tipe: "warning",
        teks: "Silakan pilih bukti transfer terlebih dahulu.",
      });
      return;
    }

    if (!REKENING_RESMI_SUDAH_DIISI) {
      setPesan({
        tipe: "warning",
        teks: "Informasi rekening belum tersedia. Silakan hubungi Admin.",
      });
      return;
    }

    if (tahunArsip) {
      setPesan({
        tipe: "warning",
        teks: "Tahun ajaran arsip hanya dapat digunakan untuk melihat riwayat.",
      });
      return;
    }

    if (sudahDiajukan) {
      setPesan({
        tipe: "warning",
        teks: "Pengajuan untuk semester ini sudah dikirim.",
      });
      return;
    }

    if (!jumlahBulanSemester) {
      setPesan({
        tipe: "warning",
        teks: "Belum ada bulan SPP yang dapat ditagihkan pada semester ini.",
      });
      return;
    }

    setMengirim(true);
    setPesan(null);

    try {
      if (bisaUnggahUlang) {
        await unggahUlangBuktiSpp(
          pengajuanTerakhir.id,
          buktiTransfer
        );
      } else {
        await ajukanPembayaranSpp({
          tahunAjaran,
          semester,
          buktiTransfer,
        });
      }

      setBuktiTransfer(null);

      setPesan({
        tipe: "success",
        teks: bisaUnggahUlang
          ? "Bukti pembayaran berhasil diunggah ulang. Menunggu verifikasi Admin."
          : "Bukti pembayaran berhasil dikirim. Silakan tunggu verifikasi Admin.",
      });

      setUlangData((count) => count + 1);
    } catch (error) {
      setPesan({
        tipe: "error",
        teks: error.message || "Bukti pembayaran gagal dikirim.",
      });
    } finally {
      setMengirim(false);
    }
  }

  // =====================================================
  // STYLE UMUM
  // =====================================================

  const paperStyle = {
    p: { xs: 2, sm: 3 },
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 3,
    boxShadow: "0 2px 10px rgba(0,0,0,0.025)",
  };

  const judulSection = {
    fontWeight: 800,
    letterSpacing: "-0.3px",
    lineHeight: 1.4,
  };

  const labelRincian = {
    color: "text.secondary",
    fontWeight: 500,
  };

  const nilaiRincian = {
    fontWeight: 700,
    textAlign: "right",
    overflowWrap: "anywhere",
  };

  // =====================================================
  // TAMPILAN
  // =====================================================

  return (
    <LayoutWalisantri
      pengguna={pengguna}
      onLogout={onLogout}
    >
      <Stack
        spacing={3}
        sx={{
          width: "100%",
          maxWidth: 1280,
          mx: "auto",
          pb: 4,
        }}
      >
        {periodeLoading ? (
          <Alert severity="info">
            Memuat periode akademik...
          </Alert>
        ) : periodeError ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" onClick={muatUlangPeriode}>
                Coba lagi
              </Button>
            }
          >
            Periode akademik gagal dimuat: {periodeError}
          </Alert>
        ) : !santriId ? (
          <Alert severity="info">
            Akun wali belum terhubung dengan NIS santri.
            Silakan hubungi administrator.
          </Alert>
        ) : dataLoading ? (
          <Alert severity="info">
            Memuat data pembayaran SPP...
          </Alert>
        ) : dataError ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                onClick={() => {
                  setDataLoading(true);
                  setUlangData((count) => count + 1);
                }}
              >
                Coba lagi
              </Button>
            }
          >
            {dataError}
          </Alert>
        ) : !santri ? (
          <Alert severity="info">
            Data pembayaran belum tersedia atau belum
            terhubung dengan akun wali ini.
          </Alert>
        ) : (
          <>
            {/* HEADER */}

            <Box>
              <Button
                startIcon={<ArrowBack />}
                onClick={() => navigate("/walisantri/dashboard")}
                sx={{
                  mb: 1.5,
                  px: 0,
                  color: "primary.main",
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                Kembali ke Beranda
              </Button>

              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  letterSpacing: "-0.5px",
                  mb: 0.7,
                }}
              >
                Pembayaran SPP
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ lineHeight: 1.7 }}
              >
                {santri.id} · {santri.nama} · Tahun Ajaran {tahunAjaran}
              </Typography>
            </Box>

            {/* FILTER TAHUN AJARAN */}

            <Paper elevation={0} sx={paperStyle}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                  alignItems: { xs: "stretch", sm: "center" },
                }}
              >
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Tahun Ajaran"
                  value={tahunAjaran}
                  onChange={(event) => {
                    setDataLoading(true);
                    setDataError("");
                    setTahunAjaranPilihan(event.target.value);
                    setBuktiTransfer(null);
                    setPesan(null);
                  }}
                  sx={{ maxWidth: { sm: 280 } }}
                >
                  {tahunTersedia.map((tahun) => (
                    <MenuItem key={tahun} value={tahun}>
                      {tahun}
                      {tahun === periode?.tahunAjaran
                        ? " (Aktif)"
                        : " (Arsip)"}
                    </MenuItem>
                  ))}
                </TextField>

                <Chip
                  icon={<CalendarMonthOutlined />}
                  label={`T.A. ${tahunAjaran}`}
                  color="primary"
                  variant="outlined"
                  sx={{
                    alignSelf: { xs: "flex-start", sm: "center" },
                  }}
                />
              </Stack>
            </Paper>

            {tahunArsip && (
              <Alert severity="info">
                Tahun ajaran {tahunAjaran} merupakan arsip.
                Kamu hanya dapat melihat riwayat pembayaran.
              </Alert>
            )}

            {/* RINGKASAN PEMBAYARAN */}

            <Paper elevation={0} sx={paperStyle}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                  alignItems: { xs: "flex-start", sm: "center" },
                }}
              >
                <Avatar
                  sx={{
                    width: 52,
                    height: 52,
                    bgcolor: "primary.light",
                    color: "primary.dark",
                  }}
                >
                  <AccountBalanceWalletOutlined />
                </Avatar>

                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Nominal SPP per bulan
                  </Typography>

                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 800, lineHeight: 1.3 }}
                  >
                    {formatRupiah(nominalSPP)}
                  </Typography>
                </Box>

                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  sx={{
                    ml: { sm: "auto" },
                    width: { xs: "100%", sm: "auto" },
                    flexWrap: "wrap",
                  }}
                >
                  <Chip
                    label={`${jumlahLunas} bulan lunas`}
                    color="success"
                    size="small"
                  />

                  <Chip
                    label={`${jumlahTunggakan} bulan belum lunas`}
                    color={jumlahTunggakan ? "warning" : "default"}
                    size="small"
                  />
                </Stack>
              </Stack>
            </Paper>

            {/* FORM PEMBAYARAN SEMESTER */}

            <Paper elevation={0} sx={paperStyle}>
              <Stack spacing={2.5}>
                <Box>
                  <Typography variant="h6" sx={judulSection}>
                    Pengajuan Pembayaran SPP Semester
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.7, lineHeight: 1.7 }}
                  >
                    Pilih semester dan kirim bukti transfer
                    untuk diverifikasi oleh Admin.
                  </Typography>
                </Box>

                <Divider />

                {/* PILIH SEMESTER */}

                <TextField
                  select
                  fullWidth
                  label="Pilih Semester"
                  value={semester}
                  onChange={(event) => {
                    setSemester(event.target.value);
                    setBuktiTransfer(null);
                    setPesan(null);
                  }}
                  disabled={tahunArsip}
                >
                  <MenuItem value="Ganjil">
                    Semester Ganjil (Juli - Desember)
                  </MenuItem>

                  <MenuItem value="Genap">
                    Semester Genap (Januari - Juni)
                  </MenuItem>
                </TextField>

                {/* RINCIAN TAGIHAN */}

                <Box
                  sx={{
                    p: { xs: 2, sm: 2.5 },
                    bgcolor: "action.hover",
                    borderRadius: 2.5,
                  }}
                >
                  <Box sx={{ mb: 2 }}>
                    <Typography
                      variant="subtitle1"
                      fontWeight={800}
                    >
                      Rincian Tagihan
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Rincian biaya SPP untuk satu semester.
                    </Typography>
                  </Box>

                  <TableContainer
                    sx={{
                      bgcolor: "background.paper",
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 2,
                    }}
                  >
                    <Table
                      size="small"
                      sx={{
                        tableLayout: "fixed",
                        "& td": {
                          py: 1.7,
                          px: { xs: 1.5, sm: 2 },
                          borderBottom: `1px solid ${theme.palette.divider}`,
                        },
                        "& tr:last-child td": {
                          borderBottom: 0,
                        },
                      }}
                    >
                      <TableBody>
                        <TableRow>
                          <TableCell width="42%">
                            <Typography variant="body2" sx={labelRincian}>
                              Semester
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" sx={nilaiRincian}>
                              {informasiSemester.nama}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell>
                            <Typography variant="body2" sx={labelRincian}>
                              Periode
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" sx={nilaiRincian}>
                              {periodeTagihan}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell>
                            <Typography variant="body2" sx={labelRincian}>
                              Jumlah Bulan
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" sx={nilaiRincian}>
                              {jumlahBulanSemester} Bulan
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell>
                            <Typography variant="body2" sx={labelRincian}>
                              Biaya per Bulan
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" sx={nilaiRincian}>
                              {formatRupiah(nominalSPP)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>

                  {/* TOTAL PEMBAYARAN */}

                  <Box
                    sx={{
                      mt: 2,
                      p: { xs: 2, sm: 2.5 },
                      bgcolor: "background.paper",
                      border: `1.5px solid ${theme.palette.primary.main}`,
                      borderRadius: 2,
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1}
                      sx={{
                        alignItems: { xs: "flex-start", sm: "center" },
                        justifyContent: "space-between",
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body2"
                          fontWeight={800}
                          color="text.primary"
                        >
                          Total Pembayaran
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "none" }}
                        >
                          6 bulan × {formatRupiah(nominalSPP)}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          {jumlahBulanSemester} bulan x {formatRupiah(nominalSPP)}
                        </Typography>
                      </Box>

                      <Typography
                        variant="h5"
                        fontWeight={800}
                        color="primary.main"
                        sx={{
                          whiteSpace: "nowrap",
                          lineHeight: 1.3,
                        }}
                      >
                        {formatRupiah(nominalSemester)}
                      </Typography>
                    </Stack>
                  </Box>
                </Box>

                {/* REKENING TUJUAN */}

                <Box>
                  <Typography
                    variant="subtitle1"
                    fontWeight={800}
                    sx={{
                      mb: 1.5,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <AccountBalanceWalletOutlined
                      sx={{ fontSize: 20, mr: 1 }}
                    />
                    Informasi Rekening Tujuan
                  </Typography>

                  <Box
                    sx={{
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 2.5,
                      p: { xs: 2, sm: 2.5 },
                    }}
                  >
                    <Stack spacing={1.8}>
                      {[
                        {
                          label: "Nama Bank",
                          value: REKENING_SPP.bank,
                        },
                        {
                          label: "Nomor Rekening",
                          value: REKENING_SPP.nomorRekening,
                        },
                        {
                          label: "Atas Nama",
                          value: REKENING_SPP.atasNama,
                        },
                      ].map((item, index) => (
                        <Box key={item.label}>
                          <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={0.5}
                            sx={{
                              justifyContent: "space-between",
                              alignItems: { xs: "flex-start", sm: "center" },
                            }}
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                            >
                              {item.label}
                            </Typography>

                            <Typography
                              variant="body2"
                              fontWeight={700}
                              color="text.primary"
                              sx={{
                                textAlign: { sm: "right" },
                                overflowWrap: "anywhere",
                              }}
                            >
                              {item.value}
                            </Typography>
                          </Stack>

                          {index !== 2 && <Divider sx={{ mt: 1.8 }} />}
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                </Box>

                {/* STATUS PENGAJUAN */}

                {pengajuanTerakhir && (
                  <Box
                    sx={{
                      p: { xs: 2, sm: 2.5 },
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 2.5,
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1}
                      sx={{
                        justifyContent: "space-between",
                        alignItems: { xs: "flex-start", sm: "center" },
                      }}
                    >
                      <Typography fontWeight={700}>
                        Status Pengajuan
                      </Typography>

                      <Chip
                        label={statusTerakhir.label}
                        color={statusTerakhir.warna}
                        size="small"
                      />
                    </Stack>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 1.5, lineHeight: 1.7 }}
                    >
                      Tanggal pengajuan:{" "}
                      {formatTanggal(pengajuanTerakhir.tanggal_pengajuan)}
                    </Typography>

                    {pengajuanTerakhir.catatan_admin && (
                      <Alert
                        severity={
                          pengajuanTerakhir.status === "Ditolak"
                            ? "error"
                            : "info"
                        }
                        sx={{ mt: 2, alignItems: "flex-start" }}
                      >
                        <Typography
                          variant="body2"
                          fontWeight={800}
                          sx={{ mb: 0.5 }}
                        >
                          Catatan Admin
                        </Typography>

                        <Typography variant="body2">
                          {pengajuanTerakhir.catatan_admin}
                        </Typography>
                      </Alert>
                    )}

                    {sudahDiajukan && (
                      <Alert severity="info" sx={{ mt: 2 }}>
                        {pengajuanTerakhir.status === "Disetujui" ||
                        pengajuanTerakhir.status === "Diterima"
                          ? "Pembayaran semester ini telah diterima Admin."
                          : "Bukti pembayaran sedang diperiksa Admin. Silakan tunggu hasil verifikasi."}
                      </Alert>
                    )}
                  </Box>
                )}

                {/* UPLOAD BUKTI */}

                {!tahunArsip && !sudahDiajukan && (
                  <>
                    <Box>
                      <Typography
                        variant="subtitle1"
                        fontWeight={800}
                        sx={{
                          mb: 1.5,
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <ReceiptLongOutlined
                          sx={{ fontSize: 20, mr: 1 }}
                        />
                        Upload Bukti Pembayaran
                      </Typography>

                      <Button
                        component="label"
                        variant="outlined"
                        fullWidth
                        startIcon={<CloudUploadOutlined />}
                        disabled={mengirim || !REKENING_RESMI_SUDAH_DIISI}
                        sx={{
                          py: 2,
                          borderStyle: "dashed",
                          borderWidth: 1.5,
                          borderRadius: 2.5,
                          textTransform: "none",
                          fontWeight: 700,
                          lineHeight: 1.5,
                        }}
                      >
                        Pilih Foto Bukti Transfer

                        <input
                          hidden
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={pilihBukti}
                        />
                      </Button>

                      {buktiTransfer && (
                        <Alert severity="success" sx={{ mt: 1.5 }}>
                          <Typography variant="body2">
                            File dipilih: {buktiTransfer.name}
                          </Typography>
                        </Alert>
                      )}

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: "block",
                          mt: 1.2,
                          lineHeight: 1.6,
                        }}
                      >
                        Format file JPG, PNG, atau WEBP.
                        Ukuran maksimal 5 MB.
                      </Typography>
                    </Box>

                    {pesan && (
                      <Alert severity={pesan.tipe}>
                        {pesan.teks}
                      </Alert>
                    )}

                    <Button
                      variant="contained"
                      size="large"
                      fullWidth
                      startIcon={
                        bisaUnggahUlang
                          ? <RefreshOutlined />
                          : <SendOutlined />
                      }
                      onClick={kirimBuktiPembayaran}
                      disabled={
                        mengirim ||
                        !buktiTransfer ||
                        !REKENING_RESMI_SUDAH_DIISI
                      }
                      sx={{
                        py: 1.5,
                        borderRadius: 2,
                        fontWeight: 700,
                        textTransform: "none",
                        boxShadow: "none",
                      }}
                    >
                      {mengirim
                        ? "Mengirim..."
                        : bisaUnggahUlang
                          ? "Unggah Ulang Bukti Pembayaran"
                          : "Kirim Bukti Pembayaran"}
                    </Button>
                  </>
                )}

                {pesan && sudahDiajukan && (
                  <Alert severity={pesan.tipe}>
                    {pesan.teks}
                  </Alert>
                )}
              </Stack>
            </Paper>

            {/* RIWAYAT PENGAJUAN */}

            <Paper elevation={0} sx={paperStyle}>
              <Box sx={{ mb: 2.5 }}>
                <Typography variant="h6" sx={judulSection}>
                  Riwayat Pengajuan Pembayaran
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.6, lineHeight: 1.6 }}
                >
                  Daftar pengajuan pembayaran SPP semester
                  yang pernah dilakukan.
                </Typography>
              </Box>

              {pengajuan.length === 0 ? (
                <Alert severity="info">
                  Belum ada riwayat pengajuan pembayaran semester.
                </Alert>
              ) : (
                <TableContainer>
                  <Table
                    sx={{
                      minWidth: 600,
                      "& th": {
                        bgcolor: "action.hover",
                        fontWeight: 800,
                        fontSize: 12,
                        whiteSpace: "nowrap",
                      },
                      "& td": {
                        py: 1.8,
                      },
                    }}
                  >
                    <TableHead>
                      <TableRow>
                        <TableCell>TANGGAL</TableCell>
                        <TableCell>SEMESTER</TableCell>
                        <TableCell>NOMINAL</TableCell>
                        <TableCell>STATUS</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {pengajuan.map((item) => {
                        const status = statusPengajuan(item.status);

                        return (
                          <TableRow key={item.id} hover>
                            <TableCell>
                              <Typography variant="body2">
                                {formatTanggal(item.tanggal_pengajuan)}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Typography
                                variant="body2"
                                fontWeight={700}
                              >
                                {item.semester}
                              </Typography>

                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {item.tahun_ajaran}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Typography variant="body2" fontWeight={600}>
                                {formatRupiah(
                                  Number(item.nominal || 300000)
                                )}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Chip
                                label={status.label}
                                color={status.warna}
                                size="small"
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>

            {/* RIWAYAT PEMBAYARAN BULANAN */}

            <Paper elevation={0} sx={paperStyle}>
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  alignItems: "flex-start",
                  mb: 1,
                }}
              >
                <InfoOutlined
                  color="primary"
                  fontSize="small"
                  sx={{ mt: 0.4 }}
                />

                <Typography variant="h6" sx={judulSection}>
                  Riwayat Pembayaran SPP Bulanan
                </Typography>
              </Stack>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2.5, lineHeight: 1.7 }}
              >
                Riwayat status pembayaran setiap bulan
                pada tahun ajaran {tahunAjaran}.
              </Typography>

              <TableContainer>
                <Table
                  sx={{
                    minWidth: 520,
                    "& th": {
                      bgcolor: "action.hover",
                      fontWeight: 800,
                      fontSize: 12,
                      whiteSpace: "nowrap",
                    },
                    "& td": {
                      py: 1.8,
                    },
                  }}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell>BULAN</TableCell>
                      <TableCell align="right">NOMINAL</TableCell>
                      <TableCell align="center">
                        STATUS PEMBAYARAN
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {riwayatPembayaran.map((item) => (
                      <TableRow
                        key={`${item.tahun}-${item.bulan}`}
                        hover
                      >
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {item.namaBulan} {item.tahun}
                          </Typography>
                        </TableCell>

                        <TableCell align="right">
                          <Typography variant="body2">
                            {formatRupiah(nominalSPP)}
                          </Typography>
                        </TableCell>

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
