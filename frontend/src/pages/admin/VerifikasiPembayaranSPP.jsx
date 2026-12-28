import { useCallback, useEffect, useState } from "react";
import {
  Close,
  RefreshOutlined,
  Search,
  VisibilityOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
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

import LayoutAdmin from "../../components/admin/LayoutAdmin";
import PaginasiTabel, { usePaginasi } from "../../components/PaginasiTabel";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const formatRupiah = (angka) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(angka) || 0);

const formatTanggal = (tanggal) => {
  if (!tanggal) return "-";

  const date = new Date(tanggal);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getToken = () =>
  localStorage.getItem("token") ||
  sessionStorage.getItem("token") ||
  "";

const getStatus = (status) => {
  const value = String(status || "").toLowerCase();

  if (["disetujui", "diterima"].includes(value)) {
    return {
      label: "Diterima",
      color: "success",
    };
  }

  if (value === "ditolak") {
    return {
      label: "Ditolak",
      color: "error",
    };
  }

  return {
    label: "Menunggu",
    color: "warning",
  };
};

const getBuktiUrl = (file) => {
  if (!file) return "";

  if (file.startsWith("http://") || file.startsWith("https://")) {
    return file;
  }

  const serverUrl = API_URL.replace(/\/api\/?$/, "");

  return `${serverUrl}/${file.replace(/^\/+/, "")}`;
};

export default function VerifikasiPembayaranSPP({
  pengguna,
  onNavigate,
  onLogout,
}) {
  const [dataPengajuan, setDataPengajuan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pesan, setPesan] = useState("");

  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [pengajuanDipilih, setPengajuanDipilih] = useState(null);
  const [statusVerifikasi, setStatusVerifikasi] = useState("");
  const [catatanAdmin, setCatatanAdmin] = useState("");
  const [prosesVerifikasi, setProsesVerifikasi] = useState(false);

  const [dialogBukti, setDialogBukti] = useState(false);
  const [buktiDipilih, setBuktiDipilih] = useState("");

  const [kataKunci, setKataKunci] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  const ambilPengajuan = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error(
          "Token login tidak ditemukan. Silakan login kembali sebagai Admin."
        );
      }

      const response = await fetch(
        `${API_URL}/admin/pengajuan-pembayaran-spp`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(
          hasil.message || hasil.pesan || "Gagal mengambil data pengajuan."
        );
      }

      const daftar =
        Array.isArray(hasil)
          ? hasil
          : Array.isArray(hasil.data)
          ? hasil.data
          : Array.isArray(hasil.pengajuan)
          ? hasil.pengajuan
          : [];

      setDataPengajuan(daftar);
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat mengambil data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    ambilPengajuan();
  }, [ambilPengajuan]);

  const bukaDialogVerifikasi = (item, status) => {
    setPengajuanDipilih(item);
    setStatusVerifikasi(status);
    setCatatanAdmin("");
    setDialogTerbuka(true);
  };

  const tutupDialogVerifikasi = () => {
    if (prosesVerifikasi) return;

    setDialogTerbuka(false);
    setPengajuanDipilih(null);
    setStatusVerifikasi("");
    setCatatanAdmin("");
  };

  const kirimVerifikasi = async () => {
    if (!pengajuanDipilih) return;

    if (statusVerifikasi === "Ditolak" && !catatanAdmin.trim()) {
      setError("Catatan Admin wajib diisi jika pengajuan ditolak.");
      return;
    }

    setProsesVerifikasi(true);
    setError("");
    setPesan("");

    try {
      const token = getToken();

      const response = await fetch(
        `${API_URL}/admin/pengajuan-pembayaran-spp/${pengajuanDipilih.id}/verifikasi`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            status: statusVerifikasi,
            catatanAdmin: catatanAdmin.trim(),
          }),
        }
      );

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(
          hasil.message || hasil.pesan || "Verifikasi pembayaran gagal."
        );
      }

      setPesan(
        statusVerifikasi === "Diterima"
          ? "Pengajuan pembayaran berhasil diterima."
          : "Pengajuan pembayaran berhasil ditolak."
      );

      setDialogTerbuka(false);
      setPengajuanDipilih(null);
      setStatusVerifikasi("");
      setCatatanAdmin("");

      await ambilPengajuan();
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat verifikasi.");
    } finally {
      setProsesVerifikasi(false);
    }
  };

  const bukaBukti = (file) => {
    const url = getBuktiUrl(file);

    if (!url) {
      setError("Bukti pembayaran tidak tersedia.");
      return;
    }

    setBuktiDipilih(url);
    setDialogBukti(true);
  };

  const dataTampil = dataPengajuan.filter((item) => {
    const nama = String(item.namaSantri || "").toLowerCase();
    const idSantri = String(item.santri_id || "").toLowerCase();
    const keyword = kataKunci.toLowerCase();

    const cocokKataKunci =
      nama.includes(keyword) || idSantri.includes(keyword);

    const status = getStatus(item.status).label;

    const cocokStatus =
      filterStatus === "Semua" || status === filterStatus;

    return cocokKataKunci && cocokStatus;
  });

  const paginasi = usePaginasi(dataTampil);

  const jumlahMenunggu = dataPengajuan.filter(
    (item) => getStatus(item.status).label === "Menunggu"
  ).length;

  const jumlahDiterima = dataPengajuan.filter(
    (item) => getStatus(item.status).label === "Diterima"
  ).length;

  const jumlahDitolak = dataPengajuan.filter(
    (item) => getStatus(item.status).label === "Ditolak"
  ).length;

  return (
    <LayoutAdmin
      pengguna={pengguna}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <Stack
        spacing={{ xs: 2.5, md: 3 }}
        sx={{ width: "100%", maxWidth: 1280, mx: "auto", pb: 4 }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            alignItems: { sm: "center" },
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, color: "text.primary" }}
            >
              Verifikasi Pembayaran SPP
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Periksa bukti pembayaran dan verifikasi pengajuan dari wali santri.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshOutlined />}
            onClick={ambilPengajuan}
            disabled={loading}
            sx={{
              minHeight: 44,
              textTransform: "none",
              fontWeight: 700,
              alignSelf: { xs: "stretch", sm: "auto" },
            }}
          >
            {loading ? "Memuat data..." : "Muat ulang"}
          </Button>
        </Stack>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {pesan && (
          <Alert
            severity="success"
            sx={{ mb: 2 }}
            onClose={() => setPesan("")}
          >
            {pesan}
          </Alert>
        )}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, minmax(0, 1fr))",
            },
            gap: 2,
            mb: 3,
          }}
        >
          {[
            {
              label: "Menunggu Verifikasi",
              jumlah: jumlahMenunggu,
              warna: "#c99e43",
            },
            {
              label: "Diterima",
              jumlah: jumlahDiterima,
              warna: "#5c7652",
            },
            {
              label: "Ditolak",
              jumlah: jumlahDitolak,
              warna: "#c65b55",
            },
          ].map((item) => (
            <Paper
              key={item.label}
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                border: "1px solid",
                borderColor: "divider",
                borderLeft: `5px solid ${item.warna}`,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {item.label}
              </Typography>

              <Typography
                variant="h4"
                sx={{ fontWeight: 800, color: item.warna, mt: 0.75 }}
              >
                {item.jumlah}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5 },
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) 220px" },
              gap: 1.5,
            }}
          >
            <TextField
              fullWidth
              size="small"
              value={kataKunci}
              onChange={(e) => setKataKunci(e.target.value)}
              placeholder="Cari berdasarkan nama atau ID santri..."
              aria-label="Cari berdasarkan nama atau ID santri"
              slotProps={{
                input: {
                  startAdornment: <Search fontSize="small" color="action" />,
                },
              }}
            />

            <TextField
              select
              size="small"
              label="Status pengajuan"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              SelectProps={{ native: true }}
            >
              <option value="Semua">Semua Status</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Diterima">Diterima</option>
              <option value="Ditolak">Ditolak</option>
            </TextField>
          </Box>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            overflow: "hidden",
          }}
        >
          <Box sx={{ p: { xs: 2, sm: 2.5 }, borderBottom: "1px solid", borderColor: "divider" }}>
            <Typography sx={{ fontWeight: 800, color: "text.primary" }}>
              Daftar Pengajuan Pembayaran
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {dataTampil.length} pengajuan ditampilkan
            </Typography>
          </Box>

          {loading ? (
            <Box role="status" aria-live="polite" sx={{ py: 7, textAlign: "center" }}>
              <CircularProgress size={24} />
              <Typography color="text.secondary" sx={{ mt: 2 }}>
                Memuat data pengajuan...
              </Typography>
            </Box>
          ) : dataTampil.length === 0 ? (
            <Box role="status" sx={{ py: 7, textAlign: "center", px: 2 }}>
              <Typography sx={{ fontWeight: 700, color: "text.primary" }}>
                Belum ada pengajuan pembayaran
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Pengajuan dari Wali Santri akan muncul di halaman ini.
              </Typography>
            </Box>
          ) : (
            <>
              <TableContainer sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 980 }}>
                <TableHead>
                  <TableRow>
                    {["Santri", "Periode", "Nominal", "Tanggal", "Bukti", "Status", "Aksi"].map((label) => (
                      <TableCell
                        key={label}
                        sx={{
                          fontWeight: 800,
                          color: "text.secondary",
                          fontSize: "0.75rem",
                          letterSpacing: "0.04em",
                        }}
                      >
                        {label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginasi.pagedItems.map((item) => {
                    const status = getStatus(item.status);

                    return (
                      <TableRow key={item.id} hover>
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Avatar
                              sx={{
                                bgcolor: "#e5ecdf",
                                color: "#30442e",
                                width: 36,
                                height: 36,
                                fontSize: 14,
                              }}
                            >
                              {String(item.namaSantri || "S")
                                .charAt(0)
                                .toUpperCase()}
                            </Avatar>

                            <Box>
                              <Typography
                                sx={{ fontWeight: 600, fontSize: 14 }}
                              >
                                {item.namaSantri || "Nama tidak tersedia"}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {item.santri_id || "-"}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            Semester {item.semester || "-"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.tahun_ajaran || "-"}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ fontWeight: 600 }}>
                          {formatRupiah(item.nominal)}
                        </TableCell>

                        <TableCell>
                          {formatTanggal(item.tanggal_pengajuan)}
                        </TableCell>

                        <TableCell>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<VisibilityOutlined fontSize="small" />}
                            onClick={() => bukaBukti(item.bukti_transfer)}
                            disabled={!item.bukti_transfer}
                            sx={{
                              minHeight: 40,
                              textTransform: "none",
                            }}
                          >
                            Lihat Bukti
                          </Button>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={status.label}
                            color={status.color}
                            size="small"
                          />
                        </TableCell>

                        <TableCell>
                          {status.label === "Menunggu" ? (
                            <Stack
                              direction={{ xs: "column", md: "row" }}
                              spacing={1}
                            >
                              <Button
                                size="small"
                                variant="contained"
                                onClick={() =>
                                  bukaDialogVerifikasi(item, "Diterima")
                                }
                                sx={{
                                  minHeight: 40,
                                  textTransform: "none",
                                }}
                              >
                                Terima
                              </Button>

                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                onClick={() =>
                                  bukaDialogVerifikasi(item, "Ditolak")
                                }
                                sx={{ minHeight: 40, textTransform: "none" }}
                              >
                                Tolak
                              </Button>
                            </Stack>
                          ) : (
                            <Typography variant="caption" color="text.secondary">
                              Sudah diverifikasi
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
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
            </>
          )}
        </Paper>

        {/* Dialog verifikasi */}
        <Dialog
          open={dialogTerbuka}
          onClose={tutupDialogVerifikasi}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle sx={{ fontWeight: 800 }}>
            {statusVerifikasi === "Diterima"
              ? "Terima Pembayaran SPP"
              : "Tolak Pembayaran SPP"}
          </DialogTitle>

          <DialogContent dividers>
            {pengajuanDipilih && (
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Santri
                </Typography>
                <Typography sx={{ fontWeight: 700, mb: 2 }}>
                  {pengajuanDipilih.namaSantri || "-"}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Periode pembayaran
                </Typography>
                <Typography sx={{ fontWeight: 700, mb: 2 }}>
                  Semester {pengajuanDipilih.semester || "-"} (
                  {pengajuanDipilih.tahun_ajaran || "-"})
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Total pembayaran
                </Typography>
                <Typography
                  sx={{ fontWeight: 800, color: "primary.main", mb: 2 }}
                >
                  {formatRupiah(pengajuanDipilih.nominal)}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  label={
                    statusVerifikasi === "Ditolak"
                      ? "Catatan penolakan (wajib diisi)"
                      : "Catatan Admin (opsional)"
                  }
                  placeholder={
                    statusVerifikasi === "Ditolak"
                      ? "Tuliskan alasan pengajuan ditolak..."
                      : "Tambahkan catatan jika diperlukan..."
                  }
                  value={catatanAdmin}
                  onChange={(e) => setCatatanAdmin(e.target.value)}
                  required={statusVerifikasi === "Ditolak"}
                />

                {statusVerifikasi === "Diterima" && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Pastikan bukti pembayaran sudah diperiksa sebelum menerima
                    pengajuan.
                  </Alert>
                )}
              </Box>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={tutupDialogVerifikasi}
              disabled={prosesVerifikasi}
              sx={{ textTransform: "none" }}
            >
              Batal
            </Button>

            <Button
              variant="contained"
              onClick={kirimVerifikasi}
              disabled={
                prosesVerifikasi ||
                (statusVerifikasi === "Ditolak" && !catatanAdmin.trim())
              }
              color={statusVerifikasi === "Diterima" ? "primary" : "error"}
              sx={{ textTransform: "none" }}
            >
              {prosesVerifikasi
                ? "Memproses..."
                : statusVerifikasi === "Diterima"
                ? "Ya, Terima"
                : "Ya, Tolak"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Dialog bukti pembayaran */}
        <Dialog
          open={dialogBukti}
          onClose={() => setDialogBukti(false)}
          fullWidth
          maxWidth="md"
        >
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontWeight: 800,
              color: "text.primary",
            }}
          >
            Bukti Pembayaran
            <IconButton
              onClick={() => setDialogBukti(false)}
              size="small"
              aria-label="Tutup bukti pembayaran"
            >
              <Close fontSize="small" />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            {buktiDipilih && (
              <Box
                component="img"
                src={buktiDipilih}
                alt="Bukti pembayaran SPP"
                sx={{
                  display: "block",
                  maxWidth: "100%",
                  maxHeight: "70vh",
                  objectFit: "contain",
                  mx: "auto",
                }}
                onError={() => {
                  setError("Bukti pembayaran tidak dapat ditampilkan.");
                }}
              />
            )}
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() => setDialogBukti(false)}
              sx={{ textTransform: "none" }}
            >
              Tutup
            </Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </LayoutAdmin>
  );
}
