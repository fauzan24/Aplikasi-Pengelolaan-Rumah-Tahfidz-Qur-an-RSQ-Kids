import { useEffect, useState } from "react";

import {
  ChildCareOutlined,
  LockOutlined,
  SaveOutlined,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import LayoutWaliSantri from "../../components/walisantri/LayoutWalisantri";
import { getSantri } from "../../api/santri";

const warnaUtama = "#2E6F40";

export default function ProfilWalisantri({
  onNavigate,
  onLogout,
  pengguna,
}) {
  const [isEdit, setIsEdit] = useState(false);
  const [santriTerhubung, setSantriTerhubung] = useState(null);
  const [santriLoading, setSantriLoading] = useState(true);
  const [santriError, setSantriError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordBaru, setShowPasswordBaru] = useState(false);
  const [showKonfirmasi, setShowKonfirmasi] = useState(false);

  const [profil, setProfil] = useState({
    nama: pengguna?.nama || "Nama Wali Santri",
    email: pengguna?.email || "ahmad@gmail.com",
    telepon: pengguna?.telepon || "082534262725",
    alamat: pengguna?.alamat || "Batam, Kepulauan Riau",
    hubungan: pengguna?.hubungan || "Orang Tua",
    namaAnak: pengguna?.namaAnak || "Fauzan Najib Ali",
    kelas: pengguna?.kelas || "Kelas Pagi A",
  });

  const [password, setPassword] = useState({
    lama: "wali123",
    baru: "",
    konfirmasi: "",
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const santriId = pengguna?.santriId;

  useEffect(() => {
    const controller = new AbortController();

    async function muatSantriTerhubung() {
      if (!santriId) {
        setSantriError("Akun wali belum terhubung dengan data santri.");
        setSantriLoading(false);
        return;
      }

      try {
        setSantriLoading(true);
        setSantriError("");

        const daftarSantri = await getSantri(controller.signal);
        const santri = daftarSantri.find(
          (item) => String(item.id) === String(santriId),
        );

        if (!santri) {
          throw new Error("Data santri yang terhubung tidak ditemukan.");
        }

        if (!controller.signal.aborted) setSantriTerhubung(santri);
      } catch (error) {
        if (error.name !== "AbortError") {
          setSantriError(error.message || "Data santri gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setSantriLoading(false);
      }
    }

    void muatSantriTerhubung();

    return () => controller.abort();
  }, [santriId]);

  const informasiSantri = [
    {
      label: "NAMA SANTRI",
      value: santriTerhubung?.nama || "-",
    },
    { label: "TEMPAT LAHIR", value: santriTerhubung?.tempatLahir || "-" },
    { label: "TANGGAL LAHIR", value: santriTerhubung?.tanggalLahir || "-" },
    { label: "SEKOLAH", value: santriTerhubung?.sekolah || "-" },
    {
      label: "KELAS",
      value: santriTerhubung?.kelas || "-",
    },
    { label: "NAMA AYAH", value: santriTerhubung?.namaAyah || "-" },
    { label: "NAMA IBU", value: santriTerhubung?.namaIbu || "-" },
    {
      label: "NOMOR HP",
      value: santriTerhubung?.kontak || "-",
    },
    {
      label: "ALAMAT",
      value: santriTerhubung?.alamat || "-",
    },
    { label: "STATUS", value: santriTerhubung?.status || "-" },
  ];

  const tampilkanPesan = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const handleChangeProfil = (e) => {
    setProfil((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSimpanProfil = () => {
    if (
      !profil.nama.trim() ||
      !profil.email.trim() ||
      !profil.telepon.trim()
    ) {
      tampilkanPesan(
        "Nama, email, dan nomor telepon wajib diisi.",
        "error"
      );
      return;
    }

    setIsEdit(false);
    tampilkanPesan("Profil wali santri berhasil diperbarui!");
  };

  const handleBatalEdit = () => {
    setProfil({
      nama: pengguna?.nama || "Nama Wali Santri",
      email: pengguna?.email || "wali@rsqkids.com",
      telepon: pengguna?.telepon || "",
      alamat: pengguna?.alamat || "Batam, Kepulauan Riau",
      hubungan: pengguna?.hubungan || "Orang Tua",
      namaAnak: pengguna?.namaAnak || "Nama Santri",
      kelas: pengguna?.kelas || "Kelas Tahfidz",
    });

    setIsEdit(false);
  };

  const handleSimpanPassword = () => {
    if (!password.lama || !password.baru || !password.konfirmasi) {
      tampilkanPesan(
        "Semua kolom password wajib diisi.",
        "error"
      );
      return;
    }

    if (password.baru.length < 8) {
      tampilkanPesan(
        "Password baru minimal 8 karakter.",
        "error"
      );
      return;
    }

    if (password.baru !== password.konfirmasi) {
      tampilkanPesan(
        "Konfirmasi password baru tidak sesuai.",
        "error"
      );
      return;
    }

    setPassword({
      lama: "",
      baru: "",
      konfirmasi: "",
    });

    tampilkanPesan(
      "Validasi berhasil. Hubungkan ke backend untuk menyimpan password baru."
    );
  };

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
      backgroundColor: "#FFFFFF",
      "& fieldset": {
        borderColor: "#DCE6DC",
      },
      "&:hover fieldset": {
        borderColor: "#8EAD91",
      },
      "&.Mui-focused fieldset": {
        borderColor: warnaUtama,
      },
    },
    "& .MuiInputBase-input.Mui-disabled": {
      WebkitTextFillColor: "#526354",
    },
  };

  const inisial = profil.nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((bagian) => bagian[0])
    .join("")
    .toUpperCase();

  const LabelInput = ({ children }) => (
    <Typography
      variant="body2"
      sx={{
        fontWeight: 700,
        color: "#344638",
        mb: 1,
      }}
    >
      {children}
    </Typography>
  );

  return (
    <LayoutWaliSantri
      onNavigate={onNavigate}
      onLogout={onLogout}
      pengguna={pengguna}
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
        {/* HEADER HALAMAN */}
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "#1B2A1E",
              mb: 0.75,
            }}
          >
            Profil Wali Santri
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: "#6A7E6D" }}
          >
            Kelola informasi pribadi dan akun wali santri RSQ-Kids.
          </Typography>
        </Box>

        {/* PROFILE HERO */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: "20px",
            background:
              "linear-gradient(135deg, #2E6F40 0%, #1B4527 100%)",
            color: "#FFFFFF",
            position: "relative",
            overflow: "hidden",
            boxShadow: "0 10px 30px rgba(30, 75, 42, 0.12)",
            "&::before": {
              content: '""',
              position: "absolute",
              width: 250,
              height: 250,
              right: -72,
              top: -104,
              border: "1px solid rgba(255,255,255,0.16)",
              borderRadius: "50%",
              pointerEvents: "none",
            },
            "&::after": {
              content: '""',
              position: "absolute",
              width: 150,
              height: 150,
              left: -54,
              bottom: -78,
              border: "1px solid rgba(251,191,36,0.25)",
              borderRadius: "50%",
              pointerEvents: "none",
            },
          }}
        >
          <Stack
            direction="column"
            spacing={2.25}
            alignItems="center"
            sx={{
              position: "relative",
              zIndex: 1,
              width: "100%",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <Box sx={{ position: "relative", display: "flex", justifyContent: "center" }}>
              <Avatar
                aria-label={`Inisial ${profil.nama}`}
                sx={{
                  width: { xs: 88, sm: 104 },
                  height: { xs: 88, sm: 104 },
                  bgcolor: "rgba(255,255,255,0.96)",
                  color: warnaUtama,
                  border: "4px solid rgba(255,255,255,0.45)",
                  fontSize: { xs: "1.7rem", sm: "2rem" },
                  fontWeight: 800,
                  letterSpacing: "0.04em",
                }}
              >
                {inisial || "WS"}
              </Avatar>
            </Box>

            <Box sx={{ textAlign: "center", maxWidth: 620 }}>
              <Typography
                variant="overline"
                sx={{
                  color: "#FBBF24",
                  fontWeight: 800,
                  letterSpacing: "0.1em",
                }}
              >
                PROFIL WALI SANTRI
              </Typography>

              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  mb: 0.5,
                  overflowWrap: "anywhere",
                }}
              >
                {profil.nama}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: "rgba(255,255,255,0.8)",
                  overflowWrap: "anywhere",
                }}
              >
                {profil.email}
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
                <ChildCareOutlined sx={{ fontSize: 17 }} />

                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700 }}
                >
                  Wali Santri RSQ-Kids
                </Typography>
              </Box>
            </Box>
          </Stack>
        </Paper>

        {/* INFORMASI PRIBADI */}
        <Card
          elevation={0}
          sx={{
            border: "1px solid #E5ECE4",
            borderRadius: "18px",
            boxShadow: "0 8px 24px rgba(30, 75, 42, 0.05)",
            transition: "box-shadow 180ms ease, transform 180ms ease",
            "&:hover": {
              boxShadow: "0 12px 30px rgba(30, 75, 42, 0.09)",
            },
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "center" },
                justifyContent: "space-between",
                mb: 3,
                gap: 2,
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
                  Informasi Pribadi
                </Typography>

                <Typography
                  variant="body2"
                  sx={{
                    color: "#6A7E6D",
                    mt: 0.5,
                  }}
                >
                  Informasi akun dan data pribadi wali santri.
                </Typography>
              </Box>

              <Button
                variant={isEdit ? "outlined" : "contained"}
                onClick={() => {
                  if (isEdit) {
                    handleBatalEdit();
                  } else {
                    setIsEdit(true);
                  }
                }}
                sx={{
                  borderRadius: "10px",
                  px: 2.5,
                  fontWeight: 700,
                  bgcolor: isEdit ? "transparent" : warnaUtama,
                  color: isEdit ? warnaUtama : "#FFFFFF",
                  borderColor: warnaUtama,
                  alignSelf: { xs: "flex-end", sm: "center" },
                  flexShrink: 0,
                  "&:hover": {
                    bgcolor: isEdit ? "#EDF5EE" : "#245B34",
                  },
                }}
              >
                {isEdit ? "Batal" : "Edit Profil"}
              </Button>
            </Box>

            <Divider sx={{ mb: 3, borderColor: "#EEF3ED" }} />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                },
                gap: 2.5,
              }}
            >
              <Box>
                <LabelInput>Nama Lengkap</LabelInput>
                <TextField
                  fullWidth
                  name="nama"
                  value={profil.nama}
                  onChange={handleChangeProfil}
                  disabled={!isEdit}
                  placeholder="Masukkan nama lengkap"
                  sx={inputSx}
                />
              </Box>

              <Box>
                <LabelInput>Alamat Email</LabelInput>
                <TextField
                  fullWidth
                  name="email"
                  type="email"
                  value={profil.email}
                  onChange={handleChangeProfil}
                  disabled={!isEdit}
                  placeholder="Masukkan alamat email"
                  sx={inputSx}
                />
              </Box>

              <Box>
                <LabelInput>Nomor Telepon</LabelInput>
                <TextField
                  fullWidth
                  name="telepon"
                  value={profil.telepon}
                  onChange={handleChangeProfil}
                  disabled={!isEdit}
                  placeholder="Masukkan nomor telepon"
                  sx={inputSx}
                />
              </Box>

              <Box>
                <LabelInput>Hubungan dengan Santri</LabelInput>
                <TextField
                  fullWidth
                  name="hubungan"
                  value={profil.hubungan}
                  onChange={handleChangeProfil}
                  disabled={!isEdit}
                  placeholder="Contoh: Ayah / Ibu"
                  sx={inputSx}
                />
              </Box>

              <Box sx={{ gridColumn: { xs: "auto", sm: "1 / -1" } }}>
                <LabelInput>Alamat Lengkap</LabelInput>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  name="alamat"
                  value={profil.alamat}
                  onChange={handleChangeProfil}
                  disabled={!isEdit}
                  placeholder="Masukkan alamat lengkap"
                  sx={inputSx}
                />
              </Box>
            </Box>

            {isEdit && (
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
                <Button
                  variant="contained"
                  startIcon={<SaveOutlined />}
                  onClick={handleSimpanProfil}
                  sx={{
                    bgcolor: warnaUtama,
                    borderRadius: "10px",
                    px: 3,
                    fontWeight: 700,
                    "&:hover": {
                      bgcolor: "#245B34",
                    },
                  }}
                >
                  Simpan Perubahan
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* INFORMASI SANTRI */}
        <Card
          elevation={0}
          sx={{
            border: "1px solid #E5ECE4",
            borderRadius: "18px",
            boxShadow: "0 8px 24px rgba(30, 75, 42, 0.05)",
            transition: "box-shadow 180ms ease, transform 180ms ease",
            "&:hover": {
              boxShadow: "0 12px 30px rgba(30, 75, 42, 0.09)",
            },
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: "12px",
                  bgcolor: "#EDF5EE",
                  color: warnaUtama,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <ChildCareOutlined />
              </Box>

              <Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: "#1B2A1E" }}
                >
                  Informasi Santri
                </Typography>

                <Typography
                  variant="body2"
                  sx={{ color: "#6A7E6D" }}
                >
                  Informasi anak yang terdaftar di RSQ-Kids.
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 3, borderColor: "#EEF3ED" }} />

            {santriError && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {santriError}
              </Alert>
            )}

            {santriLoading && (
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Memuat data santri...
              </Typography>
            )}

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                },
                gap: 2.5,
              }}
            >
              {informasiSantri.map(({ label, value }) => (
                <Box key={label}>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, color: "#344638", mb: 0.75 }}
                  >
                    {label}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      color: "#526354",
                      overflowWrap: "anywhere",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>

        {/* KEAMANAN AKUN */}
        <Card
          elevation={0}
          sx={{
            border: "1px solid #E5ECE4",
            borderRadius: "18px",
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: "12px",
                  bgcolor: "#EDF5EE",
                  color: warnaUtama,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <LockOutlined />
              </Box>

              <Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: "#1B2A1E" }}
                >
                  Keamanan Akun
                </Typography>

                <Typography
                  variant="body2"
                  sx={{ color: "#6A7E6D" }}
                >
                  Perbarui password untuk menjaga keamanan akun.
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 3, borderColor: "#EEF3ED" }} />

            <Stack spacing={2.5}>
              {[
                {
                  label: "Password Saat Ini",
                  key: "lama",
                  visible: showPassword,
                  toggle: () => setShowPassword((prev) => !prev),
                },
                {
                  label: "Password Baru",
                  key: "baru",
                  visible: showPasswordBaru,
                  toggle: () => setShowPasswordBaru((prev) => !prev),
                },
                {
                  label: "Konfirmasi Password Baru",
                  key: "konfirmasi",
                  visible: showKonfirmasi,
                  toggle: () => setShowKonfirmasi((prev) => !prev),
                },
              ].map((item) => (
                <Box key={item.key}>
                  <LabelInput>{item.label}</LabelInput>

                  <TextField
                    fullWidth
                    type={item.visible ? "text" : "password"}
                    value={password[item.key]}
                    onChange={(e) =>
                      setPassword((prev) => ({
                        ...prev,
                        [item.key]: e.target.value,
                      }))
                    }
                    placeholder={`Masukkan ${item.label.toLowerCase()}`}
                    sx={inputSx}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={item.toggle}
                            edge="end"
                          >
                            {item.visible ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>
              ))}

              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button
                  variant="contained"
                  startIcon={<LockOutlined />}
                  onClick={handleSimpanPassword}
                  sx={{
                    bgcolor: warnaUtama,
                    borderRadius: "10px",
                    px: 3,
                    fontWeight: 700,
                    "&:hover": {
                      bgcolor: "#245B34",
                    },
                  }}
                >
                  Ubah Password
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Stack>

      {/* NOTIFIKASI */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() =>
          setSnackbar((prev) => ({ ...prev, open: false }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() =>
            setSnackbar((prev) => ({ ...prev, open: false }))
          }
          sx={{ borderRadius: "10px" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </LayoutWaliSantri>
  );
}
