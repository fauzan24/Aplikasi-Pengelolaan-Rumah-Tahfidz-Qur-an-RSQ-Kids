
import { useEffect, useMemo, useState } from "react";

import {
  AccountBalanceWalletOutlined,
  CalendarMonthOutlined,
  EventAvailableOutlined,
  MenuBook,
  ScheduleOutlined,
} from "@mui/icons-material";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";

import LayoutWalisantri from "../../components/walisantri/LayoutWalisantri";

import { getAbsensi } from "../../api/absensi";
import { getPembayaranSpp } from "../../api/pembayaranSpp";
import { getSantri } from "../../api/santri";

import {
  nominalSPP,
  buatStatusPembayaran,
  formatRupiah,
} from "../../data/pembayaranSPP";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const ringkasanAwal = [
  {
    label: "Jumlah Absensi",
    nilai: "0 Kali",
    keterangan: "Total catatan kehadiran",
    icon: EventAvailableOutlined,
    warna: "primary",
    latar: (theme) => `${theme.palette.primary.main}14`,
  },
  {
    label: "Kelas",
    nilai: "-",
    keterangan: "Kelas ananda",
    icon: MenuBook,
    warna: "info",
    latar: (theme) => `${theme.palette.info.main}14`,
  },
  {
    label: "Tagihan SPP",
    nilai: formatRupiah(nominalSPP),
    keterangan: "SPP bulan berjalan",
    icon: AccountBalanceWalletOutlined,
    warna: "secondary",
    latar: (theme) => `${theme.palette.secondary.main}1A`,
  },
];

