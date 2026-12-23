import { useCallback, useEffect, useState } from "react";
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
      <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: "#faf8f3", minHeight: "100%" }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 700, color: "#30442e" }}
            >
              Verifikasi Pembayaran SPP
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Periksa bukti pembayaran dan verifikasi pengajuan dari Wali Santri.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            onClick={ambilPengajuan}
            disabled={loading}
            sx={{
              borderColor: "#5c7652",
              color: "#5c7652",
              textTransform: "none",
              fontWeight: 600,
            }}
          >
            {loading ? "Memuat..." : "Muat Ulang"}
          </Button>
        </Box>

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
              sm: "repeat(3, 1fr)",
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
                p: 2.5,
                borderRadius: 2,
                border: "1px solid #e8e5dc",
                borderLeft: `5px solid ${item.warna}`,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {item.label}
              </Typography>

              <Typography
                variant="h4"
                sx={{ fontWeight: 700, color: item.warna, mt: 1 }}
              >
                {item.jumlah}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 2,
            border: "1px solid #e8e5dc",
            borderRadius: 2,
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
          >
            <TextField
              fullWidth
              size="small"
              label="Cari nama atau ID santri"
              value={kataKunci}
              onChange={(e) => setKataKunci(e.target.value)}
            />

            <TextField
              select
              size="small"
              label="Status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              SelectProps={{ native: true }}
              sx={{ minWidth: { sm: 200 } }}
            >
              <option value="Semua">Semua Status</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Diterima">Diterima</option>
              <option value="Ditolak">Ditolak</option>
            </TextField>
          </Stack>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            border: "1px solid #e8e5dc",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <Box sx={{ p: 2, borderBottom: "1px solid #eee" }}>
            <Typography sx={{ fontWeight: 700, color: "#30442e" }}>
              Daftar Pengajuan Pembayaran
            </Typography>
          </Box>

          {loading ? (
            <Box sx={{ py: 7, textAlign: "center" }}>
              <CircularProgress sx={{ color: "#5c7652" }} />
              <Typography color="text.secondary" sx={{ mt: 2 }}>
                Memuat data pengajuan...
              </Typography>
            </Box>
          ) : dataTampil.length === 0 ? (
            <Box sx={{ py: 7, textAlign: "center", px: 2 }}>
              <Typography sx={{ fontWeight: 600, color: "#555" }}>
                Belum ada pengajuan pembayaran
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Pengajuan dari Wali Santri akan muncul di halaman ini.
              </Typography>
            </Box>
          ) : (
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "#f5f4ef" }}>
                    <TableCell sx={{ fontWeight: 700 }}>Santri</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Periode</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Nominal</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Tanggal</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Bukti</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Aksi</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {dataTampil.map((item) => {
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
                            onClick={() => bukaBukti(item.bukti_transfer)}
                            disabled={!item.bukti_transfer}
                            sx={{
                              textTransform: "none",
                              borderColor: "#5c7652",
                              color: "#5c7652",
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
                                  bgcolor: "#5c7652",
                                  textTransform: "none",
                                  "&:hover": { bgcolor: "#405a39" },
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
                                sx={{ textTransform: "none" }}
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
          )}
        </Paper>

        {/* Dialog verifikasi */}
        <Dialog
          open={dialogTerbuka}
          onClose={tutupDialogVerifikasi}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle sx={{ fontWeight: 700, color: "#30442e" }}>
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
                <Typography sx={{ fontWeight: 600, mb: 2 }}>
                  {pengajuanDipilih.namaSantri || "-"}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Periode pembayaran
                </Typography>
                <Typography sx={{ fontWeight: 600, mb: 2 }}>
                  Semester {pengajuanDipilih.semester || "-"} (
                  {pengajuanDipilih.tahun_ajaran || "-"})
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Total pembayaran
                </Typography>
                <Typography
                  sx={{ fontWeight: 700, color: "#30442e", mb: 2 }}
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

          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={tutupDialogVerifikasi}
              disabled={prosesVerifikasi}
              sx={{ color: "#666", textTransform: "none" }}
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
              sx={{
                bgcolor:
                  statusVerifikasi === "Diterima" ? "#5c7652" : "#c65b55",
                textTransform: "none",
                "&:hover": {
                  bgcolor:
                    statusVerifikasi === "Diterima" ? "#405a39" : "#a94440",
                },
              }}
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
              fontWeight: 700,
              color: "#30442e",
            }}
          >
            Bukti Pembayaran
            <IconButton onClick={() => setDialogBukti(false)} size="small">
              ×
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
      </Box>
    </LayoutAdmin>
  );
}