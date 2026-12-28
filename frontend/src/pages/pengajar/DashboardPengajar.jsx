
import { useEffect, useMemo, useState } from "react";

import {
  Add,
  CheckCircleRounded,
  Download,
  MenuBook,
  PeopleAltOutlined,
  HourglassEmptyRounded,
  Search,
  LocationOn,
  ArrowForward,
} from "@mui/icons-material";

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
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
  Avatar,
  Snackbar,
  Alert,
} from "@mui/material";

import { useNavigate } from "react-router-dom";

import LayoutPengajar from "../../components/pengajar/LayoutPengajar";
import PaginasiTabel, { usePaginasi } from "../../components/PaginasiTabel";

import { useNilai } from "../../context/NilaiContext";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";

import { getNilai } from "../../api/nilai";

import { useCabangSantri } from "../../hooks/useCabangSantri";
import { useKelasCabang } from "../../hooks/useKelasCabang";

import { gabungkanNilaiSantri } from "../../utils/nilaiRoster";

import { SEMUA_CABANG } from "../../utils/cabangFilter";

// =====================================================
// KONFIGURASI
// =====================================================

const aspekPenilaian = [
  { key: "bacaan", label: "Bacaan" },
  { key: "doa", label: "Doa" },
  { key: "tahfidz", label: "Tahfidz" },
  { key: "hadits", label: "Hadits" },
  { key: "adab", label: "Adab" },
];

// =====================================================
// HELPER
// =====================================================

const nilaiKosong = (value) =>
  value === "" ||
  value === "-" ||
  value === null ||
  value === undefined;

const normalisasiNilai = (data) => {
  if (!Array.isArray(data)) return [];

  return data.map((item) => ({
    ...item,
    ...Object.fromEntries(
      aspekPenilaian.map((aspek) => [
        aspek.key,
        item[aspek.key] ?? "-",
      ])
    ),
  }));
};

const ambilIdKelas = (kelas) =>
  kelas?.id ??
  kelas?.kelasId ??
  kelas?.kelas_id;

const ambilIdPengajar = (kelas) =>
  kelas?.pengajarId ??
  kelas?.pengajar_id;

const ambilIdCabang = (kelas) =>
  kelas?.cabangId ??
  kelas?.cabang_id ??
  kelas?.cabang?.id;

const ambilNamaKelas = (kelas) =>
  kelas?.nama ??
  kelas?.namaKelas ??
  kelas?.nama_kelas ??
  "";

const ambilWaktuKelas = (kelas) =>
  kelas?.waktu ??
  kelas?.jamKelas ??
  kelas?.jam_kelas ??
  "";

const ambilNamaWaktu = (kelas) => {
  const informasiKelas = [
    ambilNamaKelas(kelas),
    ambilWaktuKelas(kelas),
  ]
    .filter(Boolean)
    .join(" ");

  const cocok = informasiKelas.match(/pagi|sore/i);

  if (!cocok) {
    return ambilNamaKelas(kelas) || "Belum ditentukan";
  }

  return (
    cocok[0].charAt(0).toUpperCase() +
    cocok[0].slice(1).toLowerCase()
  );
};

// =====================================================
// KOMPONEN DASHBOARD PENGAJAR
// =====================================================

