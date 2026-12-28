import { useEffect, useState } from "react";
import { ArrowBack, Clear, PersonOutlined, SchoolOutlined, Search } from "@mui/icons-material";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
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
import { useNavigate, useParams } from "react-router-dom";
import { getKelas } from "../../api/kelas";
import { getPengajar } from "../../api/pengajar";
import { getSantri } from "../../api/santri";
import LayoutAdmin from "../../components/admin/LayoutAdmin";
import PaginasiTabel, { usePaginasi } from "../../components/PaginasiTabel";

export default function DetailKelas({ onNavigate, onLogout }) {
  const { kelasId } = useParams();
  const navigate = useNavigate();
  const [kelas, setKelas] = useState(null);
  const [pengajar, setPengajar] = useState(null);
  const [santri, setSantri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getKelas(controller.signal),
      getPengajar(controller.signal),
      getSantri(controller.signal),
    ])
      .then(([daftarKelas, daftarPengajar, daftarSantri]) => {
        const kelasDitemukan = daftarKelas.find((k) => String(k.id) === String(kelasId));
        if (!kelasDitemukan) {
          setLoadError("Data kelas tidak ditemukan.");
          return;
        }
        setKelas(kelasDitemukan);
        setPengajar(
          daftarPengajar.find((p) => String(p.id) === String(kelasDitemukan.pengajarId)) || null,
        );
        setSantri(daftarSantri.filter((s) => String(s.kelasId) === String(kelasId)));
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setLoadError(error.message || "Detail kelas gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [kelasId]);

  const santriTampil = santri.filter((s) => {
    const cari = keyword.trim().toLowerCase();
    return (
      !cari ||
      [s.id, s.nama, s.sekolah || "", s.kontak || ""].some((v) =>
        v.toLowerCase().includes(cari),
      )
    );
  });

  const paginasi = usePaginasi(santriTampil);

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout}>
      <Stack spacing={2.5} sx={{ width: "100%", maxWidth: 1180, mx: "auto", pb: 4 }}>
        <Box>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate("/admin/daftar-kelas")}
            sx={{ mb: 1.5, minHeight: 44 }}
          >
            Kembali ke Daftar Kelas
          </Button>
          {kelas && (
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: "text.primary" }}>
                {kelas.nama}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {kelas.waktu} · {kelas.jadwal} · {kelas.ruangan} · Cabang {kelas.cabangNama || "-"}
              </Typography>
            </Box>
          )}
        </Box>

        {loading ? (
          <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="center" sx={{ py: 6 }}>
            <CircularProgress size={24} />
            <Typography>Memuat detail kelas...</Typography>
          </Stack>
        ) : loadError ? (
          <Alert severity="error">{loadError}</Alert>
        ) : (
          <>
            <Paper
              variant="outlined"
              sx={{
                p: 2.5,
                borderRadius: "14px",
                backgroundColor: "#F4F7F3",
                borderColor: "#DCE6DC",
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar sx={{ width: 48, height: 48, bgcolor: "primary.main" }}>
                    <SchoolOutlined />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary" }}>
                      PENGAJAR PENGAMPU
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                      {pengajar?.nama || kelas?.pengajar || "Belum ditentukan"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {pengajar
                        ? `${pengajar.bidang || "Tahfidz Al-Qur'an"} · HP: ${pengajar.noHp || "-"}`
                        : "Belum ada pengajar yang ditugaskan pada kelas ini."}
                    </Typography>
                  </Box>
                </Stack>
                <Chip
                  icon={<PersonOutlined />}
                  label={`${santri.length} Santri Terdaftar`}
                  color="primary"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              </Stack>
            </Paper>

            <Paper variant="outlined" sx={{ overflow: "hidden" }}>
              <Box
                sx={{
                  p: 2,
                  borderBottom: 1,
                  borderColor: "divider",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1.5,
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                  Daftar Santri
                </Typography>
                <TextField
                  size="small"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Cari nama, NIS, atau sekolah..."
                  sx={{ width: { xs: "100%", sm: 280 } }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ color: "text.secondary", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                    endAdornment: keyword && (
                      <InputAdornment position="end">
                        <IconButton size="small" aria-label="Hapus pencarian" onClick={() => setKeyword("")}>
                          <Clear fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ "& .MuiTableCell-head": { fontWeight: 700, color: "text.secondary" } }}>
                      <TableCell align="center" sx={{ width: 64 }}>No</TableCell>
                      <TableCell>NIS</TableCell>
                      <TableCell>Nama Santri</TableCell>
                      <TableCell>Asal Sekolah</TableCell>
                      <TableCell>Kontak</TableCell>
                      <TableCell align="center">Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginasi.pagedItems.length > 0 ? (
                      paginasi.pagedItems.map((item, idx) => (
                        <TableRow key={item.id} hover>
                          <TableCell align="center">{paginasi.startIndex + idx + 1}</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>{item.id}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{item.nama}</TableCell>
                          <TableCell>{item.sekolah || "-"}</TableCell>
                          <TableCell>{item.kontak || "-"}</TableCell>
                          <TableCell align="center">
                            <Chip
                              label={item.status}
                              size="small"
                              color={item.status === "Aktif" ? "success" : "default"}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">
                            Belum ada santri yang terdaftar di kelas ini.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <PaginasiTabel
                count={santriTampil.length}
                page={paginasi.page}
                rowsPerPage={paginasi.rowsPerPage}
                onPageChange={paginasi.setPage}
                onRowsPerPageChange={(rows) => {
                  paginasi.setRowsPerPage(rows);
                  paginasi.setPage(0);
                }}
              />
            </Paper>
          </>
        )}
      </Stack>
    </LayoutAdmin>
  );
}
