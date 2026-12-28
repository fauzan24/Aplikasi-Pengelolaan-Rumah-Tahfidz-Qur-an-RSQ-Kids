
import { useEffect, useMemo, useState } from "react";
import {
  AccessTime,
  ArrowForward,
  NightsStay,
  Search,
  WbSunny,
} from "@mui/icons-material";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Grid,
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
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import LayoutPengajar from "../../components/pengajar/LayoutPengajar";
import PaginasiTabel, { usePaginasi } from "../../components/PaginasiTabel";
import { useNilai } from "../../context/NilaiContext";
import { getKelas } from "../../api/kelas";
import { getSantri } from "../../api/santri";

const aspekPenilaian = ["bacaan", "doa", "tahfidz", "hadits", "adab"];

export default function KelasDiampu({
  pengguna,
  onNavigate,
  onLogout,
}) {
  const navigate = useNavigate();
  const { santri: dataNilai } = useNilai();

  const [daftarKelas, setDaftarKelas] = useState([]);
  const [daftarSantri, setDaftarSantri] = useState([]);

  const [kelasAktif, setKelasAktif] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mengambil data kelas dan santri dari backend
  useEffect(() => {
    const controller = new AbortController();

    async function ambilData() {
      try {
        setLoading(true);
        setError("");

        const [dataKelas, dataSantri] = await Promise.all([
          getKelas(controller.signal),
          getSantri(controller.signal),
        ]);

        setDaftarKelas(Array.isArray(dataKelas) ? dataKelas : []);
        setDaftarSantri(Array.isArray(dataSantri) ? dataSantri : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Gagal mengambil data kelas dan santri.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    ambilData();

    return () => controller.abort();
  }, []);

  // Hanya menampilkan kelas milik pengajar yang login
  const kelasPengajar = useMemo(() => {
    if (!pengguna?.pengajarId) return [];

    return daftarKelas.filter(
      (kelas) =>
        String(kelas.pengajarId) === String(pengguna.pengajarId)
    );
  }, [daftarKelas, pengguna?.pengajarId]);

console.log("DATA PENGGUNA:", JSON.stringify(pengguna, null, 2));
console.log("ID PENGAJAR LOGIN:", pengguna?.pengajarId);

console.table(
  daftarKelas.map((kelas) => ({
    idKelas: kelas.id,
    namaKelas: kelas.nama,
    pengajarId: kelas.pengajarId,
    waktu: kelas.waktu,
  }))
);

console.table(
  daftarSantri.map((santri) => ({
    nis: santri.id,
    nama: santri.nama,
    kelasId: santri.kelasId,
    kelasNama: santri.kelasNama,
  }))
);

  // Memilih kelas aktif
  const kelasTerpilih = useMemo(() => {
    return (
      kelasPengajar.find(
        (kelas) => String(kelas.id) === String(kelasAktif)
      ) ||
      kelasPengajar[0] ||
      null
    );
  }, [kelasPengajar, kelasAktif]);

  // Menyesuaikan kelas aktif ketika data berubah
  useEffect(() => {
    if (kelasTerpilih) {
      setKelasAktif(String(kelasTerpilih.id));
    } else {
      setKelasAktif("");
    }
  }, [kelasTerpilih]);

  // Mencocokkan nilai berdasarkan NIS santri
  const nilaiBerdasarkanNis = useMemo(() => {
    const hasil = new Map();

    (dataNilai || []).forEach((item) => {
      const nis = item.nis || item.id;

      if (nis) {
        hasil.set(String(nis), item);
      }
    });

    return hasil;
  }, [dataNilai]);

  // Mengambil santri berdasarkan kelas terpilih
  const santriKelas = useMemo(() => {
    if (!kelasTerpilih) return [];

    return daftarSantri
      .filter(
        (item) =>
          String(item.kelasId) === String(kelasTerpilih.id)
      )
      .map((item) => {
        const nis = item.nis || item.id;
        const nilaiLama = nilaiBerdasarkanNis.get(String(nis));

        return {
          ...item,
          bacaan: nilaiLama?.bacaan ?? "-",
          doa: nilaiLama?.doa ?? "-",
          tahfidz: nilaiLama?.tahfidz ?? "-",
          hadits: nilaiLama?.hadits ?? "-",
          adab: nilaiLama?.adab ?? "-",
        };
      });
  }, [daftarSantri, kelasTerpilih, nilaiBerdasarkanNis]);

  // Memeriksa kelengkapan nilai
  const cekStatus = (item) => {
    const lengkap = aspekPenilaian.every((aspek) => {
      const nilai = item[aspek];

      return (
        nilai !== "" &&
        nilai !== null &&
        nilai !== undefined &&
        nilai !== "-" &&
        Number.isFinite(Number(nilai))
      );
    });

    return lengkap ? "Lengkap" : "Belum Lengkap";
  };

  // Menghitung rata-rata nilai
  const hitungRataRata = (item) => {
    const nilaiValid = aspekPenilaian
      .map((aspek) => item[aspek])
      .filter(
        (nilai) =>
          nilai !== "" &&
          nilai !== null &&
          nilai !== undefined &&
          nilai !== "-" &&
          Number.isFinite(Number(nilai))
      )
      .map(Number);

    if (nilaiValid.length === 0) return "-";

    const total = nilaiValid.reduce((sum, nilai) => sum + nilai, 0);

    return (total / nilaiValid.length).toFixed(1);
  };

  // Pencarian dan filter status nilai
  const santriDitampilkan = useMemo(() => {
    return santriKelas.filter((item) => {
      const nis = item.nis || item.id || "";

      const cocokSearch = `${nis} ${item.nama || ""}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const cocokStatus =
        filterStatus === "Semua Status" ||
        cekStatus(item) === filterStatus;

      return cocokSearch && cocokStatus;
    });
  }, [santriKelas, search, filterStatus]);

  const paginasi = usePaginasi(santriDitampilkan);

  // Ikon berdasarkan waktu kelas
  const pilihIkon = (waktu) => {
    return waktu?.toLowerCase() === "malam" ? NightsStay : WbSunny;
  };

  // Warna berdasarkan waktu kelas
  const pilihWarna = (waktu) => {
    const waktuKelas = waktu?.toLowerCase();

    if (waktuKelas === "sore") {
      return {
        color: "#2563EB",
        bg: "#EFF6FF",
      };
    }

    if (waktuKelas === "malam") {
      return {
        color: "#7C3AED",
        bg: "#F3E8FF",
      };
    }

    return {
      color: "#D97706",
      bg: "#FEF3C7",
    };
  };

  return (
    <LayoutPengajar onNavigate={onNavigate} onLogout={onLogout}>
      <Stack
        spacing={3}
        sx={{
          width: "100%",
          maxWidth: 1280,
          mx: "auto",
          pb: 4,
        }}
      >
        {/* Header */}
        <Box>
          <Typography
            variant="h5"
            sx={{ fontWeight: 800, color: "#1B2A1E" }}
          >
            Kelas yang Diampu
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            Pilih kelas untuk mengelola daftar santri, memeriksa jadwal,
            dan memantau status penilaian.
          </Typography>
        </Box>

        {/* Pesan error */}
        {error && <Alert severity="error">{error}</Alert>}

        {/* Daftar Card Kelas */}
        {loading ? (
          <Paper
            sx={{
              p: 4,
              textAlign: "center",
              borderRadius: "18px",
            }}
          >
            <Typography color="text.secondary">
              Memuat data kelas dan santri...
            </Typography>
          </Paper>
        ) : kelasPengajar.length > 0 ? (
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
            {kelasPengajar.map((kelas) => {
              const isSelected =
                String(kelasTerpilih?.id) === String(kelas.id);

              const jumlah = daftarSantri.filter(
                (item) =>
                  String(item.kelasId) === String(kelas.id)
              ).length;

              const Icon = pilihIkon(kelas.waktu);
              const warna = pilihWarna(kelas.waktu);

              return (
                <Card
                  key={kelas.id}
                  onClick={() => {
                    setKelasAktif(String(kelas.id));
                    setSearch("");
                    setFilterStatus("Semua Status");
                  }}
                  sx={{
                    p: 2.5,
                    cursor: "pointer",
                    borderRadius: "18px",
                    border: isSelected
                      ? "2px solid #2E6F40"
                      : "1px solid #E5ECE4",
                    backgroundColor: isSelected
                      ? "#F4FAF5"
                      : "#FFFFFF",
                    boxShadow: isSelected
                      ? "0 10px 25px -4px rgba(46, 111, 64, 0.12)"
                      : "0 2px 10px rgba(0,0,0,0.02)",
                    transition: "all 0.25s ease",
                    "&:hover": {
                      borderColor: isSelected
                        ? "#2E6F40"
                        : "#A3C2A9",
                      transform: "translateY(-3px)",
                    },
                  }}
                >
                  <Stack spacing={2}>
                    <Stack
                      direction="row"
                      spacing={2}
                      alignItems="center"
                    >
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: "14px",
                          backgroundColor: warna.bg,
                          color: warna.color,
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon sx={{ fontSize: 26 }} />
                      </Box>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 800,
                            color: "#1B2A1E",
                          }}
                        >
                          {kelas.nama}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          {kelas.cabangNama || "Cabang belum diatur"}
                        </Typography>
                      </Box>
                    </Stack>

                      <Grid
                        container
                        sx={{
                          justifyContent: "space-between",
                        }}
                      ></Grid>
                      <Chip
                        label={kelas.waktu || "Waktu belum diatur"}
                        size="small"
                        sx={{
                          backgroundColor: warna.bg,
                          color: warna.color,
                          fontWeight: 700,
                        }}
                      />

                      {isSelected && (
                        <Chip
                          label="Aktif Dipilih"
                          size="small"
                          color="success"
                        />
                      )}

                    <Stack spacing={1}>
                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                      >
                        <AccessTime
                          sx={{ fontSize: 17, color: "#6A7D6E" }}
                        />

                        <Typography variant="body2" color="text.secondary">
                          {kelas.jadwal || "Jadwal belum diatur"}
                        </Typography>
                      </Stack>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Ruangan: {kelas.ruangan || "-"}
                      </Typography>
                    </Stack>

                    <Box
                      sx={{
                        pt: 1.5,
                        borderTop: "1px solid #E5ECE4",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontWeight={600}
                      >
                        Santri Terdaftar
                      </Typography>

                      <Typography
                        variant="subtitle1"
                        fontWeight={800}
                        color="#2E6F40"
                      >
                        {jumlah} Santri
                      </Typography>
                    </Box>
                  </Stack>
                </Card>
              );
            })}
          </Box>
        ) : (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              textAlign: "center",
              borderRadius: "18px",
              border: "1px solid #E5ECE4",
            }}
          >
            <Typography fontWeight={700} color="#1B2A1E">
              Tidak ada kelas yang ditemukan.
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              Belum ada kelas yang ditugaskan kepada akun pengajar ini.
            </Typography>
          </Paper>
        )}

        {/* Tabel Santri */}
        {kelasTerpilih && (
          <Paper
            elevation={0}
            sx={{
              borderRadius: "18px",
              border: "1px solid #E5ECE4",
              backgroundColor: "#FFFFFF",
              overflow: "hidden",
            }}
          >
            {/* Header dan Kontrol */}
            <Box
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderBottom: "1px solid #EEF3ED",
              }}
            >
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                alignItems={{ md: "center" }}
                justifyContent="space-between"
              >
                <Box>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    flexWrap="wrap"
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 800,
                        color: "#1B2A1E",
                      }}
                    >
                      Daftar Santri {kelasTerpilih.nama}
                    </Typography>

                    <Chip
                      label={`${santriKelas.length} Santri`}
                      size="small"
                      sx={{
                        backgroundColor: "#EBF5ED",
                        color: "#2E6F40",
                        fontWeight: 700,
                      }}
                    />
                  </Stack>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    {kelasTerpilih.cabangNama || "Cabang"} ·{" "}
                    {kelasTerpilih.waktu || "Waktu kelas"}
                  </Typography>
                </Box>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.5}
                >
                  <TextField
                    size="small"
                    placeholder="Cari nama atau NIS santri..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{ width: { xs: "100%", sm: 240 } }}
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
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    sx={{ minWidth: 150 }}
                  >
                    <MenuItem value="Semua Status">
                      Semua Status
                    </MenuItem>
                    <MenuItem value="Lengkap">
                      Nilai Lengkap
                    </MenuItem>
                    <MenuItem value="Belum Lengkap">
                      Belum Lengkap
                    </MenuItem>
                  </TextField>
                </Stack>
              </Stack>
            </Box>

            {/* Isi Tabel */}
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
                    <TableCell>RATA-RATA</TableCell>
                    <TableCell>STATUS NILAI</TableCell>
                    <TableCell align="center">AKSI</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {santriDitampilkan.length > 0 ? (
                    paginasi.pagedItems.map((item, idx) => {
                      const status = cekStatus(item);
                      const isOk = status === "Lengkap";
                      const avg = hitungRataRata(item);
                      const nis = item.nis || item.id;

                      const initials = (item.nama || "")
                        .split(" ")
                        .filter(Boolean)
                        .map((kata) => kata[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase();

                      const warnaKelas = pilihWarna(kelasTerpilih.waktu);

                      return (
                        <TableRow key={nis} hover>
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
                            {nis}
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
                                {item.nama}
                              </Typography>
                            </Stack>
                          </TableCell>

                          <TableCell>
                            <Chip
                              label={kelasTerpilih.waktu || kelasTerpilih.nama}
                              size="small"
                              sx={{
                                backgroundColor: warnaKelas.bg,
                                color: warnaKelas.color,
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
                                  avg !== "-" && Number(avg) >= 88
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
                              label={status}
                              sx={{
                                backgroundColor: isOk
                                  ? "#DCFCE7"
                                  : "#FEE2E2",
                                color: isOk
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
                                borderColor: isOk ? "#CBD5E1" : "#2E6F40",
                                color: isOk ? "#475569" : "#2E6F40",
                                backgroundColor: isOk ? "#F8FAFC" : "#F4FAF5",
                              }}
                            >
                              {isOk ? "Lihat Nilai" : "Input Nilai"}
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
                        {santriKelas.length === 0
                          ? "Belum ada santri yang terdaftar di kelas ini."
                          : "Tidak ada santri yang cocok dengan pencarian atau filter."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <PaginasiTabel
              count={santriDitampilkan.length}
              page={paginasi.page}
              rowsPerPage={paginasi.rowsPerPage}
              onPageChange={paginasi.setPage}
              onRowsPerPageChange={(rows) => {
                paginasi.setRowsPerPage(rows);
                paginasi.setPage(0);
              }}
            />

            {/* Footer Tabel */}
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
              <Typography variant="caption" color="text.secondary">
                Menampilkan {santriDitampilkan.length} dari{" "}
                {santriKelas.length} santri di kelas ini
              </Typography>

              <Button
                endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                onClick={() => navigate("/pengajar/input-nilai")}
                sx={{
                  color: "#2E6F40",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                }}
              >
                Input Semua Nilai Kelas
              </Button>
            </Box>
          </Paper>
        )}
      </Stack>
    </LayoutPengajar>
  );
}
