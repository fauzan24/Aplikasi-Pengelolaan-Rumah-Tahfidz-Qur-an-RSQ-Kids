
import { useEffect, useMemo, useState } from "react";
import {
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
import { SEMUA_CABANG } from "../../utils/cabangFilter";

const kategoriProgres = [
  { key: "tilawah", label: "Tilawah" },
  { key: "hafalan-quran", label: "Hafalan Qur'an" },
  { key: "hafalan-doa", label: "Do'a" },
  { key: "hafalan-hadist", label: "Hadist" },
];

const ambilIdKelas = (kelas) =>
  kelas?.id ?? kelas?.kelasId ?? kelas?.kelas_id;

const ambilIdPengajar = (kelas) =>
  kelas?.pengajarId ?? kelas?.pengajar_id;

const ambilIdKelasSantri = (santri) =>
  santri?.kelasId ?? santri?.kelas_id;

export default function ProgresBelajar({
  pengguna,
  Layout = LayoutPengajar,
  onNavigate,
  onLogout,
  onDetail,
}) {
  // ==============================
  // DATA PROGRES
  // ==============================

  const {
    progres = [],
    loading: progresLoading,
    error: progresError,
    muatUlang: muatUlangProgres,
  } = useProgresBelajar();

  // ==============================
  // PERIODE AKADEMIK
  // ==============================

  const {
    periode: periodeSekarang,
    loading: periodeLoading,
    error: periodeError,
    muatUlang: muatUlangPeriode,
  } = usePeriodeAkademik();

  const [searchParams, setSearchParams] = useSearchParams();

  const tahunAjaranTerpilih =
    searchParams.get("tahunAjaran") ||
    periodeSekarang?.tahunAjaran ||
    "";

  const semesterTerpilih =
    searchParams.get("semester") ||
    periodeSekarang?.semester ||
    "";

  const [keyword, setKeyword] = useState("");
  const [filterKelas, setFilterKelas] = useState("Semua");

  // ==============================
  // DATA SANTRI
  // ==============================

  const {
    dataSantri = [],
    loading: santriLoading,
    error: santriError,
    muatUlang: muatUlangSantri,
  } = useCabangSantri();

  // ==============================
  // DATA KELAS
  // ==============================

  const {
    dataKelas = [],
    loading: kelasLoading,
    error: kelasError,
    muatUlang: muatUlangKelas,
  } = useKelasCabang(SEMUA_CABANG);

  // ==============================
  // IDENTITAS PENGGUNA
  // ==============================

  const isPengajar = pengguna?.role === "pengajar";

  const idPengajarLogin =
    pengguna?.pengajarId ?? pengguna?.pengajar_id;

  // ==============================
  // FILTER KELAS PENGAJAR
  // ==============================

  const kelasPengajar = useMemo(() => {
    if (!isPengajar) return [];

    if (
      idPengajarLogin === undefined ||
      idPengajarLogin === null ||
      idPengajarLogin === ""
    ) {
      return [];
    }

    return dataKelas.filter(
      (kelas) =>
        String(ambilIdPengajar(kelas)) ===
        String(idPengajarLogin)
    );
  }, [dataKelas, isPengajar, idPengajarLogin]);

  // ==============================
  // NORMALISASI KELAS
  // ==============================

  const kelasUntukDitampilkan = useMemo(() => {
    const semuaKelas = dataKelas
      .map((kelas) => ({
        ...kelas,
        id: ambilIdKelas(kelas),
        nama:
          kelas.nama ??
          kelas.nama_kelas ??
          kelas.namaKelas ??
          "Kelas tanpa nama",
        waktu: kelas.waktu ?? kelas.jadwal ?? "",
      }))
      .filter(
        (kelas) =>
          kelas.id !== undefined &&
          kelas.id !== null
      );

    // Admin dapat melihat semua kelas.
    if (!isPengajar) {
      return semuaKelas;
    }

    // Pengajar hanya dapat melihat kelas yang diampu.
    const idKelasPengajar = new Set(
      kelasPengajar.map((kelas) =>
        String(ambilIdKelas(kelas))
      )
    );

    return semuaKelas.filter((kelas) =>
      idKelasPengajar.has(String(kelas.id))
    );
  }, [dataKelas, isPengajar, kelasPengajar]);

  // ==============================
  // PILIHAN FILTER KELAS
  // ==============================

  const opsiKelasUntukDitampilkan = useMemo(() => {
    return kelasUntukDitampilkan.map((kelas) => ({
      value: String(kelas.id),
      label: `${kelas.nama}${
        kelas.waktu ? ` (${kelas.waktu})` : ""
      }`,
    }));
  }, [kelasUntukDitampilkan]);

  // Reset filter apabila kelas yang dipilih tidak tersedia.
  useEffect(() => {
    if (
      filterKelas !== "Semua" &&
      !opsiKelasUntukDitampilkan.some(
        (kelas) =>
          kelas.value === String(filterKelas)
      )
    ) {
      setFilterKelas("Semua");
    }
  }, [filterKelas, opsiKelasUntukDitampilkan]);

  // ==============================
  // FILTER SANTRI BERDASARKAN PENGAJAR
  // ==============================

  const santriUntukProgres = useMemo(() => {
    // Hilangkan santri Waiting List.
    const santriAktif = dataSantri.filter(
      (santri) => !isSantriWaitingList(santri)
    );

    // Jika admin, tampilkan semua santri aktif.
    if (!isPengajar) {
      return santriAktif;
    }

    // Buat daftar ID kelas yang diampu pengajar.
    const idKelasDiizinkan = new Set(
      kelasUntukDitampilkan.map((kelas) =>
        String(kelas.id)
      )
    );

    // Pengajar hanya mendapatkan santri dari kelasnya.
    return santriAktif.filter((santri) => {
      const idKelasSantri =
        ambilIdKelasSantri(santri);

      if (
        idKelasSantri === undefined ||
        idKelasSantri === null ||
        idKelasSantri === ""
      ) {
        return false;
      }

      return idKelasDiizinkan.has(
        String(idKelasSantri)
      );
    });
  }, [dataSantri, isPengajar, kelasUntukDitampilkan]);

  // ==============================
  // TAHUN AJARAN TERSEDIA
  // ==============================

  const tahunAjaranTersedia = useMemo(() => {
    const tahunAjaran = new Set([
      ...(periodeSekarang?.tahunAjaran
        ? [periodeSekarang.tahunAjaran]
        : []),

      ...progres.map((item) => {
        if (item.tahunAjaran) {
          return item.tahunAjaran;
        }

        if (!item.tanggal) {
          return null;
        }

        return dapatkanPeriodeAkademik(
          item.tanggal
        )?.tahunAjaran;
      }),
    ]);

    return [...tahunAjaran]
      .filter(Boolean)
      .sort((a, b) => b.localeCompare(a));
  }, [periodeSekarang, progres]);

  // ==============================
  // UBAH PERIODE
  // ==============================

  const ubahPeriode = (key, value) => {
    const params = new URLSearchParams(searchParams);

    params.set(
      "tahunAjaran",
      key === "tahunAjaran"
        ? value
        : tahunAjaranTerpilih
    );

    params.set(
      "semester",
      key === "semester"
        ? value
        : semesterTerpilih
    );

    setSearchParams(params, { replace: true });
  };

  // ==============================
  // FILTER PERIODE PROGRES
  // ==============================

  const progresDalamPeriode = (item) => {
    if (!tahunAjaranTerpilih || !semesterTerpilih) {
      return false;
    }

    const periode = item.tanggal
      ? dapatkanPeriodeAkademik(item.tanggal)
      : {};

    const tahunItem =
      item.tahunAjaran || periode?.tahunAjaran;

    const semesterItem =
      item.semester || periode?.semester;

    return (
      String(tahunItem) ===
        String(tahunAjaranTerpilih) &&
      String(semesterItem).toLowerCase() ===
        String(semesterTerpilih).toLowerCase()
    );
  };

  // Periksa apakah periode terpilih memiliki data progres.
  const adaProgresPadaPeriode = useMemo(() => {
    return progres.some((item) =>
      progresDalamPeriode(item)
    );
  }, [
    progres,
    tahunAjaranTerpilih,
    semesterTerpilih,
  ]);

  // ==============================
  // FILTER DATA SANTRI
  // ==============================

  const dataTampil = useMemo(() => {
    // Jika periode tidak memiliki progres,
    // kosongkan daftar santri.
    if (!adaProgresPadaPeriode) {
      return [];
    }

    const cari = keyword.toLowerCase().trim();

    return santriUntukProgres.filter((santri) => {
      const namaSantri = String(
        santri.nama ?? ""
      ).toLowerCase();

      const nisSantri = String(
        santri.id ?? ""
      ).toLowerCase();

      const cocokPencarian =
        namaSantri.includes(cari) ||
        nisSantri.includes(cari);

      const idKelasSantri =
        ambilIdKelasSantri(santri);

      const cocokFilterKelas =
        filterKelas === "Semua" ||
        String(idKelasSantri) ===
          String(filterKelas);

      return cocokPencarian && cocokFilterKelas;
    });
  }, [
    santriUntukProgres,
    keyword,
    filterKelas,
    adaProgresPadaPeriode,
  ]);

  // ==============================
  // TAMPILAN
  // ==============================

  return (
    <Layout
      onNavigate={onNavigate}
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
        {/* HEADER */}

        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 800,
              color: "#1B2A1E",
            }}
          >
            Progres Belajar Santri
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            Pantau nilai tilawah serta setoran hafalan
            Al-Qur'an dan do'a setiap santri.
          </Typography>

          {periodeError && (
            <Alert
              severity="error"
              sx={{ mt: 1 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={muatUlangPeriode}
                >
                  Coba lagi
                </Button>
              }
            >
              Periode akademik gagal dimuat: {periodeError}
            </Alert>
          )}
        </Box>

        {/* CONTAINER UTAMA */}

        <Paper
          elevation={0}
          sx={{
            borderRadius: "18px",
            border: "1px solid #E5ECE4",
            backgroundColor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          {/* NOTIFIKASI */}

          {santriLoading && (
            <Alert
              severity="info"
              role="status"
              sx={{ m: 2 }}
            >
              Memuat daftar santri...
            </Alert>
          )}

          {santriError && (
            <Alert
              severity="error"
              sx={{ m: 2 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={muatUlangSantri}
                >
                  Coba lagi
                </Button>
              }
            >
              Daftar santri gagal dimuat: {santriError}
            </Alert>
          )}

          {kelasLoading && (
            <Alert
              severity="info"
              role="status"
              sx={{ m: 2 }}
            >
              Memuat daftar kelas...
            </Alert>
          )}

          {kelasError && (
            <Alert
              severity="error"
              sx={{ m: 2 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={muatUlangKelas}
                >
                  Coba lagi
                </Button>
              }
            >
              Daftar kelas gagal dimuat: {kelasError}
            </Alert>
          )}

          {progresLoading && (
            <Alert
              severity="info"
              role="status"
              sx={{ m: 2 }}
            >
              Memuat data progres belajar...
            </Alert>
          )}

          {progresError && (
            <Alert
              severity="error"
              sx={{ m: 2 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={muatUlangProgres}
                >
                  Coba lagi
                </Button>
              }
            >
              Daftar progres belajar gagal dimuat: {progresError}
            </Alert>
          )}

          {/* FILTER DAN PENCARIAN */}

          <Box
            sx={{
              p: { xs: 2, sm: 2.75 },
              borderBottom: "1px solid #EEF3ED",
            }}
          >
            <Stack spacing={2}>
              {/* FILTER KELAS */}

              <Box>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: "text.secondary",
                    display: "block",
                    mb: 0.75,
                  }}
                >
                  Filter Kelas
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
                  aria-label="Filter kelas"
                >
                  {[
                    {
                      id: "Semua",
                      label: "Semua Kelas",
                    },
                    ...opsiKelasUntukDitampilkan.map(
                      (kelas) => ({
                        id: kelas.value,
                        label: kelas.label,
                      })
                    ),
                  ].map((kelas) => {
                    const active =
                      String(filterKelas) ===
                      String(kelas.id);

                    return (
                      <Button
                        key={kelas.id}
                        onClick={() =>
                          setFilterKelas(kelas.id)
                        }
                        disabled={
                          kelasLoading ||
                          Boolean(kelasError)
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
                          backgroundColor: active
                            ? "primary.main"
                            : "#FFFFFF",
                          color: active
                            ? "primary.contrastText"
                            : "text.primary",
                          border: "1px solid",
                          borderColor: active
                            ? "primary.main"
                            : "#E2EAE1",
                          boxShadow: "none",
                          "&:hover": {
                            backgroundColor: active
                              ? "primary.dark"
                              : "#F8FAF8",
                            borderColor: active
                              ? "primary.dark"
                              : "#C5D8C7",
                            boxShadow: "none",
                            transform: "none",
                          },
                        }}
                      >
                        {kelas.label}
                      </Button>
                    );
                  })}

                  {!kelasLoading &&
                    !kelasError &&
                    opsiKelasUntukDitampilkan.length === 0 && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          gridColumn: "1 / -1",
                          textAlign: "center",
                          py: 1.5,
                        }}
                      >
                        {isPengajar
                          ? "Belum ada kelas yang diampu."
                          : "Belum ada data kelas."}
                      </Typography>
                    )}
                </Box>
              </Box>

              {/* TAHUN AJARAN, SEMESTER, PENCARIAN */}

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "minmax(0, 1fr)",
                    md: "repeat(2, minmax(0, 1fr))",
                    lg: "repeat(3, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                <TextField
                  select
                  size="small"
                  label="Tahun Ajaran"
                  value={tahunAjaranTerpilih}
                  onChange={(e) =>
                    ubahPeriode(
                      "tahunAjaran",
                      e.target.value
                    )
                  }
                  disabled={
                    periodeLoading || !periodeSekarang
                  }
                  sx={{
                    width: "100%",
                    minWidth: 0,
                  }}
                >
                  {tahunAjaranTersedia.map(
                    (tahunAjaran) => (
                      <MenuItem
                        key={tahunAjaran}
                        value={tahunAjaran}
                      >
                        {tahunAjaran}
                      </MenuItem>
                    )
                  )}
                </TextField>

                <TextField
                  select
                  size="small"
                  label="Semester"
                  value={semesterTerpilih}
                  onChange={(e) =>
                    ubahPeriode(
                      "semester",
                      e.target.value
                    )
                  }
                  disabled={
                    periodeLoading || !periodeSekarang
                  }
                  sx={{
                    width: "100%",
                    minWidth: 0,
                  }}
                >
                  <MenuItem value="Ganjil">
                    Ganjil
                  </MenuItem>

                  <MenuItem value="Genap">
                    Genap
                  </MenuItem>
                </TextField>

                <TextField
                  size="small"
                  placeholder="Cari nama atau NIS santri..."
                  value={keyword}
                  onChange={(e) =>
                    setKeyword(e.target.value)
                  }
                  sx={{
                    width: "100%",
                    minWidth: 0,
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search
                          sx={{
                            color: "#8E9E90",
                            fontSize: 20,
                          }}
                        />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            </Stack>
          </Box>

          {/* TABEL SANTRI */}

          <TableContainer>
            <Table sx={{ minWidth: 700 }}>
              <TableHead>
                <TableRow>
                  <TableCell
                    align="center"
                    sx={{ width: 60 }}
                  >
                    NO
                  </TableCell>

                  <TableCell align="center">
                    NIS
                  </TableCell>

                  <TableCell align="center">
                    NAMA SANTRI
                  </TableCell>

                  <TableCell align="center">
                    KELAS
                  </TableCell>

                  <TableCell align="center">
                    STATUS CAPAIAN
                  </TableCell>

                  <TableCell align="center">
                    AKSI
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {santriLoading ||
                kelasLoading ||
                progresLoading ||
                periodeLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      align="center"
                      sx={{ py: 6 }}
                    >
                      Memuat data santri dan progres belajar...
                    </TableCell>
                  </TableRow>
                ) : dataTampil.length > 0 ? (
                  dataTampil.map((santri, idx) => {
                    const initials = String(
                      santri.nama ?? ""
                    )
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("");

                    const progresSantri = progres.filter(
                      (item) =>
                        String(item.santriId) ===
                          String(santri.id) &&
                        progresDalamPeriode(item)
                    );

                    return (
                      <TableRow
                        key={santri.id}
                        hover
                      >
                        <TableCell
                          align="center"
                          sx={{
                            color: "#8E9E90",
                            fontWeight: 600,
                          }}
                        >
                          {idx + 1}
                        </TableCell>

                        <TableCell
                          sx={{
                            fontWeight: 700,
                            color: "#2E6F40",
                            fontSize: "0.84rem",
                          }}
                        >
                          {santri.id}
                        </TableCell>

                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={1.5}
                            alignItems="center"
                          >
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

                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 700,
                                color: "#1A251D",
                              }}
                            >
                              {santri.nama}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={
                              santri.kelasNama
                                ? `${santri.kelasNama} (${
                                    santri.kelasWaktu ||
                                    santri.kelas
                                  })`
                                : `Belum dipilih (${
                                    santri.kelas ?? "-"
                                  })`
                            }
                            size="small"
                            sx={{
                              backgroundColor:
                                santri.kelas === "Pagi"
                                  ? "#FEF3C7"
                                  : "#EFF6FF",
                              color:
                                santri.kelas === "Pagi"
                                  ? "#92400E"
                                  : "#1E40AF",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                            }}
                          />
                        </TableCell>

                        <TableCell>
                          <Box
                            sx={{
                              display: "grid",
                              gridTemplateColumns:
                                "repeat(2, minmax(0, 1fr))",
                              gap: 0.5,
                            }}
                          >
                            {kategoriProgres.map(
                              (kategori) => {
                                const jumlah =
                                  progresSantri.filter(
                                    (item) =>
                                      item.jenis ===
                                      kategori.key
                                  ).length;

                                const adaProgres =
                                  jumlah > 0;

                                return (
                                  <Chip
                                    key={kategori.key}
                                    size="small"
                                    label={`${
                                      kategori.label
                                    }: ${
                                      adaProgres
                                        ? `${jumlah} progres`
                                        : "Belum ada progres"
                                    }`}
                                    sx={{
                                      backgroundColor:
                                        adaProgres
                                          ? "#DCFCE7"
                                          : "#F1F5F1",
                                      color: adaProgres
                                        ? "#166534"
                                        : "#6A7D6E",
                                      fontWeight: 600,
                                      fontSize: "0.68rem",
                                    }}
                                  />
                                );
                              }
                            )}
                          </Box>
                        </TableCell>

                        <TableCell align="center">
                          <Button
                            variant="outlined"
                            size="small"
                            endIcon={
                              <ArrowForward
                                sx={{ fontSize: 15 }}
                              />
                            }
                            onClick={() =>
                              onDetail?.(santri, {
                                tahunAjaran:
                                  tahunAjaranTerpilih,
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
                    <TableCell
                      colSpan={6}
                      align="center"
                      sx={{
                        py: 6,
                        color: "#8E9E90",
                      }}
                    >
                      {santriError ||
                      kelasError ||
                      progresError
                        ? "Data belum dapat dimuat."
                        : !adaProgresPadaPeriode
                          ? "Belum ada data progres pada tahun ajaran dan semester ini."
                          : santriUntukProgres.length
                            ? "Santri tidak ditemukan."
                            : dataSantri.length
                              ? "Belum ada santri untuk progres. Santri berstatus Waiting List tidak masuk daftar."
                              : "Belum ada data santri."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* FOOTER */}

          <Box
            sx={{
              p: 2,
              px: 3,
              backgroundColor: "#FCFDFC",
              borderTop: "1px solid #EEF3ED",
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
            >
              Menampilkan {dataTampil.length} dari{" "}
              {santriUntukProgres.length} santri
            </Typography>
          </Box>
        </Paper>
      </Stack>
    </Layout>
  );
}