export default function DashboardWalisantri({ pengguna, onLogout }) {
  const theme = useTheme();

  const namaPengguna = pengguna?.nama || "Wali Santri";
  const santriId = pengguna?.santriId;

  const [sekarang] = useState(() => new Date());

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [santri, setSantri] = useState(null);
  const [kelas, setKelas] = useState(null);
  const [jumlahAbsensi, setJumlahAbsensi] = useState(0);
  const [statusPembayaran, setStatusPembayaran] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    async function muatDashboard() {
      if (!santriId) {
        setError(
          "Akun wali santri belum terhubung dengan data santri."
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        // Ambil periode akademik aktif
        const responsePeriode = await fetch(
          `${API_URL}/periode-akademik`,
          { signal: controller.signal }
        );

        const dataPeriode = await responsePeriode.json();

        if (!responsePeriode.ok) {
          throw new Error(
            dataPeriode.error ||
              "Gagal mengambil periode akademik."
          );
        }

        const periodeTahun = dataPeriode.tahunAjaran;

        // Ambil data santri, absensi, pembayaran, dan kelas
        const [
          dataSantri,
          dataAbsensi,
          dataPembayaran,
          responseKelas,
        ] = await Promise.all([
          getSantri(controller.signal),

          getAbsensi(
            periodeTahun,
            dataPeriode.semester,
            controller.signal
          ),

          getPembayaranSpp(
            periodeTahun,
            controller.signal,
            santriId
          ),

          fetch(`${API_URL}/kelas`, {
            signal: controller.signal,
          }).then(async (response) => {
            const result = await response.json();

            if (!response.ok) {
              throw new Error(
                result.error || "Gagal mengambil data kelas."
              );
            }

            return result;
          }),
        ]);

        if (controller.signal.aborted) return;

        // Cari data santri yang terhubung dengan akun wali
        const dataAnanda = dataSantri.find(
          (item) =>
            String(item.id) === String(santriId)
        );

        if (!dataAnanda) {
          throw new Error(
            "Data santri untuk akun wali ini tidak ditemukan."
          );
        }

        setSantri(dataAnanda);

        // Cari kelas berdasarkan kelasId santri
        const dataKelas = responseKelas.find(
          (item) =>
            String(item.id) === String(dataAnanda.kelasId)
        );

        setKelas(dataKelas || null);

        // Hitung SELURUH catatan absensi milik santri
        // Status Hadir, Sakit, Izin, dan Alfa semuanya dihitung.
        const absensiAnanda = dataAbsensi.filter(
          (item) =>
            String(item.nis).trim() ===
            String(santriId).trim()
        );

        setJumlahAbsensi(absensiAnanda.length);

        // Cari data pembayaran milik santri
        const pembayaranAnanda = dataPembayaran.find(
          (item) =>
            String(item.id) === String(santriId)
        );

        // Hitung status pembayaran berdasarkan bulan lunas
        if (pembayaranAnanda) {
          const hasilStatus = buatStatusPembayaran(
            pembayaranAnanda,
            periodeTahun,
            new Date()
          );

          setStatusPembayaran(hasilStatus);
        } else {
          setStatusPembayaran([]);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(
            "Gagal memuat dashboard wali:",
            err
          );

          setError(
            err.message || "Gagal memuat data dashboard."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    muatDashboard();

    return () => controller.abort();
  }, [santriId]);

  // Bulan yang sudah jatuh tempo tetapi belum dibayar
  const tunggakanSPP = useMemo(() => {
    return statusPembayaran.filter(
      (item) =>
        item.status === "Menunggak" ||
        item.status === "Belum Lunas"
    );
  }, [statusPembayaran]);

  // Ringkasan dashboard wali santri
  const ringkasanWali = [
    {
      ...ringkasanAwal[0],
      nilai: `${jumlahAbsensi} Kali`,
      keterangan: "Total catatan kehadiran",
    },
    {
      ...ringkasanAwal[1],
      nilai: kelas?.nama || santri?.kelasNama || "-",
      keterangan:
        kelas?.waktu ||
        santri?.kelasWaktu ||
        "Kelas ananda",
    },
    {
      ...ringkasanAwal[2],
      nilai: formatRupiah(nominalSPP),
      keterangan:
        tunggakanSPP.length > 0
          ? `${tunggakanSPP.length} bulan belum dibayar`
          : "SPP bulan berjalan",
    },
  ];

  const jadwalKelas =
    kelas?.jadwal || "Jadwal belum tersedia";

  const waktuKelas =
    kelas?.waktu || santri?.kelasWaktu || "-";

  const ruanganKelas = kelas?.ruangan || "";

  const namaKelas =
    kelas?.nama || santri?.kelasNama || "-";

  return (
    <LayoutWalisantri
      pengguna={pengguna}
      onLogout={onLogout}
    >
      <Stack
        spacing={3.5}
        sx={{
          width: "100%",
          maxWidth: 1280,
          mx: "auto",
          pb: 4,
        }}
      >
        {/* HEADER DASHBOARD */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: `${theme.shape.borderRadius + 8}px`,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
            color: theme.palette.primary.contrastText,
            position: "relative",
            overflow: "hidden",
            boxShadow: `0 10px 30px ${theme.palette.primary.dark}26`,
          }}
        >
          <Chip
            label="PORTAL WALI SANTRI"
            size="small"
            sx={{
              mb: 1.5,
              bgcolor: "rgba(255,255,255,0.15)",
              color: theme.palette.secondary.light,
              border: "1px solid rgba(255,255,255,0.25)",
              fontSize: "0.72rem",
              fontWeight: 800,
              letterSpacing: "0.06em",
            }}
          />

          <Typography
            variant="h4"
            sx={{
              mb: 0.75,
              color: "inherit",
              fontWeight: 800,
            }}
          >
            Ahlan wa Sahlan, {namaPengguna}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              maxWidth: 620,
              color: "rgba(255,255,255,0.85)",
            }}
          >
            Pantau jumlah absensi, jadwal kelas, dan pembayaran
            SPP ananda dalam satu halaman.
          </Typography>

          {santri && (
            <Typography
              variant="body2"
              sx={{
                mt: 1.5,
                color: "rgba(255,255,255,0.9)",
                fontWeight: 600,
              }}
            >
              Santri: {santri.nama}
            </Typography>
          )}
        </Paper>

        {/* PESAN ERROR */}
        {error && (
          <Alert severity="error">
            {error}
          </Alert>
        )}

        {/* LOADING */}
        {loading && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              py: 3,
            }}
          >
            <CircularProgress size={30} />
          </Box>
        )}

        {/* KARTU RINGKASAN */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
            },
            gap: 2.5,
          }}
        >
          {ringkasanWali.map((item) => {
            const Icon = item.icon;

            return (
              <Card
                key={item.label}
                sx={{
                  p: 2.5,
                  borderRadius: `${theme.shape.borderRadius + 4}px`,
                }}
              >
                <CardContent
                  sx={{
                    p: 0,
                    "&:last-child": { pb: 0 },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: 2,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          mb: 0.5,
                          color: "text.secondary",
                          fontWeight: 600,
                        }}
                      >
                        {item.label}
                      </Typography>

                      <Typography
                        variant="h5"
                        sx={{
                          color: "text.primary",
                          fontWeight: 800,
                        }}
                      >
                        {loading ? "-" : item.nilai}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {item.keterangan}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        width: 46,
                        height: 46,
                        flexShrink: 0,
                        display: "grid",
                        placeItems: "center",
                        borderRadius: `${theme.shape.borderRadius}px`,
                        color: theme.palette[item.warna].main,
                        bgcolor: item.latar(theme),
                      }}
                    >
                      <Icon />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>

        {/* JADWAL DAN TUNGGAKAN */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "1.45fr 1fr",
            },
            alignItems: "start",
            gap: 2.5,
          }}
        >
          {/* JADWAL BELAJAR */}
          <Paper
            component="section"
            aria-labelledby="jadwal-hari-ini"
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: `${theme.shape.borderRadius + 4}px`,
            }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                alignItems: "center",
                mb: 2.5,
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: `${theme.shape.borderRadius}px`,
                  color: "primary.main",
                  bgcolor: `${theme.palette.primary.main}14`,
                }}
              >
                <CalendarMonthOutlined />
              </Box>

              <Box>
                <Typography
                  id="jadwal-hari-ini"
                  component="h2"
                  variant="h6"
                >
                  Jadwal Belajar
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {sekarang.toLocaleDateString("id-ID", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </Typography>
              </Box>
            </Stack>

            <Card
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: `${theme.shape.borderRadius}px`,
                bgcolor: "background.default",
                boxShadow: "none",
              }}
            >
              <Stack spacing={1.5}>
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: "center" }}
                >
                  <ScheduleOutlined color="primary" />

                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700 }}
                  >
                    {waktuKelas}
                  </Typography>

                  <Chip
                    label={namaKelas}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ ml: "auto" }}
                  />
                </Stack>

                <DividerLine />

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Hari: {jadwalKelas}
                </Typography>

                {ruanganKelas && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Ruangan: {ruanganKelas}
                  </Typography>
                )}

                {kelas?.pengajar && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Pengajar: {kelas.pengajar}
                  </Typography>
                )}
              </Stack>
            </Card>
          </Paper>

          {/* TUNGGAKAN SPP */}
          <Paper
            component="section"
            aria-labelledby="tunggakan-spp"
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: `${theme.shape.borderRadius + 4}px`,
            }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                alignItems: "center",
                mb: 2.5,
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: `${theme.shape.borderRadius}px`,
                  color: "secondary.dark",
                  bgcolor: `${theme.palette.secondary.main}1A`,
                }}
              >
                <AccountBalanceWalletOutlined />
              </Box>

              <Box>
                <Typography
                  id="tunggakan-spp"
                  component="h2"
                  variant="h6"
                >
                  Tunggakan SPP
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {loading
                    ? "Memuat data pembayaran..."
                    : `${tunggakanSPP.length} bulan belum dibayar`}
                </Typography>
              </Box>
            </Stack>

            {!loading &&
              tunggakanSPP.length === 0 &&
              !error && (
                <Alert severity="success">
                  Tidak ada tunggakan SPP sampai bulan ini.
                </Alert>
              )}

            <Stack spacing={1}>
              {tunggakanSPP.map((item) => (
                <Card
                  key={`${item.bulan}-${item.tahun}`}
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: `${theme.shape.borderRadius}px`,
                    boxShadow: "none",
                    "&:hover": {
                      bgcolor: "background.default",
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      alignItems: "center",
                    }}
                  >
                    <CalendarMonthOutlined
                      sx={{
                        color: "text.secondary",
                        fontSize: 20,
                      }}
                    />

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600 }}
                      >
                        SPP Bulan {item.namaBulan} {item.tahun}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {formatRupiah(nominalSPP)}
                      </Typography>
                    </Box>

                    <Chip
                      label={item.status}
                      size="small"
                      color={
                        item.status === "Menunggak"
                          ? "error"
                          : "warning"
                      }
                      variant="outlined"
                    />
                  </Stack>
                </Card>
              ))}
            </Stack>
          </Paper>
        </Box>
      </Stack>
    </LayoutWalisantri>
  );
}

function DividerLine() {
  return (
    <Box
      sx={{
        width: "100%",
        height: "1px",
        bgcolor: "divider",
      }}
    />
  );
}
