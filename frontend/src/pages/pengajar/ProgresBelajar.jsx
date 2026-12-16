import { useMemo, useState } from "react";
import {
  BusinessOutlined,
  Search,
  ArrowForward,
} from "@mui/icons-material";
import {
  Alert,
  Button,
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
  Chip,
  Avatar,
  Box,
} from "@mui/material";
import { useSearchParams } from "react-router-dom";
import LayoutPengajar from "../../components/pengajar/LayoutPengajar";
import { useProgresBelajar } from "../../context/ProgresBelajarContext";
import { dapatkanPeriodeAkademik } from "../../data/penilaianProgres";
import { useCabangSantri } from "../../hooks/useCabangSantri";
import {
  CABANG_BELUM_DITENTUKAN,
  cocokCabangSantri,
  SEMUA_CABANG,
} from "../../utils/cabangFilter";

const kategoriProgres = [
  { key: "tilawah", label: "Tilawah" },
  { key: "hafalan-quran", label: "Hafalan Qur'an" },
  { key: "hafalan-doa", label: "Do'a" },
  { key: "hafalan-hadist", label: "Hadist" },
];

export default function ProgresBelajar({
  Layout = LayoutPengajar,
  onNavigate,
  onLogout,
  onDetail,
}) {
  const {
    progres,
    loading: progresLoading,
    error: progresError,
    muatUlang: muatUlangProgres,
  } = useProgresBelajar();
  const [searchParams, setSearchParams] = useSearchParams();
  const periodeSekarang = dapatkanPeriodeAkademik();
  const tahunAjaranTerpilih =
    searchParams.get("tahunAjaran") || periodeSekarang.tahunAjaran;
  const semesterTerpilih =
    searchParams.get("semester") || periodeSekarang.semester;
  const [keyword, setKeyword] = useState("");
  const [filterKelas, setFilterKelas] = useState("Semua");
  const [filterCabang, setFilterCabang] = useState(SEMUA_CABANG);
  const {
    dataCabang,
    dataSantri,
    indeksCabangSantri,
    loading: cabangLoading,
    error: cabangError,
    muatUlang: muatUlangCabangSantri,
  } = useCabangSantri();
  const tahunAjaranTersedia = useMemo(() => {
    const tahunMulaiSekarang = Number(
      periodeSekarang.tahunAjaran.split("/")[0]
    );
    const tahunAjaran = new Set([
      periodeSekarang.tahunAjaran,
      ...Array.from({ length: 7 }, (_, index) => {
        const tahunMulai = tahunMulaiSekarang - 3 + index;
        return `${tahunMulai}/${tahunMulai + 1}`;
      }),
      ...progres.map(
        (item) =>
          item.tahunAjaran ||
          dapatkanPeriodeAkademik(item.tanggal).tahunAjaran
      ),
    ]);

    return [...tahunAjaran].sort((a, b) => b.localeCompare(a));
  }, [periodeSekarang.tahunAjaran, progres]);

  const ubahPeriode = (key, value) => {
    const params = new URLSearchParams(searchParams);
    params.set("tahunAjaran", key === "tahunAjaran" ? value : tahunAjaranTerpilih);
    params.set("semester", key === "semester" ? value : semesterTerpilih);
    setSearchParams(params, { replace: true });
  };

  const dataTampil = useMemo(() => {
    const cari = keyword.toLowerCase().trim();
    return dataSantri.filter((santri) => {
      const cocokPencarian =
        santri.nama.toLowerCase().includes(cari) || santri.id.toLowerCase().includes(cari);
      const cocokKelas = filterKelas === "Semua" || santri.kelas === filterKelas;
      const cocokCabang = cocokCabangSantri(
        santri,
        filterCabang,
        indeksCabangSantri
      );
      return cocokPencarian && cocokKelas && cocokCabang;
    });
  }, [dataSantri, keyword, filterKelas, filterCabang, indeksCabangSantri]);
  const totalSantriCabang = dataSantri.filter((santri) =>
    cocokCabangSantri(santri, filterCabang, indeksCabangSantri)
  ).length;

  const progresDalamPeriode = (item) => {
    const periode = dapatkanPeriodeAkademik(item.tanggal);
    return (
      (item.tahunAjaran || periode.tahunAjaran) === tahunAjaranTerpilih &&
      (item.semester || periode.semester) === semesterTerpilih
    );
  };

  return (
    <Layout onNavigate={onNavigate} onLogout={onLogout}>
      <Stack spacing={3.5} sx={{ width: "100%", maxWidth: 1280, mx: "auto", pb: 4 }}>
        {/* Header Title */}
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#1B2A1E" }}>
            Progres Belajar Santri
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Pantau nilai tilawah serta setoran hafalan Al-Qur'an dan do'a setiap santri.
          </Typography>
        </Box>

        {/* Paper Container */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: "18px",
            border: "1px solid #E5ECE4",
            backgroundColor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          {cabangLoading && (
            <Alert severity="info" role="status" sx={{ m: 2 }}>
              Memuat daftar santri dan cabang...
            </Alert>
          )}
          {cabangError && (
            <Alert
              severity="error"
              sx={{ m: 2 }}
              action={
                <Button color="inherit" size="small" onClick={muatUlangCabangSantri}>
                  Coba lagi
                </Button>
              }
            >
              Daftar santri atau cabang gagal dimuat: {cabangError}
            </Alert>
          )}
          {progresLoading && (
            <Alert severity="info" role="status" sx={{ m: 2 }}>
              Memuat data progres belajar...
            </Alert>
          )}
          {progresError && (
            <Alert
              severity="error"
              sx={{ m: 2 }}
              action={
                <Button color="inherit" size="small" onClick={muatUlangProgres}>
                  Coba lagi
                </Button>
              }
            >
              Daftar progres belajar gagal dimuat: {progresError}
            </Alert>
          )}
          {/* Controls Bar */}
          <Box sx={{ p: { xs: 2, sm: 2.75 }, borderBottom: "1px solid #EEF3ED" }}>
            <Stack spacing={2}>
              <Stack
                direction={{ xs: "column", lg: "row" }}
                spacing={2}
                alignItems={{ lg: "center" }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#344638" }}>
                  Periode perkembangan
                </Typography>
                <TextField
                  select
                  size="small"
                  label="Tahun Ajaran"
                  value={tahunAjaranTerpilih}
                  onChange={(e) => ubahPeriode("tahunAjaran", e.target.value)}
                  sx={{ minWidth: 170 }}
                >
                  {tahunAjaranTersedia.map((tahunAjaran) => (
                    <MenuItem key={tahunAjaran} value={tahunAjaran}>
                      {tahunAjaran}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  size="small"
                  label="Semester"
                  value={semesterTerpilih}
                  onChange={(e) => ubahPeriode("semester", e.target.value)}
                  sx={{ minWidth: 145 }}
                >
                  <MenuItem value="Ganjil">Ganjil</MenuItem>
                  <MenuItem value="Genap">Genap</MenuItem>
                </TextField>
              </Stack>
              <Stack
                direction={{ xs: "column", lg: "row" }}
                spacing={2}
                alignItems={{ xs: "stretch", lg: "center" }}
                justifyContent="space-between"
              >
                <TextField
                  size="small"
                  placeholder="Cari nama atau NIS santri..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  sx={{ width: { xs: "100%", lg: 280 } }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ color: "#8E9E90", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  select
                  size="small"
                  value={filterKelas}
                  onChange={(e) => setFilterKelas(e.target.value)}
                  sx={{ minWidth: { xs: "100%", lg: 160 } }}
                >
                  <MenuItem value="Semua">Semua Kelas</MenuItem>
                  <MenuItem value="Pagi">Kelas Pagi</MenuItem>
                  <MenuItem value="Sore">Kelas Sore</MenuItem>
                  <MenuItem value="Malam">Kelas Malam</MenuItem>
                </TextField>
              </Stack>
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
                      <Chip
                        key={cabang.id}
                        label={cabang.label}
                        onClick={() => setFilterCabang(cabang.id)}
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
            </Stack>
          </Box>

          {/* Table */}
          <TableContainer>
            <Table sx={{ minWidth: 700 }}>
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ width: 60 }}>NO</TableCell>
                  <TableCell align="center">NIS</TableCell>
                  <TableCell align="center">NAMA SANTRI</TableCell>
                  <TableCell align="center">KELAS</TableCell>
                  <TableCell align="center">STATUS CAPAIAN</TableCell>
                  <TableCell align="center">AKSI</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {cabangLoading || progresLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      Memuat data santri dan progres belajar...
                    </TableCell>
                  </TableRow>
                ) : dataTampil.length > 0 ? (
                  dataTampil.map((santri, idx) => {
                    const initials = santri.nama
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("");
                    const progresSantri = progres.filter(
                      (item) =>
                        item.santriId === santri.id && progresDalamPeriode(item)
                    );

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
                            <Typography variant="body2" sx={{ fontWeight: 700, color: "#1A251D" }}>
                              {santri.nama}
                            </Typography>
                          </Stack>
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
                        <TableCell>
                          <Box
                            sx={{
                              display: "grid",
                              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                              gap: 0.5,
                            }}
                          >
                            {kategoriProgres.map((kategori) => {
                              const jumlah = progresSantri.filter(
                                (item) => item.jenis === kategori.key
                              ).length;
                              const adaProgres = jumlah > 0;

                              return (
                                <Chip
                                  key={kategori.key}
                                  size="small"
                                  label={`${kategori.label}: ${adaProgres ? `${jumlah} progres` : "Belum ada progres"}`}
                                  sx={{
                                    backgroundColor: adaProgres ? "#DCFCE7" : "#F1F5F1",
                                    color: adaProgres ? "#166534" : "#6A7D6E",
                                    fontWeight: 600,
                                    fontSize: "0.68rem",
                                  }}
                                />
                              );
                            })}
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Button
                            variant="outlined"
                            size="small"
                            endIcon={<ArrowForward sx={{ fontSize: 15 }} />}
                            onClick={() =>
                              onDetail?.(santri, {
                                tahunAjaran: tahunAjaranTerpilih,
                                semester: semesterTerpilih,
                              })
                            }
                            sx={{
                              borderRadius: "8px",
                              borderColor: "#2E6F40",
                              color: "#2E6F40",
                              py: 0.5,
                              px: 1.75,
                              fontSize: "0.78rem",
                              fontWeight: 700,
                              "&:hover": {
                                backgroundColor: "#2E6F40",
                                color: "#FFF",
                              },
                            }}
                          >
                            Detail Progres
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: "#8E9E90" }}>
                      {cabangError || progresError
                        ? "Data belum dapat dimuat."
                        : dataSantri.length
                          ? "Santri tidak ditemukan."
                          : "Belum ada data santri."}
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
              Menampilkan {dataTampil.length} dari {totalSantriCabang} santri
            </Typography>
          </Box>
        </Paper>
      </Stack>
    </Layout>
  );
}
