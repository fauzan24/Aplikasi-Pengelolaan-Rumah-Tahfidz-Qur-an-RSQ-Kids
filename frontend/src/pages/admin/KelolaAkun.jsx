import { useEffect, useState } from "react";
import { Add, Clear, InfoOutlined, SaveOutlined, Search } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { createUser, getUsers } from "../../api/users";
import LayoutAdmin from "../../components/admin/LayoutAdmin";
import PaginasiTabel, { usePaginasi } from "../../components/PaginasiTabel";

const ROLE_LABEL = {
  admin: { label: "Admin", color: "primary" },
  pengajar: { label: "Pengajar", color: "success" },
  walisantri: { label: "Wali Santri", color: "warning" },
};

const formKosong = {
  nama: "",
  username: "",
  email: "",
  kontak: "",
  password: "",
  role: "walisantri",
};

export default function KelolaAkun({ onNavigate, onLogout }) {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [filterRole, setFilterRole] = useState("Semua");
  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [form, setForm] = useState(formKosong);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const muatUsers = (signal) => {
    setLoading(true);
    setLoadError("");
    getUsers(signal)
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Respons daftar akun tidak valid.");
        setUsers(data);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setLoadError(error.message || "Daftar akun pengguna gagal dimuat.");
        }
      })
      .finally(() => {
        if (!signal?.aborted) setLoading(false);
      });
  };

  useEffect(() => {
    const controller = new AbortController();
    muatUsers(controller.signal);
    return () => controller.abort();
  }, []);

  const dataTampil = users.filter((u) => {
    const cari = keyword.trim().toLowerCase();
    const cocokCari =
      !cari ||
      [u.id, u.nama, u.username, u.email || "", u.kontak || ""].some((v) =>
        v.toLowerCase().includes(cari),
      );
    const cocokRole = filterRole === "Semua" || u.role === filterRole;
    return cocokCari && cocokRole;
  });

  const paginasi = usePaginasi(dataTampil);

  const ubahField = (field, value) => {
    setForm((data) => ({ ...data, [field]: value }));
    setFormError("");
  };

  const simpanAkun = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (Object.values(form).some((value) => !String(value).trim())) {
      setFormError("Semua data akun wajib diisi.");
      return;
    }

    try {
      setSaving(true);
      await createUser(form);
      setDialogTerbuka(false);
      setForm(formKosong);
      muatUsers();
    } catch (error) {
      setFormError(error.message || "Akun gagal ditambahkan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout}>
      <Stack spacing={2.5} sx={{ width: "100%", maxWidth: 1180, mx: "auto", pb: 4 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 2,
            flexDirection: { xs: "column", sm: "row" },
          }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "text.primary" }}>
              Kelola Akun Pengguna
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Daftar akun sistem dan tambahkan akun baru berdasarkan role.
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => {
              setForm(formKosong);
              setFormError("");
              setDialogTerbuka(true);
            }}
            sx={{ minHeight: 44, flexShrink: 0 }}
          >
            Tambah Akun
          </Button>
        </Box>

        <Paper variant="outlined" sx={{ overflow: "hidden" }}>
          <Box
            sx={{
              p: 2,
              borderBottom: 1,
              borderColor: "divider",
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 200px" },
              gap: 1.5,
            }}
          >
            <TextField
              size="small"
              fullWidth
              label="Cari akun"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Nama, username, email, atau kontak..."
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
            <TextField
              select
              size="small"
              fullWidth
              label="Role"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <MenuItem value="Semua">Semua Role</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="pengajar">Pengajar</MenuItem>
              <MenuItem value="walisantri">Wali Santri</MenuItem>
            </TextField>
          </Box>

          {loading ? (
            <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="center" sx={{ py: 5 }}>
              <CircularProgress size={22} />
              <Typography>Memuat data akun pengguna...</Typography>
            </Stack>
          ) : loadError ? (
            <Alert
              severity="error"
              sx={{ m: 2 }}
              action={
                <Button color="inherit" size="small" onClick={() => muatUsers()}>
                  Coba lagi
                </Button>
              }
            >
              {loadError}
            </Alert>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ "& .MuiTableCell-head": { fontWeight: 700, color: "text.secondary" } }}>
                      <TableCell>ID</TableCell>
                      <TableCell>Nama</TableCell>
                      <TableCell>Username</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Kontak</TableCell>
                      <TableCell align="center">Aksi</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginasi.pagedItems.length > 0 ? (
                      paginasi.pagedItems.map((akun) => {
                        const roleInfo = ROLE_LABEL[akun.role] || { label: akun.role, color: "default" };
                        return (
                          <TableRow key={akun.id} hover>
                            <TableCell sx={{ fontWeight: 700 }}>{akun.id}</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>{akun.nama}</TableCell>
                            <TableCell>{akun.username}</TableCell>
                            <TableCell>
                              <Chip label={roleInfo.label} color={roleInfo.color} size="small" />
                            </TableCell>
                            <TableCell>{akun.email || "-"}</TableCell>
                            <TableCell>{akun.kontak || "-"}</TableCell>
                            <TableCell align="center">
                              <Tooltip title={`Info detail ${akun.nama}`}>
                                <IconButton
                                  aria-label={`Info detail ${akun.nama}`}
                                  onClick={() => navigate(`/admin/kelola-akun/${encodeURIComponent(akun.id)}`)}
                                  color="primary"
                                >
                                  <InfoOutlined />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">Tidak ada akun pengguna yang cocok.</Typography>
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
            </>
          )}
        </Paper>
      </Stack>

      <Dialog
        open={dialogTerbuka}
        onClose={() => !saving && setDialogTerbuka(false)}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={simpanAkun} noValidate>
          <DialogTitle sx={{ fontWeight: 800 }}>
            Tambah Akun Pengguna
          </DialogTitle>

          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {formError && <Alert severity="error">{formError}</Alert>}

              <TextField
                required
                fullWidth
                label="Nama Lengkap"
                value={form.nama}
                onChange={(event) => ubahField("nama", event.target.value)}
                disabled={saving}
              />

              <TextField
                required
                fullWidth
                label="Username"
                value={form.username}
                onChange={(event) => ubahField("username", event.target.value)}
                disabled={saving}
                helperText="Gunakan huruf, angka, titik, garis bawah, atau tanda hubung."
              />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                  gap: 2,
                }}
              >
                <TextField
                  required
                  fullWidth
                  type="email"
                  label="Email"
                  value={form.email}
                  onChange={(event) => ubahField("email", event.target.value)}
                  disabled={saving}
                />

                <TextField
                  required
                  fullWidth
                  label="Kontak"
                  value={form.kontak}
                  onChange={(event) => ubahField("kontak", event.target.value)}
                  disabled={saving}
                />
              </Box>

              <TextField
                required
                fullWidth
                type="password"
                label="Password"
                value={form.password}
                onChange={(event) => ubahField("password", event.target.value)}
                disabled={saving}
                helperText="Minimal 8 karakter."
              />

              <TextField
                select
                required
                fullWidth
                label="Role Akun"
                value={form.role}
                onChange={(event) => ubahField("role", event.target.value)}
                disabled={saving}
              >
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="pengajar">Pengajar</MenuItem>
                <MenuItem value="walisantri">Wali Santri</MenuItem>
              </TextField>

            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 3, gap: 1 }}>
            <Button onClick={() => setDialogTerbuka(false)} disabled={saving}>
              Batal
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined />}
              disabled={saving}
              sx={{ minHeight: 44 }}
            >
              {saving ? "Menyimpan..." : "Simpan Akun"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </LayoutAdmin>
  );
}