export default function DashboardPengajar({
  pengguna,
  onLogout,
  onNavigate,
}) {
  const navigate = useNavigate();

  // =====================================================
  // CONTEXT
  // =====================================================

  const { nilai, setNilai } = useNilai();

  const { periode } = usePeriodeAkademik();

  // =====================================================
  // DATA SANTRI DAN CABANG
  // =====================================================

  const {
    dataSantri,
    loading: santriLoading,
    error: santriError,
    muatUlang: muatUlangSantri,
  } = useCabangSantri();

  // =====================================================
  // DATA KELAS
  // =====================================================

  const {
    dataKelas,
    loading: kelasLoading,
    error: kelasError,
    muatUlang: muatUlangKelas,
  } = useKelasCabang(SEMUA_CABANG);

  // =====================================================
  // STATE
  // =====================================================

  const [nilaiMemuat, setNilaiMemuat] = useState(true);

  const [nilaiError, setNilaiError] = useState("");

  const [keyword, setKeyword] = useState("");

  const [filterKelas, setFilterKelas] = useState("Semua");

  const [filterStatus, setFilterStatus] = useState("Semua");

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // =====================================================
  // IDENTITAS PENGAJAR
  // =====================================================

  const idPengajar =
    pengguna?.pengajarId ??
    pengguna?.pengajar_id;

  const idCabang =
    pengguna?.cabangId ??
    pengguna?.cabang_id;

  // =====================================================
  // MEMUAT NILAI DARI API
  // =====================================================

  useEffect(() => {
    const controller = new AbortController();

    const ambilNilai = async () => {
      try {
        setNilaiMemuat(true);
        setNilaiError("");

        const data = await getNilai(controller.signal);

        if (!Array.isArray(data)) {
          throw new Error(
            "Format data nilai dari server tidak sesuai."
          );
        }

        setNilai(normalisasiNilai(data));
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Gagal mengambil nilai:", error);

          setNilaiError(
            error.message || "Gagal mengambil data nilai."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setNilaiMemuat(false);
        }
      }
    };

    ambilNilai();

    return () => controller.abort();
  }, [setNilai]);

  // =====================================================
  // NILAI BERDASARKAN PERIODE AKTIF
  // =====================================================

  const tahunAjaran = periode?.tahunAjaran || "";

  const semester = periode?.semester || "";

  const nilaiPeriodeTersimpan = useMemo(() => {
    if (!tahunAjaran || !semester) return [];

    return nilai.filter(
      (item) =>
        String(item.tahunAjaran) === String(tahunAjaran) &&
        String(item.semester) === String(semester)
    );
  }, [nilai, tahunAjaran, semester]);

  // =====================================================
  // MENGGABUNGKAN DATA SANTRI DAN NILAI
  // Menggunakan helper yang sama dengan InputNilai.jsx
  // =====================================================

  const nilaiPeriode = useMemo(() => {
    return gabungkanNilaiSantri(
      dataSantri,
      nilaiPeriodeTersimpan,
      {
        tahunAjaran,
        semester,
      },
      aspekPenilaian
    );
  }, [
    dataSantri,
    nilaiPeriodeTersimpan,
    tahunAjaran,
    semester,
  ]);

  // =====================================================
  // FILTER KELAS BERDASARKAN PENGAJAR
  // =====================================================

  const kelasDiampu = useMemo(() => {
    if (idPengajar == null) return [];

    return dataKelas.filter((kelas) => {
      const pengajarKelas = ambilIdPengajar(kelas);

      const cabangKelas = ambilIdCabang(kelas);

      const namaKelas = [
        ambilNamaKelas(kelas),
        ambilWaktuKelas(kelas),
      ]
        .join(" ")
        .toLowerCase();

      const pengajarCocok =
        pengajarKelas != null &&
        String(pengajarKelas) === String(idPengajar);

      const cabangCocok =
        idCabang == null ||
        cabangKelas == null ||
        String(cabangKelas) === String(idCabang);

      const waktuCocok =
        namaKelas.includes("pagi") ||
        namaKelas.includes("sore");

      return (
        pengajarCocok &&
        cabangCocok &&
        waktuCocok
      );
    });
  }, [dataKelas, idPengajar, idCabang]);

  // =====================================================
  // ID KELAS YANG DIAMPU
  // =====================================================

  const idKelasDiampu = useMemo(() => {
    return new Set(
      kelasDiampu
        .map((kelas) => ambilIdKelas(kelas))
        .filter((id) => id != null)
        .map(String)
    );
  }, [kelasDiampu]);

  // =====================================================
  // DATA SANTRI BINAAN
  // =====================================================

  const santriBinaan = useMemo(() => {
    return nilaiPeriode
      .filter((item) =>
        idKelasDiampu.has(String(item.kelasId))
      )
      .map((item) => {
        const kelas = kelasDiampu.find(
          (kelasItem) =>
            String(ambilIdKelas(kelasItem)) ===
            String(item.kelasId)
        );

        return {
          ...item,
          nis: item.nis,
          nama: item.nama,
          kelas: ambilNamaWaktu(kelas),
          kelasNama: ambilNamaKelas(kelas),
          bacaan: item.bacaan ?? "-",
          doa: item.doa ?? "-",
          tahfidz: item.tahfidz ?? "-",
          hadits: item.hadits ?? "-",
          adab: item.adab ?? "-",
        };
      });
  }, [
    nilaiPeriode,
    kelasDiampu,
    idKelasDiampu,
  ]);

  // =====================================================
  // MENGHITUNG RATA-RATA
  // =====================================================

  const hitungRataRata = (item) => {
    const nilaiValid = aspekPenilaian
      .map((aspek) => item[aspek.key])
      .filter(
        (nilai) =>
          !nilaiKosong(nilai) &&
          Number.isFinite(Number(nilai))
      )
      .map(Number);

    if (nilaiValid.length === 0) {
      return "0.0";
    }

    const total = nilaiValid.reduce(
      (sum, nilai) => sum + nilai,
      0
    );

    return (total / nilaiValid.length).toFixed(1);
  };

  // =====================================================
  // MEMERIKSA KELENGKAPAN NILAI
  // =====================================================

  const isLengkap = (item) => {
    return aspekPenilaian.every((aspek) => {
      const nilaiAspek = item[aspek.key];

      return (
        !nilaiKosong(nilaiAspek) &&
        Number.isFinite(Number(nilaiAspek))
      );
    });
  };

  // =====================================================
  // STATISTIK
  // =====================================================

  const jumlahLengkap = santriBinaan.filter(
    isLengkap
  ).length;

  const jumlahBelum =
    santriBinaan.length - jumlahLengkap;

  // =====================================================
  // PILIHAN KELAS
  // =====================================================

  const waktuKelasDiampu = useMemo(() => {
    return [
      ...new Set(
        santriBinaan
          .map((item) => item.kelas)
          .filter(Boolean)
      ),
    ];
  }, [santriBinaan]);

  // =====================================================
  // FILTER PENCARIAN, KELAS, DAN STATUS
  // =====================================================

  const dataTampil = useMemo(() => {
    return santriBinaan.filter((item) => {
      const nama = String(item.nama || "").toLowerCase();

      const nis = String(item.nis || "").toLowerCase();

      const kataKunci = keyword.trim().toLowerCase();

      const matchSearch =
        nama.includes(kataKunci) ||
        nis.includes(kataKunci);

      const matchKelas =
        filterKelas === "Semua" ||
        item.kelas === filterKelas;

      const lengkap = isLengkap(item);

      const matchStatus =
        filterStatus === "Semua" ||
        (filterStatus === "Lengkap" && lengkap) ||
        (filterStatus === "Belum" && !lengkap);

      return (
        matchSearch &&
        matchKelas &&
        matchStatus
      );
    });
  }, [
    santriBinaan,
    keyword,
    filterKelas,
    filterStatus,
  ]);

  const paginasi = usePaginasi(dataTampil);

  // =====================================================
  // UNDUH REKAP CSV
  // =====================================================

  const unduhRekap = () => {
    const header = [
      "NIS",
      "Nama Santri",
      "Kelas",
      "Bacaan",
      "Doa",
      "Tahfidz",
      "Hadits",
      "Adab",
      "Rata-rata",
      "Status",
    ];

    const rows = dataTampil.map((item) => [
      item.nis,
      item.nama,
      item.kelas,
      item.bacaan,
      item.doa,
      item.tahfidz,
      item.hadits,
      item.adab,
      hitungRataRata(item),
      isLengkap(item) ? "Lengkap" : "Belum Lengkap",
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      "rekap-nilai-santri-rsq-kids.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

    setToast({
      open: true,
      message: "Rekap nilai CSV berhasil diunduh!",
      severity: "success",
    });
  };

  // =====================================================
  // KARTU STATISTIK
  // =====================================================

  const kartuStat = [
    {
      label: "Total Santri Binaan",
      angka: santriBinaan.length,
      desc: "Santri aktif di kelas yang diampu",
      icon: PeopleAltOutlined,
      color: "#2E6F40",
      bg: "#EBF5ED",
    },
    {
      label: "Kelas Diampu",
      angka: kelasDiampu.length,
      desc: "Kelas Pagi & Sore - City Garden",
      icon: MenuBook,
      color: "#D97706",
      bg: "#FEF3C7",
    },
    {
      label: "Nilai Terinput Lengkap",
      angka: `${jumlahLengkap} / ${santriBinaan.length}`,
      desc: "Siap cetak rapor",
      icon: CheckCircleRounded,
      color: "#16A34A",
      bg: "#DCFCE7",
    },
    {
      label: "Perlu Dilengkapi",
      angka: jumlahBelum,
      desc: "Belum lengkap nilainya",
      icon: HourglassEmptyRounded,
      color: "#DC2626",
      bg: "#FEE2E2",
    },
  ];

  // =====================================================
  // STATUS PEMUATAN
  // =====================================================

  const loading =
    nilaiMemuat ||
    santriLoading ||
    kelasLoading;

  const errorPemuatan =
    nilaiError ||
    santriError ||
    kelasError;

  // =====================================================
  // TAMPILAN
  // =====================================================

  return (
    <LayoutPengajar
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
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: "20px",
            background:
              "linear-gradient(135deg, #2E6F40 0%, #1A4426 100%)",
            color: "#FFFFFF",
            position: "relative",
            overflow: "hidden",
            boxShadow:
              "0 10px 30px rgba(30, 75, 42, 0.15)",
          }}
        >
          <Box
            sx={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              flexDirection: {
                xs: "column",
                md: "row",
              },
              justifyContent: "space-between",
              alignItems: {
                xs: "flex-start",
                md: "center",
              },
              gap: 2.5,
            }}
          >
            <Box>
              <Chip
                label={`SEMESTER ${
                  periode?.semester || "…"
                } · T.A ${
                  periode?.tahunAjaran || "…"
                }`}
                size="small"
                sx={{
                  backgroundColor:
                    "rgba(255,255,255,0.15)",
                  color: "#FBBF24",
                  fontWeight: 800,
                  fontSize: "0.72rem",
                  letterSpacing: "0.06em",
                  mb: 1.5,
                  border:
                    "1px solid rgba(255,255,255,0.25)",
                }}
              />

              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: "#FFF",
                  mb: 0.75,
                }}
              >
                Selamat Datang,{" "}
                {pengguna?.nama || "Pengajar"}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: "rgba(255,255,255,0.85)",
                  maxWidth: 560,
                }}
              >
                Pantau perkembangan hafalan santri,
                input nilai harian, dan pantau
                kelengkapan rapor santri binaan.
              </Typography>
            </Box>

            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                width: {
                  xs: "100%",
                  md: "auto",
                },
              }}
            >
              <Button
                variant="outlined"
                startIcon={<Download />}
                onClick={unduhRekap}
                disabled={!dataTampil.length}
                sx={{
                  flex: {
                    xs: 1,
                    sm: "initial",
                  },
                  color: "#FFFFFF",
                  borderColor:
                    "rgba(255,255,255,0.4)",
                  backgroundColor:
                    "rgba(255,255,255,0.08)",
                  fontWeight: 700,
                  py: 1.15,
                  px: 2.2,
                  borderRadius: "12px",
                  "&:hover": {
                    borderColor: "#FFFFFF",
                    backgroundColor:
                      "rgba(255,255,255,0.18)",
                  },
                }}
              >
                Unduh Rekap
              </Button>

              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() =>
                  navigate("/pengajar/input-nilai")
                }
                sx={{
                  flex: {
                    xs: 1,
                    sm: "initial",
                  },
                  backgroundColor: "#F59E0B",
                  color: "#1B2A1E",
                  fontWeight: 700,
                  py: 1.15,
                  px: 2.5,
                  borderRadius: "12px",
                  "&:hover": {
                    backgroundColor: "#D97706",
                  },
                }}
              >
                Input Nilai
              </Button>
            </Stack>
          </Box>
        </Paper>

        {/* INFORMASI CABANG */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: "16px",
            border: "1px solid #E5ECE4",
            backgroundColor: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "12px",
              backgroundColor: "#EBF5ED",
              color: "#2E6F40",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <LocationOn sx={{ fontSize: 27 }} />
          </Box>

          <Box>
            <Typography
              variant="body2"
              sx={{
                color: "#6A7E6D",
                fontWeight: 600,
              }}
            >
              Cabang Tempat Mengajar
            </Typography>

            <Typography
              variant="h6"
              sx={{
                color: "#2E6F40",
                fontWeight: 800,
              }}
            >
              {pengguna?.cabangNama ||
                pengguna?.cabang_nama ||
                "City Garden"}
            </Typography>
          </Box>
        </Paper>

        {/* PESAN ERROR */}
        {errorPemuatan && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => {
                  muatUlangSantri();
                  muatUlangKelas();
                }}
              >
                Coba lagi
              </Button>
            }
          >
            Gagal memuat data: {errorPemuatan}
          </Alert>
        )}

        {/* STATISTIK */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(1, minmax(0, 1fr))",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(4, minmax(0, 1fr))",
            },
            gap: 2.5,
          }}
        >
          {kartuStat.map((item) => {
            const Icon = item.icon;

            return (
              <Card
                key={item.label}
                sx={{
                  width: "100%",
                  p: 2.5,
                  borderRadius: "16px",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow:
                      "0 12px 25px -4px rgba(0,0,0,0.08)",
                    borderColor: item.color,
                  },
                }}
              >
                <CardContent
                  sx={{
                    p: 0,
                    width: "100%",
                    "&:last-child": {
                      pb: 0,
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: "100%",
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: 2,
                    }}
                  >
                    <Box
                      sx={{
                        flex: "1 1 auto",
                        minWidth: 0,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          color: "#6A7E6D",
                          mb: 0.5,
                        }}
                      >
                        {item.label}
                      </Typography>

                      <Typography
                        variant="h3"
                        sx={{
                          fontWeight: 800,
                          color: "#1A251D",
                          mb: 0.5,
                        }}
                      >
                        {loading ? "..." : item.angka}
                      </Typography>

                      <Typography
                        variant="caption"
                        sx={{
                          color: "#6A7E6D",
                          fontWeight: 500,
                        }}
                      >
                        {item.desc}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: "12px",
                        backgroundColor: item.bg,
                        color: item.color,
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon sx={{ fontSize: 22 }} />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>

        {/* DAFTAR NILAI DAN SANTRI */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: "18px",
            border: "1px solid #E5ECE4",
            backgroundColor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              p: { xs: 2, sm: 3 },
              borderBottom: "1px solid #EEF3ED",
            }}
          >
            <Stack
              direction={{
                xs: "column",
                md: "row",
              }}
              spacing={2}
              sx={{
                alignItems: { md: "center" },
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    color: "#1B2A1E",
                  }}
                >
                  Daftar Nilai & Santri Binaan
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Periksa progres nilai setiap santri
                  dan pantau kelengkapan nilai rapor.
                </Typography>
              </Box>

              <Stack
                direction={{
                  xs: "column",
                  sm: "row",
                }}
                spacing={1.5}
              >
                <TextField
                  size="small"
                  placeholder="Cari nama atau NIS santri..."
                  value={keyword}
                  onChange={(e) =>
                    setKeyword(e.target.value)
                  }
                  sx={{
                    width: {
                      xs: "100%",
                      sm: 240,
                    },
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

                <TextField
                  select
                  size="small"
                  value={filterKelas}
                  onChange={(e) =>
                    setFilterKelas(e.target.value)
                  }
                  sx={{ minWidth: 140 }}
                >
                  <MenuItem value="Semua">
                    Semua Kelas
                  </MenuItem>

                  {waktuKelasDiampu.map((waktu) => (
                    <MenuItem
                      key={waktu}
                      value={waktu}
                    >
                      Kelas {waktu}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  size="small"
                  value={filterStatus}
                  onChange={(e) =>
                    setFilterStatus(e.target.value)
                  }
                  sx={{ minWidth: 150 }}
                >
                  <MenuItem value="Semua">
                    Semua Status
                  </MenuItem>

                  <MenuItem value="Lengkap">
                    Nilai Lengkap
                  </MenuItem>

                  <MenuItem value="Belum">
                    Belum Lengkap
                  </MenuItem>
                </TextField>
              </Stack>
            </Stack>
          </Box>

          {/* TABEL */}
          <TableContainer>
            <Table sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ width: 60 }}>
                    NO
                  </TableCell>

                  <TableCell>NIS</TableCell>

                  <TableCell>NAMA SANTRI</TableCell>

                  <TableCell>KELAS</TableCell>

                  <TableCell>RATA-RATA</TableCell>

                  <TableCell>KELENGKAPAN</TableCell>

                  <TableCell align="center">
                    AKSI
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      align="center"
                      sx={{ py: 6 }}
                    >
                      Memuat data santri dan nilai...
                    </TableCell>
                  </TableRow>
                ) : dataTampil.length > 0 ? (
                  paginasi.pagedItems.map((item, idx) => {
                    const lengkap = isLengkap(item);

                    const avg = hitungRataRata(item);

                    const initials = String(item.nama || "")
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("");

                    return (
                      <TableRow key={item.nis} hover>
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
                          {item.nis}
                        </TableCell>

                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={1.5}
                            sx={{ alignItems: "center" }}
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
                              {item.nama}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={`Kelas ${item.kelas}`}
                            size="small"
                            sx={{
                              backgroundColor:
                                item.kelas === "Pagi"
                                  ? "#FEF3C7"
                                  : "#EFF6FF",
                              color:
                                item.kelas === "Pagi"
                                  ? "#92400E"
                                  : "#1E40AF",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                            }}
                          />
                        </TableCell>

                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 800,
                              color:
                                Number(avg) >= 88
                                  ? "#166534"
                                  : "#B45309",
                            }}
                          >
                            {avg}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Chip
                            size="small"
                            label={
                              lengkap
                                ? "Lengkap"
                                : "Belum Lengkap"
                            }
                            sx={{
                              backgroundColor: lengkap
                                ? "#DCFCE7"
                                : "#FEE2E2",
                              color: lengkap
                                ? "#166534"
                                : "#991B1B",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                            }}
                          />
                        </TableCell>

                        <TableCell align="center">
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() =>
                              navigate("/pengajar/input-nilai")
                            }
                            sx={{
                              py: 0.4,
                              px: 1.5,
                              fontSize: "0.78rem",
                              fontWeight: 700,
                              borderRadius: "8px",
                              borderColor: lengkap
                                ? "#CBD5E1"
                                : "#2E6F40",
                              color: lengkap
                                ? "#475569"
                                : "#2E6F40",
                              backgroundColor: lengkap
                                ? "#F8FAFC"
                                : "#F4FAF5",
                            }}
                          >
                            {lengkap
                              ? "Lihat Nilai"
                              : "Input Nilai"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      align="center"
                      sx={{
                        py: 6,
                        color: "#8E9E90",
                      }}
                    >
                      {!idPengajar
                        ? "Data pengajar belum ditemukan."
                        : kelasDiampu.length === 0
                          ? "Belum ada kelas Pagi atau Sore yang ditugaskan kepada pengajar ini di cabang tersebut."
                          : "Tidak ada santri yang sesuai dengan kelas yang diampu."}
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

          {/* FOOTER */}
          <Box
            sx={{
              p: 2,
              px: 3,
              backgroundColor: "#FCFDFC",
              borderTop: "1px solid #EEF3ED",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
            >
              Menampilkan {dataTampil.length} dari{" "}
              {santriBinaan.length} santri binaan
            </Typography>

            <Button
              endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
              onClick={() =>
                navigate("/pengajar/raport-santri")
              }
              sx={{
                color: "#2E6F40",
                fontWeight: 700,
                fontSize: "0.82rem",
              }}
            >
              Lihat Seluruh Raport Santri
            </Button>
          </Box>
        </Paper>
      </Stack>

      {/* NOTIFIKASI */}
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() =>
          setToast((prev) => ({
            ...prev,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={toast.severity}
          onClose={() =>
            setToast((prev) => ({
              ...prev,
              open: false,
            }))
          }
          sx={{ borderRadius: "10px" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </LayoutPengajar>
  );
}
