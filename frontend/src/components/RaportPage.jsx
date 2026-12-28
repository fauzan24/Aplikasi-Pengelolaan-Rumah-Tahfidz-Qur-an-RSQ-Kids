import { useMemo, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  InputAdornment,
  Button,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Card,
  CardContent,
  Snackbar,
  Alert,
} from "@mui/material";
import {
  Search,
  VisibilityOutlined,
  EditOutlined,
  PrintOutlined,
  SchoolOutlined,
  MenuBook,
  Close,
  SaveOutlined,
  EmojiEventsOutlined,
} from "@mui/icons-material";
import { useRaport } from "../context/RaportContext";
import PaginasiTabel, { usePaginasi } from "./PaginasiTabel";
import { useCabangSantri } from "../hooks/useCabangSantri";
import { useKelasCabang } from "../hooks/useKelasCabang";
import { usePeriodeAkademik } from "../context/PeriodeAkademikContext";
import {
  CABANG_BELUM_DITENTUKAN,
  cocokCabangSantri,
  SEMUA_CABANG,
} from "../utils/cabangFilter";
import { cocokKelasSantri } from "../utils/kelasFilter";

const getTahunAjaranBerjalan = () => {
  const sekarang = new Date();
  const tahunMulai =
    sekarang.getMonth() >= 6
      ? sekarang.getFullYear()
      : sekarang.getFullYear() - 1;

  return `${tahunMulai}/${tahunMulai + 1}`;
};

const TEMPLATE_CATATAN = {
  bacaan: [
    "Bacaan semakin lancar; terus latih ketepatan makhraj dan tajwid.",
    "Perlu latihan rutin untuk meningkatkan kelancaran bacaan.",
  ],
  doa: [
    "Hafalan doa semakin baik; lanjutkan murojaah agar lebih mantap.",
    "Perlu mengulang hafalan doa dan memperbaiki pelafalan.",
  ],
  tahfidz: [
    "Setoran hafalan berkembang baik; pertahankan murojaah teratur.",
    "Perlu murojaah rutin agar hafalan lebih lancar dan kuat.",
  ],
  hadits: [
    "Hafalan hadits semakin lancar; lanjutkan mengulang lafaz dan artinya.",
    "Perlu mengulang lafaz hadits serta memahami artinya.",
  ],
  adab: [
    "Menunjukkan sikap santun dan tertib selama kegiatan belajar.",
    "Perlu membiasakan disiplin dan sikap saling menghargai.",
  ],
};

const predikatRataRata = (nilai) => {
  if (!Number.isFinite(nilai)) return "—";
  if (nilai >= 90) return "A";
  if (nilai >= 80) return "B";
  if (nilai >= 70) return "C";
  return "D";
};

