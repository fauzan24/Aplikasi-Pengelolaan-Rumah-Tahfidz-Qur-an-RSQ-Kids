import { useEffect, useState } from "react";
import {
  AdminPanelSettingsOutlined,
  ArrowBack,
  BookOutlined,
  ChildCareOutlined,
  LockOutlined,
  LockResetOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { getUserById, resetUserPassword } from "../../api/users";
import LayoutAdmin from "../../components/admin/LayoutAdmin";

const warnaUtama = "#2E6F40";

const ROLE_INFO = {
  admin: { label: "PROFIL ADMINISTRATOR", badge: "Administrator", icon: AdminPanelSettingsOutlined },
  pengajar: { label: "PROFIL PENGAJAR", badge: "Pengajar Tahfidz", icon: BookOutlined },
  walisantri: { label: "PROFIL WALI SANTRI", badge: "Wali Santri", icon: ChildCareOutlined },
};

const ambilInisial = (nama = "") =>
  nama
    .trim()
    .split(/\s+/)
    .map((bagian) => bagian[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: "#F9FBF9",
  },
  "& .MuiInputBase-input.Mui-disabled": {
    WebkitTextFillColor: "#1A251D",
    color: "#1A251D",
    fontWeight: 600,
  },
};

function LabelInput({ children }) {
  return (
    <Typography
      variant="body2"
      sx={{ fontWeight: 700, color: "#46594A", mb: 0.75 }}
    >
      {children}
    </Typography>
  );
}

function FieldReadOnly({ label, value }) {
  return (
    <Box>
      <LabelInput>{label}</LabelInput>
      <TextField fullWidth value={value || "-"} disabled sx={inputSx} />
    </Box>
  );
}

export default function DetailAkun({ pengguna, onNavigate, onLogout }) {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [akun, setAkun] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [resetting, setResetting] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    const controller = new AbortController();
    getUserById(userId, controller.signal)
      .then(setAkun)
      .catch((error) => {
        if (error.name !== "AbortError") {
          setLoadError(error.message || "Detail akun pengguna gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [userId]);

  const handleResetPassword = async () => {
    if (!akun) return;
    setResetting(true);
    try {
      const hasil = await resetUserPassword(akun.id);
      setToast({
        open: true,
        message: hasil.message || "Password berhasil direset ke default.",
        severity: "success",
      });
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Reset password gagal.",
        severity: "error",
      });
    } finally {
      setResetting(false);
    }
  };

  const adalahProfilSendiri = Boolean(pengguna?.id && akun?.id && pengguna.id === akun.id);
  const roleInfo = ROLE_INFO[akun?.role] || {
    label: "PROFIL PENGGUNA",
    badge: akun?.role || "-",
    icon: AdminPanelSettingsOutlined,
  };
  const RoleIcon = roleInfo.icon;

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout} pengguna={pengguna}>
      <Stack spacing={3.5} sx={{ width: "100%", maxWidth: 1280, mx: "auto", pb: 4 }}>
        <Box>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate("/admin/kelola-akun")}
            sx={{ mb: 1, minHeight: 44 }}
          >
            Kembali ke Kelola Akun
          </Button>
          <Typography variant="h4" sx={{ fontWeight: 800, color: "#1B2A1E", mb: 0.75 }}>
            Profil Pengguna
          </Typography>
          <Typography variant="body2" sx={{ color: "#6A7E6D" }}>
            Informasi akun dan detail peran pengguna Rumah Sahabat Qur&apos;an.
          </Typography>
        </Box>

        {loading ? (
          <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="center" sx={{ py: 6 }}>
            <CircularProgress size={24} />
            <Typography>Memuat profil akun...</Typography>
          </Stack>
        ) : loadError ? (
          <Alert severity="error">{loadError}</Alert>
        ) : akun ? (
          <>
            {/* PROFILE HERO */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, sm: 4 },
                borderRadius: "20px",
                background: "linear-gradient(135deg, #2E6F40 0%, #1B4527 100%)",
                color: "#FFFFFF",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 10px 30px rgba(30, 75, 42, 0.12)",
              }}
            >
              <Box
                component="svg"
                viewBox="0 0 200 200"
                aria-hidden="true"
                sx={{
                  position: "absolute",
                  right: -24,
                  top: -24,
                  width: 220,
                  height: 220,
                  opacity: 0.12,
                  pointerEvents: "none",
                }}
              >
                <circle cx="120" cy="80" r="72" fill="none" stroke="#FFFFFF" strokeWidth="10" />
                <circle cx="120" cy="80" r="42" fill="none" stroke="#FBBF24" strokeWidth="6" />
                <path d="M120 8 L140 60 L192 80 L140 100 L120 152 L100 100 L48 80 L100 60 Z" fill="#FFFFFF" />
              </Box>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={3}
                alignItems={{ xs: "flex-start", sm: "center" }}
              >
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    bgcolor: "#E8F3E9",
                    color: warnaUtama,
                    border: "4px solid rgba(255,255,255,0.35)",
                    fontSize: "2.1rem",
                    fontWeight: 800,
                  }}
                >
                  {ambilInisial(akun.nama)}
                </Avatar>

                <Box>
                  <Typography
                    variant="overline"
                    sx={{ color: "#FBBF24", fontWeight: 800, letterSpacing: "0.1em" }}
                  >
                    {roleInfo.label}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5, overflowWrap: "anywhere" }}>
                    {akun.nama}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)", overflowWrap: "anywhere" }}>
                    {akun.email || akun.username}
                  </Typography>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.75,
                      mt: 1.5,
                      px: 1.5,
                      py: 0.6,
                      borderRadius: "20px",
                      bgcolor: "rgba(255,255,255,0.15)",
                    }}
                  >
                    <RoleIcon sx={{ fontSize: 17 }} />
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      {roleInfo.badge} · {akun.id}
                    </Typography>
                  </Box>
                </Box>
              </Stack>
            </Paper>

            {/* INFORMASI PRIBADI & PERAN */}
            <Card elevation={0} sx={{ border: "1px solid #E5ECE4", borderRadius: "18px" }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: "#1B2A1E" }}>
                    Informasi Akun
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#6A7E6D", mt: 0.5 }}>
                    Data akun pengguna terdaftar (hanya baca).
                  </Typography>
                </Box>

                <Divider sx={{ mb: 3, borderColor: "#EEF3ED" }} />

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                    gap: 2.5,
                  }}
                >
                  <FieldReadOnly label="ID Akun" value={akun.id} />
                  <FieldReadOnly label="Nama Lengkap" value={akun.nama} />
                  <FieldReadOnly label="Username" value={akun.username} />
                  <FieldReadOnly label="Alamat Email" value={akun.email} />
                  <FieldReadOnly label="Nomor Kontak" value={akun.kontak} />
                  <FieldReadOnly label="Tanggal Terdaftar" value={akun.createdAt} />

                  {akun.role === "admin" && (
                    <FieldReadOnly label="Jabatan" value={akun.detail?.jabatan} />
                  )}

                  {akun.role === "pengajar" && (
                    <>
                      <FieldReadOnly label="Kode Pengajar" value={akun.detail?.kodePengajar} />
                      <FieldReadOnly label="Cabang" value={akun.detail?.cabangNama} />
                      <FieldReadOnly label="Jam Mengajar" value={akun.detail?.jamMengajar} />
                      <FieldReadOnly label="Bidang" value={akun.detail?.bidang} />
                    </>
                  )}

                  {akun.role === "walisantri" && (
                    <FieldReadOnly label="Hubungan" value={akun.detail?.hubungan} />
                  )}
                </Box>

                {akun.role === "pengajar" && (
                  <Box sx={{ mt: 3 }}>
                    <LabelInput>Kelas Diampu</LabelInput>
                    {akun.detail?.kelasDiampu?.length ? (
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                          gap: 1.5,
                        }}
                      >
                        {akun.detail.kelasDiampu.map((k) => (
                          <Paper key={k.id} variant="outlined" sx={{ p: 1.5, borderRadius: "10px" }}>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {k.nama} ({k.waktu})
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {k.jadwal} · {k.ruangan}
                            </Typography>
                          </Paper>
                        ))}
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Belum ada kelas yang diampu.
                      </Typography>
                    )}
                  </Box>
                )}

                {akun.role === "walisantri" && (
                  <Box sx={{ mt: 3 }}>
                    <LabelInput>Santri Terkait</LabelInput>
                    {akun.detail?.santriTerkait?.length ? (
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                          gap: 1.5,
                        }}
                      >
                        {akun.detail.santriTerkait.map((s) => (
                          <Paper key={s.id} variant="outlined" sx={{ p: 1.5, borderRadius: "10px" }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  {s.nama} ({s.id})
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Kelas {s.kelas}
                                </Typography>
                              </Box>
                              <Chip label={s.status} size="small" color={s.status === "Aktif" ? "success" : "default"} />
                            </Stack>
                          </Paper>
                        ))}
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Belum ada santri yang terhubung.
                      </Typography>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* KEAMANAN AKUN */}
            <Card elevation={0} sx={{ border: "1px solid #E5ECE4", borderRadius: "18px" }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  justifyContent="space-between"
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <LockOutlined sx={{ color: "#46594A" }} />
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: "#1B2A1E" }}>
                        Keamanan Akun
                      </Typography>
                      <Typography variant="body2" sx={{ color: "#6A7E6D" }}>
                        Demi keamanan data, password pengguna tidak ditampilkan.
                      </Typography>
                    </Box>
                  </Stack>

                  {!adalahProfilSendiri && (
                    <Button
                      variant="contained"
                      startIcon={<LockResetOutlined />}
                      onClick={handleResetPassword}
                      disabled={resetting}
                      sx={{
                        borderRadius: "10px",
                        px: 2.5,
                        minHeight: 44,
                        fontWeight: 700,
                        bgcolor: "#F59E0B",
                        color: "#1B2A1E",
                        "&:hover": { bgcolor: "#D97706" },
                      }}
                    >
                      {resetting ? "Mereset..." : "Reset Password Default"}
                    </Button>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </>
        ) : null}
      </Stack>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
      >
        <Alert severity={toast.severity} onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.message}
        </Alert>
      </Snackbar>
    </LayoutAdmin>
  );
}
