
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import {
  AddCircleOutlineRounded,
  CalendarMonthOutlined,
  HistoryOutlined,
  LocationOnOutlined,
  Person,
  RefreshOutlined,
  SchoolOutlined,
} from "@mui/icons-material";

import LayoutWalisantri from "../../components/walisantri/LayoutWalisantri";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const formatTanggal = (tanggal) => {
  if (!tanggal) return "-";

  const date = new Date(tanggal);

  if (Number.isNaN(date.getTime())) return tanggal;

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getStatusColor = (status) => {
  const normalized = String(status || "").toLowerCase();

  if (normalized === "diterima") return "success";
  if (normalized === "ditolak") return "error";

  return "warning";
};

export default function RiwayatPendaftaranWalisantri({
  pengguna,
  onLogout,
  onNavigate,
}) {
  const navigate = useNavigate();

  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const ambilRiwayat = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token") ||
        localStorage.getItem("accessToken");

      if (!token) {
        throw new Error(
          "Token login tidak ditemukan. Silakan login kembali."
        );
      }

      const response = await fetch(
        `${API_URL}/api/pendaftaran-santri/saya`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ||
            result.message ||
            "Gagal mengambil riwayat pendaftaran."
        );
      }

      const data = Array.isArray(result)
        ? result
        : result.data ||
          result.pendaftaran ||
          result.riwayat ||
          [];

      setRiwayat(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message || "Terjadi kesalahan saat mengambil data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    ambilRiwayat();
  }, [ambilRiwayat]);

  const bukaPendaftaran = () => {
    navigate("/walisantri/pendaftaran");
  };

  return (
    <LayoutWalisantri
      pengguna={pengguna}
      onLogout={onLogout}
      onNavigate={onNavigate}
      activeItem="Riwayat Pendaftaran"
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 1050,
          mx: "auto",
          pb: 4,
        }}
      >
        <Stack spacing={3}>
          {/* HEADER */}
          <Box>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={2}
            >
              <Box>
                <Typography
                  variant="h5"
                  fontWeight={700}
                  color="#30442e"
                  gutterBottom
                >
                  Riwayat Pendaftaran
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Lihat informasi dan status pendaftaran santri yang
                  telah dikirimkan.
                </Typography>
              </Box>

              <Button
                variant="outlined"
                startIcon={<RefreshOutlined />}
                onClick={ambilRiwayat}
                disabled={loading}
                sx={{
                  borderColor: "#2E6F40",
                  color: "#2E6F40",
                  borderRadius: 2,
                  textTransform: "none",
                  "&:hover": {
                    borderColor: "#245832",
                    backgroundColor: "#f1f6f0",
                  },
                }}
              >
                Muat Ulang
              </Button>
            </Stack>
          </Box>

          {/* RINGKASAN */}
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <Card
                elevation={0}
                sx={{
                  border: "1px solid #E5ECE4",
                  borderRadius: 3,
                  height: "100%",
                }}
              >
                <CardContent>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                  >
                    <Box
                      sx={{
                        p: 1.2,
                        borderRadius: 2,
                        bgcolor: "#edf3eb",
                        color: "#2E6F40",
                      }}
                    >
                      <HistoryOutlined />
                    </Box>

                    <Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Total Pendaftaran
                      </Typography>

                      <Typography variant="h5" fontWeight={700}>
                        {riwayat.length}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Card
                elevation={0}
                sx={{
                  border: "1px solid #E5ECE4",
                  borderRadius: 3,
                  height: "100%",
                }}
              >
                <CardContent>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                  >
                    <Box
                      sx={{
                        p: 1.2,
                        borderRadius: 2,
                        bgcolor: "#fff5df",
                        color: "#b7791f",
                      }}
                    >
                      <CalendarMonthOutlined />
                    </Box>

                    <Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Menunggu
                      </Typography>

                      <Typography variant="h5" fontWeight={700}>
                        {
                          riwayat.filter(
                            (item) =>
                              String(item.status || "").toLowerCase() ===
                              "menunggu"
                          ).length
                        }
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Card
                elevation={0}
                sx={{
                  border: "1px solid #E5ECE4",
                  borderRadius: 3,
                  height: "100%",
                }}
              >
                <CardContent>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                  >
                    <Box
                      sx={{
                        p: 1.2,
                        borderRadius: 2,
                        bgcolor: "#e8f5e9",
                        color: "#2e7d32",
                      }}
                    >
                      <SchoolOutlined />
                    </Box>

                    <Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Diterima
                      </Typography>

                      <Typography variant="h5" fontWeight={700}>
                        {
                          riwayat.filter(
                            (item) =>
                              String(item.status || "").toLowerCase() ===
                              "diterima"
                          ).length
                        }
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* ERROR */}
          {error && (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={ambilRiwayat}
                >
                  Coba Lagi
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {/* LOADING */}
          {loading ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                py: 8,
                gap: 2,
              }}
            >
              <CircularProgress sx={{ color: "#2E6F40" }} />

              <Typography color="text.secondary">
                Memuat riwayat pendaftaran...
              </Typography>
            </Box>
          ) : (
            <>
              {/* DATA KOSONG */}
              {!error && riwayat.length === 0 && (
                <Card
                  elevation={0}
                  sx={{
                    border: "1px solid #E5ECE4",
                    borderRadius: 3,
                  }}
                >
                  <CardContent
                    sx={{
                      py: 6,
                      textAlign: "center",
                    }}
                  >
                    <HistoryOutlined
                      sx={{
                        fontSize: 55,
                        color: "#9eaa9b",
                        mb: 1,
                      }}
                    />

                    <Typography variant="h6" fontWeight={700}>
                      Belum Ada Riwayat Pendaftaran
                    </Typography>

                    <Typography
                      color="text.secondary"
                      variant="body2"
                      sx={{ mt: 1, mb: 3 }}
                    >
                      Riwayat pendaftaran santri yang kamu kirimkan
                      akan ditampilkan di halaman ini.
                    </Typography>

                    <Button
                      variant="contained"
                      startIcon={<AddCircleOutlineRounded />}
                      onClick={bukaPendaftaran}
                      sx={{
                        bgcolor: "#2E6F40",
                        borderRadius: 2,
                        textTransform: "none",
                        "&:hover": {
                          bgcolor: "#245832",
                        },
                      }}
                    >
                      Daftar Santri Baru
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* DAFTAR RIWAYAT */}
              {riwayat.map((item, index) => (
                <Card
                  key={item.id || index}
                  elevation={0}
                  sx={{
                    border: "1px solid #E5ECE4",
                    borderRadius: 3,
                    overflow: "hidden",
                  }}
                >
                  <CardContent
                    sx={{
                      p: {
                        xs: 2,
                        sm: 3,
                      },
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      justifyContent="space-between"
                      alignItems={{
                        xs: "flex-start",
                        sm: "center",
                      }}
                      spacing={1.5}
                    >
                      <Box>
                        <Typography
                          variant="h6"
                          fontWeight={700}
                          color="#30442e"
                        >
                          {item.namaSantri || item.nama_santri || "-"}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 0.5 }}
                        >
                          Tanggal pendaftaran:{" "}
                          {formatTanggal(
                            item.tanggalDaftar || item.tanggal_daftar
                          )}
                        </Typography>
                      </Box>

                      <Chip
                        label={item.status || "Menunggu"}
                        color={getStatusColor(item.status)}
                        size="medium"
                        sx={{ fontWeight: 600 }}
                      />
                    </Stack>

                    <Divider sx={{ my: 2 }} />

                    <Grid container spacing={2}>
                      {/* TEMPAT DAN TANGGAL LAHIR */}
                      <Grid item xs={12} sm={6}>
                        <Stack direction="row" spacing={1.2}>
                          <CalendarMonthOutlined
                            sx={{
                              color: "#66815e",
                              mt: 0.3,
                            }}
                          />

                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Tempat, Tanggal Lahir
                            </Typography>

                            <Typography
                              variant="body2"
                              fontWeight={500}
                            >
                              {item.tempatLahir ||
                                item.tempat_lahir ||
                                "-"}
                              ,{" "}
                              {formatTanggal(
                                item.tanggalLahir ||
                                  item.tanggal_lahir
                              )}
                            </Typography>
                          </Box>
                        </Stack>
                      </Grid>

                      {/* SEKOLAH */}
                      <Grid item xs={12} sm={6}>
                        <Stack direction="row" spacing={1.2}>
                          <SchoolOutlined
                            sx={{
                              color: "#66815e",
                              mt: 0.3,
                            }}
                          />

                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Sekolah
                            </Typography>

                            <Typography
                              variant="body2"
                              fontWeight={500}
                            >
                              {item.sekolah || "-"}
                            </Typography>
                          </Box>
                        </Stack>
                      </Grid>

                      {/* NAMA AYAH */}
                      <Grid item xs={12} sm={6}>
                        <Stack direction="row" spacing={1.2}>
                          <Person
                            sx={{
                              color: "#66815e",
                              mt: 0.3,
                            }}
                          />

                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Nama Ayah
                            </Typography>

                            <Typography
                              variant="body2"
                              fontWeight={500}
                            >
                              {item.namaAyah ||
                                item.nama_ayah ||
                                "-"}
                            </Typography>
                          </Box>
                        </Stack>
                      </Grid>

                      {/* NAMA IBU */}
                      <Grid item xs={12} sm={6}>
                        <Stack direction="row" spacing={1.2}>
                          <Person
                            sx={{
                              color: "#66815e",
                              mt: 0.3,
                            }}
                          />

                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Nama Ibu
                            </Typography>

                            <Typography
                              variant="body2"
                              fontWeight={500}
                            >
                              {item.namaIbu ||
                                item.nama_ibu ||
                                "-"}
                            </Typography>
                          </Box>
                        </Stack>
                      </Grid>

                      {/* ALAMAT */}
                      <Grid item xs={12}>
                        <Stack direction="row" spacing={1.2}>
                          <LocationOnOutlined
                            sx={{
                              color: "#66815e",
                              mt: 0.3,
                            }}
                          />

                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Alamat Tempat Tinggal
                            </Typography>

                            <Typography
                              variant="body2"
                              fontWeight={500}
                            >
                              {item.alamatTempatTinggal ||
                                item.alamat_tempat_tinggal ||
                                "-"}
                            </Typography>
                          </Box>
                        </Stack>
                      </Grid>
                    </Grid>

                    {/* INFORMASI STATUS */}
                    {String(item.status || "").toLowerCase() ===
                      "menunggu" && (
                      <Alert severity="warning" sx={{ mt: 2 }}>
                        Pendaftaran sedang menunggu proses verifikasi
                        dari Admin RSQ-Kids.
                      </Alert>
                    )}

                    {String(item.status || "").toLowerCase() ===
                      "diterima" && (
                      <Alert severity="success" sx={{ mt: 2 }}>
                        Pendaftaran telah diterima. Silakan periksa
                        informasi santri melalui halaman perkembangan
                        belajar.
                      </Alert>
                    )}

                    {String(item.status || "").toLowerCase() ===
                      "ditolak" && (
                      <Alert severity="error" sx={{ mt: 2 }}>
                        Pendaftaran belum dapat diterima. Silakan
                        hubungi Admin RSQ-Kids untuk informasi lebih
                        lanjut.
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              ))}
            </>
          )}
        </Stack>
      </Box>
    </LayoutWalisantri>
  );
}
