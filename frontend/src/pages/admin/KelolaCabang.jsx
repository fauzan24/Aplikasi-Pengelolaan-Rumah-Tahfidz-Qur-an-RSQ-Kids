import { useEffect, useState } from "react";
import {
  Add,
  Delete,
  EditOutlined,
  PlaceOutlined,
  PeopleAltOutlined,
  VisibilityOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../../components/admin/LayoutAdmin";
import PaginasiTabel, { usePaginasi } from "../../components/PaginasiTabel";
import {
  createCabang,
  deleteCabang,
  getCabang,
  updateCabang,
} from "../../api/cabang";
import { useKelas } from "../../context/KelasContext";
import { usePengajar } from "../../context/PengajarContext";

const formKosong = { nama: "", alamat: "" };

export default function KelolaCabang({ onNavigate, onLogout }) {
  const navigate = useNavigate();
  const { dataPengajar } = usePengajar();
  const { dataKelas } = useKelas();
  const [cabang, setCabang] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [cabangDiedit, setCabangDiedit] = useState(null);
  const [cabangDihapus, setCabangDihapus] = useState(null);
  const [form, setForm] = useState(formKosong);
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const muatCabang = async (signal) => {
    try {
      setCabang(await getCabang(signal));
    } catch (error) {
      if (error.name !== "AbortError") {
        setLoadError(error.message || "Data cabang gagal dimuat.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    getCabang(controller.signal)
      .then(setCabang)
      .catch((error) => {
        if (error.name !== "AbortError") {
          setLoadError(error.message || "Data cabang gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

  return () => controller.abort();
  }, []);

  const cabangDenganStatistik = cabang.map((item) => ({
    ...item,
    jumlahPengajar: dataPengajar.filter(
      (pengajar) => String(pengajar.cabangId) === String(item.id),
    ).length,
    jumlahKelas: dataKelas.filter(
      (kelas) => String(kelas.cabangId) === String(item.id),
    ).length,
  }));

  const bukaFormTambah = () => {
    setCabangDiedit(null);
    setForm(formKosong);
    setDialogTerbuka(true);
  };

  const bukaFormEdit = (item) => {
    setCabangDiedit(item);
    setForm({ nama: item.nama, alamat: item.alamat || "" });
    setDialogTerbuka(true);
  };

  const simpanCabang = async (event) => {
    event.preventDefault();
    const payload = {
      nama: form.nama.trim(),
      alamat: form.alamat.trim(),
    };
    if (!payload.nama) return;

    setSaving(true);
    try {
      if (cabangDiedit) {
        const hasil = await updateCabang(cabangDiedit.id, payload);
        setCabang((data) =>
          data.map((item) => item.id === hasil.id ? hasil : item)
            .sort((a, b) => a.nama.localeCompare(b.nama)),
        );
        setToast({
          open: true,
          message: `Data ${hasil.nama} berhasil diperbarui.`,
          severity: "success",
        });
      } else {
        const hasil = await createCabang(payload);
        setCabang((data) =>
          [...data, hasil].sort((a, b) => a.nama.localeCompare(b.nama)),
        );
        setToast({
          open: true,
          message: `${hasil.nama} berhasil ditambahkan.`,
          severity: "success",
        });
      }
      setDialogTerbuka(false);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Data cabang gagal disimpan.",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const hapusCabang = async () => {
    if (!cabangDihapus) return;
    setDeleting(true);
    try {
      await deleteCabang(cabangDihapus.id);
      setCabang((data) => data.filter((item) => item.id !== cabangDihapus.id));
      setToast({
        open: true,
        message: `Cabang ${cabangDihapus.nama} berhasil dihapus.`,
        severity: "success",
      });
      setCabangDihapus(null);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Cabang gagal dihapus.",
        severity: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  const renderAksi = (item) => (
    <Stack direction="row" spacing={0.75} justifyContent="center">
      <Tooltip title={`Lihat kelas cabang ${item.nama}`}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<VisibilityOutlined aria-hidden="true" />}
          onClick={() => navigate(`/admin/kelola-cabang/${encodeURIComponent(item.id)}`)}
          sx={{ minHeight: 44 }}
        >
          Detail
        </Button>
      </Tooltip>
      <Tooltip title={`Edit ${item.nama}`}>
        <IconButton
          aria-label={`Edit cabang ${item.nama}`}
          onClick={() => bukaFormEdit(item)}
          sx={{ minWidth: 44, minHeight: 44, color: "primary.main" }}
        >
          <EditOutlined aria-hidden="true" />
        </IconButton>
      </Tooltip>
      <Tooltip title={`Hapus ${item.nama}`}>
        <IconButton
          aria-label={`Hapus cabang ${item.nama}`}
          onClick={() => setCabangDihapus(item)}
          sx={{ minWidth: 44, minHeight: 44, color: "error.main" }}
        >
          <Delete aria-hidden="true" />
        </IconButton>
      </Tooltip>
    </Stack>
  );

  const paginasi = usePaginasi(cabangDenganStatistik);

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout}>
      <Stack spacing={2.5} sx={{ width: "100%", maxWidth: 1180, mx: "auto", pb: 4 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          alignItems={{ sm: "center" }}
          justifyContent="space-between"
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "text.primary" }}>
              Kelola Cabang
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Atur lokasi belajar dan lihat jumlah santri, pengajar, serta kelas di setiap cabang.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={bukaFormTambah}
            disabled={loading || Boolean(loadError)}
            sx={{ minHeight: 44, alignSelf: { xs: "stretch", sm: "auto" } }}
          >
            Tambah Cabang
          </Button>
        </Stack>

        {loading ? (
          <Paper variant="outlined" sx={{ p: 5 }}>
            <Stack role="status" direction="row" spacing={1.5} justifyContent="center" alignItems="center">
              <CircularProgress size={22} />
              <Typography>Memuat data cabang...</Typography>
            </Stack>
          </Paper>
        ) : loadError ? (
          <Alert
            severity="error"
            action={
              <Button
                onClick={() => {
                  setLoading(true);
                  setLoadError("");
                  void muatCabang();
                }}
                sx={{ minHeight: 44 }}
              >
                Coba lagi
              </Button>
            }
          >
            {loadError}
          </Alert>
        ) : cabang.length === 0 ? (
          <Paper variant="outlined" sx={{ p: { xs: 3, sm: 5 }, textAlign: "center" }}>
            <PlaceOutlined sx={{ color: "primary.main", fontSize: 34, mb: 1 }} aria-hidden="true" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Belum ada cabang</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
              Tambahkan cabang agar santri, pengajar, dan kelas dapat ditempatkan.
            </Typography>
            <Button variant="contained" startIcon={<Add />} onClick={bukaFormTambah} sx={{ minHeight: 44 }}>
              Tambah Cabang
            </Button>
          </Paper>
        ) : (
          <>
            <TableContainer component={Paper} variant="outlined" sx={{ display: { xs: "none", sm: "block" } }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ "& .MuiTableCell-head": { fontWeight: 700, color: "text.secondary" } }}>
                    <TableCell>Nama Cabang</TableCell>
                    <TableCell>Alamat</TableCell>
                    <TableCell align="center">Santri</TableCell>
                    <TableCell align="center">Pengajar</TableCell>
                    <TableCell align="center">Kelas</TableCell>
                    <TableCell align="center" sx={{ width: 200 }}>Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginasi.pagedItems.map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell sx={{ fontWeight: 700 }}>{item.nama}</TableCell>
                      <TableCell>{item.alamat || "-"}</TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center">
                          <PeopleAltOutlined fontSize="small" color="action" aria-hidden="true" />
                          <Typography component="span" fontWeight={700}>
                            {Number(item.jumlahSantri)}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell align="center">{item.jumlahPengajar}</TableCell>
                      <TableCell align="center">{item.jumlahKelas}</TableCell>
                      <TableCell align="center">{renderAksi(item)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <PaginasiTabel
              count={cabangDenganStatistik.length}
              page={paginasi.page}
              rowsPerPage={paginasi.rowsPerPage}
              onPageChange={paginasi.setPage}
              onRowsPerPageChange={(rows) => {
                paginasi.setRowsPerPage(rows);
                paginasi.setPage(0);
              }}
            />

            <Stack spacing={1.25} sx={{ display: { xs: "flex", sm: "none" } }}>
              {cabangDenganStatistik.map((item) => (
                <Paper key={item.id} variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" justifyContent="space-between" spacing={1} alignItems="flex-start">
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, overflowWrap: "anywhere" }}>
                        {item.nama}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, overflowWrap: "anywhere" }}>
                        {item.alamat || "Alamat belum diisi"}
                      </Typography>
                    </Box>
                    {renderAksi(item)}
                  </Stack>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                      gap: 1,
                      mt: 1.5,
                    }}
                  >
                    {[
                      ["Santri", Number(item.jumlahSantri)],
                      ["Pengajar", item.jumlahPengajar],
                      ["Kelas", item.jumlahKelas],
                    ].map(([label, total]) => (
                      <Box key={label} sx={{ minWidth: 0 }}>
                        <Typography variant="caption" color="text.secondary">
                          {label}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {total}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Paper>
              ))}
            </Stack>
          </>
        )}
      </Stack>

      <Dialog
        open={dialogTerbuka}
        onClose={() => !saving && setDialogTerbuka(false)}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={simpanCabang}>
          <DialogTitle sx={{ fontWeight: 800 }}>
            {cabangDiedit ? "Edit Cabang" : "Tambah Cabang"}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                autoFocus
                required
                fullWidth
                label="Nama Cabang"
                value={form.nama}
                onChange={(event) => setForm((data) => ({ ...data, nama: event.target.value }))}
                inputProps={{ maxLength: 100 }}
              />
              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Alamat Cabang"
                value={form.alamat}
                onChange={(event) => setForm((data) => ({ ...data, alamat: event.target.value }))}
                inputProps={{ maxLength: 500 }}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 2 }}>
            <Button onClick={() => setDialogTerbuka(false)} disabled={saving} color="inherit">
              Batal
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={{ minHeight: 44 }}>
              {saving ? "Menyimpan..." : "Simpan Cabang"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={Boolean(cabangDihapus)}
        onClose={() => !deleting && setCabangDihapus(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Hapus Cabang?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Cabang {cabangDihapus?.nama} akan dihapus. Cabang yang masih digunakan oleh santri atau kelas tidak dapat dihapus.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button onClick={() => setCabangDihapus(null)} disabled={deleting} color="inherit">
            Batal
          </Button>
          <Button onClick={hapusCabang} variant="contained" color="error" disabled={deleting} sx={{ minHeight: 44 }}>
            {deleting ? "Menghapus..." : "Hapus"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((value) => ({ ...value, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((value) => ({ ...value, open: false }))}
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </LayoutAdmin>
  );
}
