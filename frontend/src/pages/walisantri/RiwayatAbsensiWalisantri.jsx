
import { useEffect, useMemo, useState } from "react";

import {
  CalendarMonthOutlined,
  EventAvailableOutlined,
  EventBusyOutlined,
  EventNoteOutlined,
  HealingOutlined,
  RefreshOutlined,
} from "@mui/icons-material";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
  Button,
} from "@mui/material";

import LayoutWalisantri from "../../components/walisantri/LayoutWalisantri";
import { getAbsensi } from "../../api/absensi";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";

const statusConfig = {
  hadir: {
    label: "Hadir",
    color: "success",
    icon: EventAvailableOutlined,
  },
  izin: {
    label: "Izin",
    color: "warning",
    icon: EventNoteOutlined,
  },
  sakit: {
    label: "Sakit",
    color: "info",
    icon: HealingOutlined,
  },
  alfa: {
    label: "Alpa",
    color: "error",
    icon: EventBusyOutlined,
  },
};

function normalisasiStatus(status) {
  const nilai = String(status || "")
    .trim()
    .toLowerCase();

  if (nilai === "alpa" || nilai === "alfa") {
    return "alfa";
  }

  return nilai;
}

function formatTanggal(tanggal) {
  if (!tanggal) return "-";

  const [tahun, bulan, hari] = String(tanggal)
    .slice(0, 10)
    .split("-")
    .map(Number);

  const date = new Date(tahun, bulan - 1, hari);

  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatBulan(value) {
  const [tahun, bulan] = value.split("-").map(Number);

  return new Date(tahun, bulan - 1, 1).toLocaleDateString(
    "id-ID",
    {
      month: "long",
      year: "numeric",
    }
  );
}

export default function RiwayatAbsensiWalisantri({
  pengguna,
  onLogout,
}) {
  const { periode } = usePeriodeAkademik();

  const [dataAbsensi, setDataAbsensi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterBulan, setFilterBulan] = useState("semua");

  const santriId = pengguna?.santriId;

  useEffect(() => {
    const controller = new AbortController();

    async function muatAbsensi() {
      if (!santriId) {
        setError(
          "Akun wali santri belum terhubung dengan data santri."
        );
        setLoading(false);
        return;
      }

      if (!periode?.tahunAjaran || !periode?.semester) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const hasil = await getAbsensi(
          periode.tahunAjaran,
          periode.semester,
          controller.signal
        );

        if (controller.signal.aborted) return;

        // Pastikan hanya menampilkan absensi santri milik wali.
        const absensiAnanda = Array.isArray(hasil)
          ? hasil.filter(
              (item) =>
                String(item.nis).trim() ===
                String(santriId).trim()
            )
          : [];

        setDataAbsensi(absensiAnanda);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Gagal mengambil riwayat absensi:", err);
          setError(
            err.message || "Gagal memuat riwayat absensi."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    muatAbsensi();

    return () => controller.abort();
  }, [santriId, periode?.tahunAjaran, periode?.semester]);

  // Mengurutkan absensi dari tanggal terbaru.
  const absensiTerurut = useMemo(() => {
    return [...dataAbsensi].sort((a, b) =>
      String(b.tanggal).localeCompare(String(a.tanggal))
    );
  }, [dataAbsensi]);

  // Pilihan bulan berdasarkan data yang tersedia.
  const pilihanBulan = useMemo(() => {
    const bulanUnik = [
      ...new Set(
        absensiTerurut.map((item) =>
          String(item.tanggal).slice(0, 7)
        )
      ),
    ];

    return bulanUnik.sort((a, b) => b.localeCompare(a));
  }, [absensiTerurut]);

  // Filter riwayat berdasarkan bulan.
  const absensiDitampilkan = useMemo(() => {
    if (filterBulan === "semua") {
      return absensiTerurut;
    }

    return absensiTerurut.filter(
      (item) =>
        String(item.tanggal).slice(0, 7) === filterBulan
    );
  }, [absensiTerurut, filterBulan]);

  // Menghitung ringkasan kehadiran.
  const ringkasan = useMemo(() => {
    const jumlah = {
      hadir: 0,
      izin: 0,
      sakit: 0,
      alfa: 0,
    };

    absensiDitampilkan.forEach((item) => {
      const status = normalisasiStatus(item.status);

      if (Object.prototype.hasOwnProperty.call(jumlah, status)) {
        jumlah[status] += 1;
      }
    });

    return jumlah;
  }, [absensiDitampilkan]);

  const daftarRingkasan = [
    {
      label: "Hadir",
      nilai: ringkasan.hadir,
      icon: EventAvailableOutlined,
      color: "success",
    },
    {
      label: "Izin",
      nilai: ringkasan.izin,
      icon: EventNoteOutlined,
      color: "warning",
    },
    {
      label: "Sakit",
      nilai: ringkasan.sakit,
      icon: HealingOutlined,
      color: "info",
    },
    {
      label: "Alpa",
      nilai: ringkasan.alfa,
      icon: EventBusyOutlined,
      color: "error",
    },
  ];

  const handleMuatUlang = () => {
    setFilterBulan("semua");
    setDataAbsensi([]);
    setError("");

    // Memicu pemuatan ulang dengan memperbarui state filter.
    // Tombol ini juga bisa digunakan setelah berpindah periode.
    window.location.reload();
  };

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
        {/* HEADER */}
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "primary.main",
              mb: 0.75,
            }}
          >
            Riwayat Absensi
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            Pantau catatan kehadiran ananda selama mengikuti
            kegiatan belajar di Rumah Sahabat Qur'an.
          </Typography>
        </Box>

        {/* INFORMASI PERIODE */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
          >
            <CalendarMonthOutlined color="primary" />

            <Box sx={{ flex: 1 }}>
              <Typography
                variant="body2"
                fontWeight={700}
              >
                Tahun Ajaran {periode?.tahunAjaran || "-"}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                Semester {periode?.semester || "-"}
              </Typography>
            </Box>

            <Chip
              label="Riwayat Kehadiran"
              size="small"
              color="success"
              variant="outlined"
            />
          </Stack>
        </Paper>

        {/* ERROR */}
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
              py: 5,
            }}
          >
            <CircularProgress />
          </Box>
        )}

        {!loading && !error && (
          <>
            {/* RINGKASAN */}
            <Box>
              <Typography
                variant="h6"
                fontWeight={700}
                sx={{ mb: 2 }}
              >
                Ringkasan Kehadiran
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    sm: "repeat(4, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                {daftarRingkasan.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Card
                      key={item.label}
                      elevation={0}
                      sx={{
                        borderRadius: 3,
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <CardContent sx={{ p: 2.5 }}>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          spacing={1}
                        >
                          <Box>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              fontWeight={600}
                            >
                              {item.label}
                            </Typography>

                            <Typography
                              variant="h4"
                              fontWeight={800}
                              sx={{ mt: 0.75 }}
                            >
                              {item.nilai}
                            </Typography>
                          </Box>

                          <Box
                            sx={{
                              width: 42,
                              height: 42,
                              borderRadius: 2,
                              display: "grid",
                              placeItems: "center",
                              bgcolor: `${item.color}.light`,
                              color: `${item.color}.dark`,
                            }}
                          >
                            <Icon />
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>
            </Box>

            {/* DAFTAR RIWAYAT */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "stretch", sm: "center" }}
                spacing={2}
                sx={{ mb: 3 }}
              >
                <Box>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                  >
                    Daftar Riwayat Kehadiran
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    {absensiDitampilkan.length} catatan absensi
                  </Typography>
                </Box>

                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                >
                  <FormControl
                    size="small"
                    sx={{ minWidth: 160, flex: 1 }}
                  >
                    <Select
                      value={filterBulan}
                      onChange={(event) =>
                        setFilterBulan(event.target.value)
                      }
                      displayEmpty
                    >
                      <MenuItem value="semua">
                        Semua Bulan
                      </MenuItem>

                      {pilihanBulan.map((bulan) => (
                        <MenuItem key={bulan} value={bulan}>
                          {formatBulan(bulan)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={handleMuatUlang}
                    sx={{ minWidth: 42, px: 1 }}
                    aria-label="Muat ulang halaman"
                  >
                    <RefreshOutlined />
                  </Button>
                </Stack>
              </Stack>

              {absensiDitampilkan.length === 0 ? (
                <Box
                  sx={{
                    textAlign: "center",
                    py: 6,
                  }}
                >
                  <EventNoteOutlined
                    sx={{
                      fontSize: 52,
                      color: "text.disabled",
                      mb: 1,
                    }}
                  />

                  <Typography
                    variant="subtitle1"
                    fontWeight={700}
                  >
                    Belum Ada Riwayat Absensi
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    Catatan kehadiran ananda akan muncul
                    setelah pengajar menginput absensi.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={1.5}>
                  {absensiDitampilkan.map((item, index) => {
                    const status = normalisasiStatus(item.status);
                    const konfigurasi =
                      statusConfig[status];

                    return (
                      <Paper
                        key={`${item.tanggal}-${index}`}
                        variant="outlined"
                        sx={{
                          p: 2,
                          borderRadius: 2.5,
                          boxShadow: "none",
                          transition: "background 0.2s",
                          "&:hover": {
                            bgcolor: "action.hover",
                          },
                        }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          spacing={2}
                        >
                          <Stack
                            direction="row"
                            spacing={1.5}
                            alignItems="center"
                            sx={{ minWidth: 0 }}
                          >
                            <Box
                              sx={{
                                width: 42,
                                height: 42,
                                flexShrink: 0,
                                display: "grid",
                                placeItems: "center",
                                borderRadius: 2,
                                bgcolor: "action.hover",
                                color: "primary.main",
                              }}
                            >
                              <CalendarMonthOutlined />
                            </Box>

                            <Box sx={{ minWidth: 0 }}>
                              <Typography
                                variant="body2"
                                fontWeight={700}
                              >
                                {formatTanggal(item.tanggal)}
                              </Typography>

                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                Catatan kehadiran ananda
                              </Typography>
                            </Box>
                          </Stack>

                          {konfigurasi ? (
                            <Chip
                              label={konfigurasi.label}
                              color={konfigurasi.color}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                minWidth: 72,
                              }}
                            />
                          ) : (
                            <Chip
                              label={item.status || "Tidak diketahui"}
                              size="small"
                              variant="outlined"
                            />
                          )}
                        </Stack>
                      </Paper>
                    );
                  })}
                </Stack>
              )}
            </Paper>

            {/* KETERANGAN */}
            <Alert severity="info">
              Riwayat absensi ini berasal dari data yang
              diinput oleh pengajar. Wali santri hanya dapat
              melihat catatan kehadiran ananda.
            </Alert>
          </>
        )}
      </Stack>
    </LayoutWalisantri>
  );
}