export default function RaportPage({ Layout, pengguna, ...layoutProps }) {
  const isPengajar =
    String(pengguna?.role || "").toLowerCase() === "pengajar";

  const { raport, loading, error, muatUlang, simpanCatatan } = useRaport();
  const { periode } = usePeriodeAkademik();

  const [pencarian, setPencarian] = useState("");
  const [filterCabang, setFilterCabang] = useState(SEMUA_CABANG);

  const {
    dataCabang,
    dataSantri,
    indeksCabangSantri,
    loading: cabangLoading,
    error: cabangError,
  } = useCabangSantri();

  const {
    dataKelas,
    kelasTersedia,
    opsiFilterKelas,
    filterKelas,
    setFilterKelas,
    loading: kelasLoading,
    error: kelasError,
    muatUlang: muatUlangKelas,
  } = useKelasCabang(filterCabang);

  // Pengajar hanya menggunakan kelas yang memiliki pengajarId sesuai akun login.
  // Admin tetap menggunakan daftar kelas hasil filter cabang.
  const kelasUntukDitampilkan = useMemo(() => {
    if (!isPengajar) return kelasTersedia;
    if (!pengguna?.pengajarId) return [];

    return dataKelas.filter(
      (kelas) =>
        String(kelas.pengajarId) === String(pengguna.pengajarId)
    );
  }, [
    isPengajar,
    dataKelas,
    kelasTersedia,
    pengguna?.pengajarId,
  ]);

  const opsiKelasUntukDitampilkan = useMemo(() => {
    if (!isPengajar) return opsiFilterKelas;

    return kelasUntukDitampilkan.map((kelas) => ({
      value: String(kelas.id),
      label: `${kelas.nama}${kelas.waktu ? ` (${kelas.waktu})` : ""}`,
    }));
  }, [isPengajar, kelasUntukDitampilkan, opsiFilterKelas]);

  const [periodeFilter, setPeriodeFilter] = useState(null);

  const tahunAjaran =
    periodeFilter?.tahunAjaran ||
    periode?.tahunAjaran ||
    getTahunAjaranBerjalan();

  const semester =
    periodeFilter?.semester || periode?.semester || "Ganjil";

  const [santriTerpilih, setSantriTerpilih] = useState(null);
  const [modeDialog, setModeDialog] = useState("");
  const [catatanEdit, setCatatanEdit] = useState([]);
  const [simpanLoading, setSimpanLoading] = useState(false);
  const [simpanError, setSimpanError] = useState("");

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [tanggalCetak] = useState(() =>
    new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  );

  const tahunAjaranTersedia = useMemo(() => {
    const tahun = new Set(raport.map((item) => item.tahunAjaran));

    if (periode?.tahunAjaran) {
      tahun.add(periode.tahunAjaran);
    }

    if (!tahun.size) {
      tahun.add(getTahunAjaranBerjalan());
    }

    return [...tahun].sort((a, b) => b.localeCompare(a));
  }, [raport, periode]);

  const daftarRaport = useMemo(
    () =>
      raport.filter(
        (item) =>
          item.tahunAjaran === tahunAjaran &&
          item.semester === semester
      ),
    [raport, tahunAjaran, semester]
  );

  const daftarRaportCabang = useMemo(() => {
    if (isPengajar) {
      const idKelasPengajar = new Set(
        kelasUntukDitampilkan.map((kelas) => String(kelas.id))
      );

      return daftarRaport.filter((item) =>
        idKelasPengajar.has(String(item.kelasId))
      );
    }

    return daftarRaport.filter((item) =>
      cocokCabangSantri(item, filterCabang, indeksCabangSantri)
    );
  }, [
    isPengajar,
    daftarRaport,
    kelasUntukDitampilkan,
    filterCabang,
    indeksCabangSantri,
  ]);

  const daftarSantri = useMemo(() => {
    return daftarRaportCabang.filter((item) => {
      const cocokPencarian =
        item.nama.toLowerCase().includes(pencarian.toLowerCase()) ||
        item.nis.toLowerCase().includes(pencarian.toLowerCase());

      const cocokKelas = cocokKelasSantri(
        item,
        filterKelas,
        kelasUntukDitampilkan
      );

      return cocokPencarian && cocokKelas;
    });
  }, [
    daftarRaportCabang,
    pencarian,
    filterKelas,
    kelasUntukDitampilkan,
  ]);

  const paginasi = usePaginasi(daftarSantri);

  const hitungRataRata = (dataNilai) => {
    const nilaiTerisi = dataNilai.filter(
      (item) =>
        item.nilai !== null &&
        Number.isFinite(Number(item.nilai))
    );

    if (!nilaiTerisi.length) return "—";

    const total = nilaiTerisi.reduce(
      (sum, item) => sum + Number(item.nilai),
      0
    );

    return (total / nilaiTerisi.length).toFixed(1);
  };

  const periodeBisaDiedit = (item) =>
    Boolean(
      periode &&
        item.tahunAjaran === periode.tahunAjaran &&
        item.semester === periode.semester &&
        !periode.arsipTahunAjaran.includes(item.tahunAjaran) &&
        !periode.arsipPeriode.some(
          (arsip) =>
            arsip.tahunAjaran === item.tahunAjaran &&
            arsip.semester === item.semester
        )
    );

  const bukaRaport = (item) => {
    setSantriTerpilih(item);
    setModeDialog("lihat");
  };

  const bukaEdit = (item) => {
    setSantriTerpilih(item);

    setCatatanEdit(
      item.nilai.map(
        ({
          aspek,
          catatan,
          predikat,
          catatanOtomatis,
          catatanSaran,
        }) => ({
          aspek,
          catatan,
          predikat,
          catatanSaran,
          otomatis: catatanOtomatis,
        })
      )
    );

    setSimpanError("");
    setModeDialog("edit");
  };

  const ubahCatatan = (aspek, catatan) => {
    setCatatanEdit((sebelumnya) =>
      sebelumnya.map((item) =>
        item.aspek === aspek
          ? { ...item, catatan, otomatis: false }
          : item
      )
    );
  };

  const isiCatatanOtomatis = (aspek) => {
    setCatatanEdit((sebelumnya) =>
      sebelumnya.map((item) =>
        item.aspek === aspek
          ? {
              ...item,
              catatan: item.catatanSaran,
              otomatis: Boolean(item.catatanSaran),
            }
          : item
      )
    );
  };

  const simpanPerkembangan = async () => {
    if (!santriTerpilih) return;

    setSimpanLoading(true);
    setSimpanError("");

    try {
      const raportDiperbarui = await simpanCatatan({
        nis: santriTerpilih.nis,
        tahunAjaran: santriTerpilih.tahunAjaran,
        semester: santriTerpilih.semester,
        catatan: catatanEdit.map((item) => ({
          aspek: item.aspek,
          catatan: item.otomatis ? "" : item.catatan,
        })),
      });

      setSantriTerpilih(raportDiperbarui);
      setModeDialog("lihat");

      setToast({
        open: true,
        message: `Catatan perkembangan ${santriTerpilih.nama} berhasil disimpan.`,
        severity: "success",
      });
    } catch (saveError) {
      setSimpanError(
        saveError.message ||
          "Catatan perkembangan gagal disimpan."
      );
    } finally {
      setSimpanLoading(false);
    }
  };

  const cetakRaport = (item) => {
    setSantriTerpilih(item);
    setModeDialog("lihat");

    setTimeout(() => {
      window.print();
    }, 400);
  };

  return (
    <Layout {...layoutProps}>
      <Stack
        spacing={3.5}
        sx={{
          width: "100%",
          maxWidth: 1280,
          mx: "auto",
          pb: 4,
        }}
      >
                {/* Header Title */}
        <Box>
          <Typography
            variant="h5"
            sx={{ fontWeight: 800, color: "#1B2A1E" }}
          >
            Raport & Laporan Belajar Santri
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            Nilai diambil dari Input Nilai. Catatan perkembangan
            dapat dilengkapi pada periode aktif.
          </Typography>
        </Box>

        {/* 3 Metric Cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(1, minmax(0, 1fr))",
              sm: "repeat(4, minmax(0, 1fr))",
            },
            gap: 2.5,
          }}
        >
          {[
            {
              label: "Total Raport Tersedia",
              count: `${daftarRaportCabang.length} Santri`,
              icon: MenuBook,
              color: "#2E6F40",
              bg: "#EBF5ED",
            },
            {
              label: "Raport Kelas Pagi",
              count: `${
                daftarRaportCabang.filter(
                  (x) => x.kelas === "Pagi"
                ).length
              } Santri`,
              icon: SchoolOutlined,
              color: "#D97706",
              bg: "#FEF3C7",
            },
            {
              label: "Raport Kelas Sore",
              count: `${
                daftarRaportCabang.filter(
                  (x) => x.kelas === "Sore"
                ).length
              } Santri`,
              icon: EmojiEventsOutlined,
              color: "#2563EB",
              bg: "#EFF6FF",
            },

          ].map((item) => {
            const Icon = item.icon;

            return (
              <Card
                key={item.label}
                sx={{
                  p: 2.5,
                  position: "relative",
                  borderRadius: "16px",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
                  },
                }}
              >
                <CardContent
                  sx={{
                    p: 0,
                    width: "100%",
                    "&:last-child": { pb: 0 },
                  }}
                >
                  <Stack
                    direction="row"
                    sx={{ width: "100%", alignItems: "center" }}
                  >
                    <Box sx={{ minWidth: 0, pr: 7 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          color: "#6A7D6E",
                          mb: 0.75,
                        }}
                      >
                        {item.label}
                      </Typography>

                      <Typography
                        variant="h4"
                        sx={{
                          fontWeight: 800,
                          color: "#1B2A1E",
                        }}
                      >
                        {item.count}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        position: "absolute",
                        right: 20,
                        top: "50%",
                        transform: "translateY(-50%)",
                        flexShrink: 0,
                        width: 40,
                        height: 40,
                        borderRadius: "12px",
                        backgroundColor: item.bg,
                        color: item.color,
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <Icon sx={{ fontSize: 20 }} />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Box>

        {/* Paper Table */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: "18px",
            border: "1px solid #E5ECE4",
            backgroundColor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          {loading && (
            <Alert severity="info" sx={{ m: 2 }}>
              Memuat raport dari nilai yang tersimpan...
            </Alert>
          )}

          {error && (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={muatUlang}
                >
                  Muat ulang
                </Button>
              }
              sx={{ m: 2 }}
            >
              Raport gagal dimuat: {error}
            </Alert>
          )}

          {!isPengajar && cabangError && (
            <Alert severity="error" sx={{ m: 2 }}>
              Filter cabang tidak tersedia: {cabangError}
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

          {/* Controls Bar */}
          <Box
            sx={{
              p: { xs: 2, sm: 2.75 },
              borderBottom: "1px solid #EEF3ED",
            }}
          >
            <Stack spacing={2}>
              {!isPengajar && (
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
                    Filter Cabang
                  </Typography>

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                      xs: "repeat(1, minmax(0, 1fr))",
                      sm: "repeat(3, minmax(0, 1fr))",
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
                      {
                        id: SEMUA_CABANG,
                        nama: "Semua Cabang",
                      },
                      ...(dataSantri.some(
                        (santri) => !santri.cabangId
                      )
                        ? [
                            {
                              id: CABANG_BELUM_DITENTUKAN,
                              nama: "Belum ditentukan",
                            },
                          ]
                        : []),
                      ...dataCabang.map((cabang) => ({
                        id: String(cabang.id),
                        nama: cabang.nama,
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
                          disabled={
                            cabangLoading || Boolean(cabangError)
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
                          {cabang.nama}
                        </Button>
                      );
                    })}
                  </Box>
                </Box>
              )}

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
                  value={tahunAjaran}
                  onChange={(event) =>
                    setPeriodeFilter({
                      tahunAjaran: event.target.value,
                      semester,
                    })
                  }
                  sx={{ width: "100%", minWidth: 0 }}
                >
                  {tahunAjaranTersedia.map((tahun) => (
                    <MenuItem key={tahun} value={tahun}>
                      {tahun}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  size="small"
                  label="Semester"
                  value={semester}
                  onChange={(event) =>
                    setPeriodeFilter({
                      tahunAjaran,
                      semester: event.target.value,
                    })
                  }
                  sx={{ width: "100%", minWidth: 0 }}
                >
                  <MenuItem value="Ganjil">Ganjil</MenuItem>
                  <MenuItem value="Genap">Genap</MenuItem>
                </TextField>

                <TextField
                  size="small"
                  placeholder="Cari nama atau NIS santri..."
                  value={pencarian}
                  onChange={(e) => setPencarian(e.target.value)}
                  sx={{ width: "100%", minWidth: 0 }}
                  slotProps={{
                    input: {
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
                    },
                  }}
                />

                <TextField
                  select
                  size="small"
                  label="Kelas"
                  value={filterKelas}
                  onChange={(event) =>
                    setFilterKelas(event.target.value)
                  }
                  disabled={kelasLoading || Boolean(kelasError)}
                  helperText={
                    kelasLoading ? "Memuat daftar kelas..." : ""
                  }
                  sx={{ width: "100%", minWidth: 0 }}
                >
                  <MenuItem value="Semua">Semua Kelas</MenuItem>

                  {opsiKelasUntukDitampilkan.map((opsi) => (
                    <MenuItem
                      key={opsi.value}
                      value={opsi.value}
                    >
                      {opsi.label}
                    </MenuItem>
                  ))}

                  {!opsiKelasUntukDitampilkan.length &&
                    !kelasLoading && (
                      <MenuItem disabled>
                        {isPengajar
                          ? "Belum ada kelas yang diampu"
                          : "Belum ada kelas di cabang ini"}
                      </MenuItem>
                    )}
                </TextField>
              </Box>
            </Stack>
          </Box>

          <TableContainer>
            <Table sx={{ minWidth: 700 }}>
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ width: 60 }}>
                    NO
                  </TableCell>
                  <TableCell>NIS</TableCell>
                  <TableCell>NAMA SANTRI</TableCell>
                  <TableCell>KELAS</TableCell>
                  <TableCell>RATA-RATA NILAI</TableCell>
                  <TableCell>AKSI</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {paginasi.pagedItems.map((item, idx) => {
                  const avg = hitungRataRata(item.nilai);

                  const initials = item.nama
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
                          label={
                            item.kelas
                              ? `Kelas ${item.kelas}`
                              : "Kelas belum ditentukan"
                          }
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
                            fontSize: "0.74rem",
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 800,
                            color: "#2E6F40",
                          }}
                        >
                          {avg}
                        </Typography>
                      </TableCell>

                      <TableCell align="center">
                        <Stack
                          direction="row"
                          spacing={0.5}
                          sx={{ justifyContent: "center" }}
                        >
                          <Tooltip title="Lihat & Cetak Raport">
                            <IconButton
                              size="small"
                              onClick={() => bukaRaport(item)}
                              sx={{
                                color: "#2E6F40",
                                backgroundColor: "#EBF5ED",
                              }}
                            >
                              <VisibilityOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip
                            title={
                              periodeBisaDiedit(item)
                                ? "Edit catatan perkembangan"
                                : "Periode arsip hanya dapat dilihat"
                            }
                          >
                            <IconButton
                              size="small"
                              onClick={() => bukaEdit(item)}
                              disabled={!periodeBisaDiedit(item)}
                              aria-label="Edit catatan perkembangan"
                              sx={{
                                color: "#D97706",
                                backgroundColor: "#FEF3C7",
                              }}
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Cetak Langsung">
                            <IconButton
                              size="small"
                              onClick={() => cetakRaport(item)}
                              sx={{
                                color: "#2563EB",
                                backgroundColor: "#EFF6FF",
                              }}
                            >
                              <PrintOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {!daftarSantri.length && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      align="center"
                      sx={{ py: 5, color: "text.secondary" }}
                    >
                      {loading
                        ? "Sedang memuat nilai raport..."
                        : error
                          ? "Raport belum dapat ditampilkan sampai data berhasil dimuat."
                          : daftarRaportCabang.length
                            ? "Tidak ada raport yang sesuai dengan filter kelas atau pencarian."
                            : `Belum ada nilai Input Nilai untuk tahun ajaran ${tahunAjaran} semester ${semester}.`}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <PaginasiTabel
            count={daftarSantri.length}
            page={paginasi.page}
            rowsPerPage={paginasi.rowsPerPage}
            onPageChange={paginasi.setPage}
            onRowsPerPageChange={(rows) => {
              paginasi.setRowsPerPage(rows);
              paginasi.setPage(0);
            }}
          />

          <Box
            sx={{
              p: 2,
              px: 3,
              backgroundColor: "#FCFDFC",
              borderTop: "1px solid #EEF3ED",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Menampilkan {daftarSantri.length} dari{" "}
              {daftarRaportCabang.length} santri
            </Typography>
          </Box>
        </Paper>
      </Stack>
            {/* Modal View Raport */}
      <Dialog
        open={modeDialog === "lihat"}
        onClose={() => setModeDialog("")}
        fullWidth
        maxWidth="md"
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: "20px",
          },
        }}
      >
        <DialogTitle
          sx={{
            p: 3,
            pb: 1,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography
            component="span"
            variant="h6"
            sx={{ fontWeight: 800, color: "#1B2A1E" }}
          >
            Pratinjau Raport Hasil Belajar Santri
          </Typography>

          <IconButton
            size="small"
            onClick={() => setModeDialog("")}
          >
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent
          dividers
          sx={{ p: { xs: 2.5, sm: 4 } }}
        >
          {santriTerpilih && (
            <Box id="area-cetak-raport">
              {/* Certificate / Report Card Header */}
              <Box
                sx={{
                  textAlign: "center",
                  pb: 3,
                  mb: 3,
                  borderBottom: "2px solid #2E6F40",
                }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    color: "#2E6F40",
                    letterSpacing: "0.02em",
                  }}
                >
                  RUMAH SAHABAT QUR'AN – RSQ KIDS BATAM
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: "#5F7463",
                    display: "block",
                    mt: 0.25,
                  }}
                >
                  Jl. R. Soeprapto No. 12, Batu Aji, Kota Batam ·
                  Telp: (0778) 456-789
                </Typography>

                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 800,
                    color: "#1B2A1E",
                    mt: 1.5,
                    display: "inline-block",
                    px: 2,
                    py: 0.5,
                    borderRadius: "8px",
                    backgroundColor: "#EBF5ED",
                  }}
                >
                  RAPORT HASIL BELAJAR TAHFIDZ & AGAMA ISLAM
                </Typography>
              </Box>

              {/* Santri Bio Grid */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "1fr 1fr",
                  },
                  gap: 1.5,
                  mb: 3,
                  p: 2,
                  borderRadius: "12px",
                  backgroundColor: "#F9FAF8",
                  border: "1px solid #E5ECE4",
                }}
              >
                <Typography variant="body2">
                  <strong>Nama Santri:</strong>{" "}
                  {santriTerpilih.nama}
                </Typography>

                <Typography variant="body2">
                  <strong>Tahun Ajaran:</strong>{" "}
                  {santriTerpilih.tahunAjaran} (
                  {santriTerpilih.semester})
                </Typography>

                <Typography variant="body2">
                  <strong>NIS:</strong> {santriTerpilih.nis}
                </Typography>

                <Typography variant="body2">
                  <strong>Kelas / Halaqah:</strong>{" "}
                  {santriTerpilih.kelas || "Belum ditentukan"}
                </Typography>

                <Typography variant="body2">
                  <strong>Ustadzah Pembimbing:</strong>{" "}
                  {santriTerpilih.pengajar}
                </Typography>
              </Box>

              {/* Grades Table */}
              <TableContainer
                sx={{
                  border: "1px solid #E5ECE4",
                  borderRadius: "10px",
                  mb: 3,
                }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#2E6F40" }}>
                      <TableCell
                        sx={{
                          color: "#000000",
                          fontWeight: 700,
                          width: 50,
                        }}
                      >
                        No
                      </TableCell>

                      <TableCell
                        sx={{
                          color: "#000000",
                          fontWeight: 700,
                        }}
                      >
                        Aspek Penilaian
                      </TableCell>

                      <TableCell
                        align="center"
                        sx={{
                          color: "#000000",
                          fontWeight: 700,
                        }}
                      >
                        Nilai
                      </TableCell>

                      <TableCell
                        align="center"
                        sx={{
                          color: "#000000",
                          fontWeight: 700,
                        }}
                      >
                        Predikat
                      </TableCell>

                      <TableCell
                        sx={{
                          color: "#000000",
                          fontWeight: 700,
                        }}
                      >
                        Catatan Perkembangan
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {santriTerpilih.nilai.map((n, idx) => (
                      <TableRow key={n.pelajaran} hover>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {idx + 1}
                        </TableCell>

                        <TableCell
                          sx={{
                            fontWeight: 600,
                            color: "#1A251D",
                          }}
                        >
                          {n.pelajaran}
                        </TableCell>

                        <TableCell
                          align="center"
                          sx={{ fontWeight: 800 }}
                        >
                          {n.nilai === null
                            ? "Belum diisi"
                            : n.nilai}
                        </TableCell>

                        <TableCell align="center">
                          <Chip
                            label={n.predikat || "—"}
                            size="small"
                            sx={{
                              fontWeight: 800,
                              height: 22,
                              backgroundColor:
                                n.predikat === "A"
                                  ? "#DCFCE7"
                                  : "#CFFAFE",
                              color:
                                n.predikat === "A"
                                  ? "#166534"
                                  : "#0E7490",
                            }}
                          />
                        </TableCell>

                        <TableCell sx={{ color: "#4B5E4F" }}>
                          {n.catatan ||
                            (n.nilai === null
                              ? "Catatan otomatis tersedia setelah nilai dimasukkan."
                              : "Belum ada catatan perkembangan.")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
          <PaginasiTabel
            count={daftarSantri.length}
            page={paginasi.page}
            rowsPerPage={paginasi.rowsPerPage}
            onPageChange={paginasi.setPage}
            onRowsPerPageChange={(rows) => {
              paginasi.setRowsPerPage(rows);
              paginasi.setPage(0);
            }}
          />

              {/* Average Box */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  p: 2,
                  borderRadius: "10px",
                  backgroundColor: "#EBF5ED",
                  mb: 4,
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    color: "#2E6F40",
                  }}
                >
                  Rata-rata Nilai Keseluruhan:
                </Typography>

                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    color: "#2E6F40",
                  }}
                >
                  {hitungRataRata(santriTerpilih.nilai)}
                  {" · Predikat "}
                  {predikatRataRata(
                    Number(
                      hitungRataRata(santriTerpilih.nilai)
                    )
                  )}
                </Typography>
              </Box>

              {/* Signatures */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  textAlign: "center",
                  pt: 2,
                  px: 2,
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    sx={{ color: "#6A7D6E" }}
                  >
                    Mengetahui,
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, mt: 0.5 }}
                  >
                    Orang Tua / Wali Santri
                  </Typography>

                  <Box sx={{ height: 60 }} />

                  <Typography variant="body2">
                    ( ........................................ )
                  </Typography>
                </Box>

                <Box>
                  <Typography
                    variant="caption"
                    sx={{ color: "#6A7D6E" }}
                  >
                    Batam, {tanggalCetak}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, mt: 0.5 }}
                  >
                    Ustadzah Pembimbing
                  </Typography>

                  <Box sx={{ height: 60 }} />

                  <Typography variant="body2">
                    ( {santriTerpilih.pengajar} )
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions
          sx={{ p: 2.5, px: 3, gap: 1 }}
        >
          <Button
            onClick={() => setModeDialog("")}
            sx={{ color: "#6A7D6E" }}
          >
            Tutup
          </Button>

          <Button
            variant="outlined"
            startIcon={<EditOutlined />}
            onClick={() => bukaEdit(santriTerpilih)}
            disabled={
              !santriTerpilih ||
              !periodeBisaDiedit(santriTerpilih)
            }
            sx={{
              borderColor: "#2E6F40",
              color: "#2E6F40",
            }}
          >
            Edit Catatan
          </Button>

          <Button
            variant="contained"
            startIcon={<PrintOutlined />}
            onClick={() => window.print()}
            sx={{
              backgroundColor: "#2E6F40",
              "&:hover": {
                backgroundColor: "#235933",
              },
            }}
          >
            Cetak Raport Ini
          </Button>
        </DialogActions>
      </Dialog>
            {/* Modal Edit Catatan */}
      <Dialog
        open={modeDialog === "edit"}
        onClose={() => setModeDialog("")}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          sx={{
            fontWeight: 800,
            color: "#1B2A1E",
            pt: 3,
            px: 3,
          }}
        >
          Catatan Perkembangan Santri
        </DialogTitle>

        <DialogContent dividers sx={{ px: 3, py: 2.5 }}>
          {santriTerpilih && (
            <Stack spacing={2.5}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: "10px",
                  backgroundColor: "#F4FAF5",
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 800,
                    color: "#2E6F40",
                  }}
                >
                  {santriTerpilih.nama} ({santriTerpilih.nis})
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {santriTerpilih.tahunAjaran} · Semester{" "}
                  {santriTerpilih.semester}
                </Typography>
              </Box>

              {simpanError && (
                <Alert severity="error">{simpanError}</Alert>
              )}

              {catatanEdit.map((catatan) => {
                const nilai = santriTerpilih.nilai.find(
                  (item) => item.aspek === catatan.aspek
                );

                return (
                  <Stack
                    key={catatan.aspek}
                    spacing={1.25}
                    sx={{
                      p: 1.5,
                      border: "1px solid #E5ECE4",
                      borderRadius: "10px",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 700,
                        color: "#1B2A1E",
                      }}
                    >
                      {nilai?.pelajaran}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Nilai Input Nilai:{" "}
                      {nilai?.nilai ?? "Belum diisi"}
                      {nilai?.predikat
                        ? ` · Predikat ${nilai.predikat}`
                        : ""}
                    </Typography>

                    <Stack
                      direction="row"
                      sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700 }}
                      >
                        Template catatan (pilih bila sesuai)
                      </Typography>

                      <Button
                        size="small"
                        onClick={() =>
                          isiCatatanOtomatis(catatan.aspek)
                        }
                        disabled={!catatan.catatanSaran}
                        sx={{
                          color: "#2E6F40",
                          textTransform: "none",
                          flexShrink: 0,
                        }}
                      >
                        Isi otomatis
                      </Button>
                    </Stack>

                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 1,
                      }}
                    >
                      {(TEMPLATE_CATATAN[catatan.aspek] || []).map(
                        (template) => (
                          <Chip
                            key={template}
                            label={template}
                            onClick={() =>
                              ubahCatatan(
                                catatan.aspek,
                                template
                              )
                            }
                            clickable
                            sx={{
                              height: "auto",
                              maxWidth: "100%",
                              borderRadius: "8px",
                              "& .MuiChip-label": {
                                display: "block",
                                whiteSpace: "normal",
                                py: 0.75,
                              },
                            }}
                          />
                        )
                      )}
                    </Box>

                    <TextField
                      fullWidth
                      multiline
                      minRows={2}
                      maxRows={5}
                      label="Catatan Perkembangan"
                      value={catatan.catatan}
                      slotProps={{
                        htmlInput: { maxLength: 1000 },
                      }}
                      onChange={(event) =>
                        ubahCatatan(
                          catatan.aspek,
                          event.target.value
                        )
                      }
                    />

                    {catatan.otomatis && catatan.predikat && (
                      <Typography
                        variant="caption"
                        color="success.main"
                      >
                        Terisi otomatis berdasarkan grade{" "}
                        {catatan.predikat}.
                      </Typography>
                    )}
                  </Stack>
                );
              })}
            </Stack>
          )}
        </DialogContent>

        <DialogActions
          sx={{ p: 2.5, px: 3, gap: 1 }}
        >
          <Button
            onClick={() => setModeDialog("lihat")}
            sx={{ color: "#6A7D6E" }}
          >
            Batal
          </Button>

          <Button
            variant="contained"
            startIcon={<SaveOutlined />}
            onClick={simpanPerkembangan}
            disabled={
              simpanLoading ||
              !santriTerpilih ||
              !periodeBisaDiedit(santriTerpilih)
            }
            sx={{
              backgroundColor: "#2E6F40",
              "&:hover": {
                backgroundColor: "#235933",
              },
            }}
          >
            {simpanLoading
              ? "Menyimpan..."
              : "Simpan Catatan"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifikasi */}
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() =>
          setToast({ ...toast, open: false })
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={toast.severity}
          sx={{ borderRadius: "10px" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>

      {/* Print Style */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }

            #area-cetak-raport,
            #area-cetak-raport * {
              visibility: visible;
            }

            #area-cetak-raport {
              display: block !important;
              position: absolute !important;
              left: 0;
              top: 0;
              width: 100%;
              padding: 24px;
            }

            @page {
              size: A4 portrait;
              margin: 10mm;
            }
          }
        `}
      </style>
    </Layout>
  );
}
