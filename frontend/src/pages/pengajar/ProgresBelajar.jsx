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
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";
import { dapatkanPeriodeAkademik } from "../../data/penilaianProgres";
import { useCabangSantri } from "../../hooks/useCabangSantri";
import { useKelasCabang } from "../../hooks/useKelasCabang";
import { isSantriWaitingList } from "../../utils/santriStatus";
import {
  CABANG_BELUM_DITENTUKAN,
  cocokCabangSantri,
  SEMUA_CABANG,
} from "../../utils/cabangFilter";
import { cocokKelasSantri } from "../../utils/kelasFilter";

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
  const {
    periode: periodeSekarang,
    loading: periodeLoading,
    error: periodeError,
    muatUlang: muatUlangPeriode,
  } = usePeriodeAkademik();
  const [searchParams, setSearchParams] = useSearchParams();
  const tahunAjaranTerpilih =
    searchParams.get("tahunAjaran") || periodeSekarang?.tahunAjaran || "";
  const semesterTerpilih =
    searchParams.get("semester") || periodeSekarang?.semester || "";
  const [keyword, setKeyword] = useState("");
  const [filterCabang, setFilterCabang] = useState(SEMUA_CABANG);
  const {
    dataCabang,
    dataSantri,
    indeksCabangSantri,
    loading: cabangLoading,
    error: cabangError,
    muatUlang: muatUlangCabangSantri,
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
  const santriUntukProgres = useMemo(
    () => dataSantri.filter((santri) => !isSantriWaitingList(santri)),
    [dataSantri]
  );
  const tahunAjaranTersedia = useMemo(() => {
    const tahunAjaran = new Set([
      ...(periodeSekarang ? [periodeSekarang.tahunAjaran] : []),
      ...progres.map(
        (item) =>
          item.tahunAjaran ||
          dapatkanPeriodeAkademik(item.tanggal).tahunAjaran
      ),
    ]);

    return [...tahunAjaran].sort((a, b) => b.localeCompare(a));
  }, [periodeSekarang, progres]);

  const ubahPeriode = (key, value) => {
    const params = new URLSearchParams(searchParams);
    params.set("tahunAjaran", key === "tahunAjaran" ? value : tahunAjaranTerpilih);
    params.set("semester", key === "semester" ? value : semesterTerpilih);
    setSearchParams(params, { replace: true });
  };

  const dataTampil = useMemo(() => {
    const cari = keyword.toLowerCase().trim();
    return santriUntukProgres.filter((santri) => {
      const cocokPencarian =
        santri.nama.toLowerCase().includes(cari) || santri.id.toLowerCase().includes(cari);
      const cocokKelas = cocokKelasSantri(santri, filterKelas, kelasTersedia);
      const cocokCabang = cocokCabangSantri(
        santri,
        filterCabang,
        indeksCabangSantri
      );
      return cocokPencarian && cocokKelas && cocokCabang;
    });
  }, [
    santriUntukProgres,
    keyword,
    filterKelas,
    kelasTersedia,
    filterCabang,
    indeksCabangSantri,
  ]);
  const totalSantriCabang = santriUntukProgres.filter((santri) =>
    cocokCabangSantri(santri, filterCabang, indeksCabangSantri)
  ).length;

  const progresDalamPeriode = (item) => {
    const periode = dapatkanPeriodeAkademik(item.tanggal);
    return (
    Boolean(tahunAjaranTerpilih && semesterTerpilih) &&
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
          {periodeError && (
            <Alert severity="error" sx={{ mt: 1 }} action={
              <Button color="inherit" size="small" onClick={muatUlangPeriode}>Coba lagi</Button>
            }>
              Periode akademik gagal dimuat: {periodeError}
            </Alert>
          )}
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
                    ...(santriUntukProgres.some((santri) => !santri.cabangId)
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
                    lg: "repeat(4, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                <TextField
                  select
                  size="small"
                  label="Tahun Ajaran"
                  value={tahunAjaranTerpilih}
                  onChange={(e) => ubahPeriode("tahunAjaran", e.target.value)}
                  disabled={periodeLoading || !periodeSekarang}
                  sx={{ width: "100%", minWidth: 0 }}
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
                  disabled={periodeLoading || !periodeSekarang}
                  sx={{ width: "100%", minWidth: 0 }}
                >
                  <MenuItem value="Ganjil">Ganjil</MenuItem>
                  <MenuItem value="Genap">Genap</MenuItem>
                </TextField>
                <TextField
                  size="small"
                  placeholder="Cari nama atau NIS santri..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  sx={{ width: "100%", minWidth: 0 }}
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
                  label="Kelas"
                  value={filterKelas}
                  onChange={(e) => setFilterKelas(e.target.value)}
                  disabled={kelasLoading || Boolean(kelasError)}
                  helperText={kelasLoading ? "Memuat daftar kelas..." : ""}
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
                        : santriUntukProgres.length
                          ? "Santri tidak ditemukan."
                          : dataSantri.length
                            ? "Belum ada santri untuk progres. Santri berstatus Waiting list tidak masuk daftar."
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
