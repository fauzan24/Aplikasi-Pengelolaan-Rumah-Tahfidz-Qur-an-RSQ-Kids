
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowBack,
  CheckCircleRounded,
  ChildCareOutlined,
  FamilyRestroomOutlined,
  InfoOutlined,
  SaveOutlined,
} from "@mui/icons-material";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";

import LayoutWalisantri from "../../components/walisantri/LayoutWalisantri";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const dataKosong = {
  namaSantri: "",
  tempatLahir: "",
  tanggalLahir: "",
  sekolah: "",
  cabangId: "",
  namaAyah: "",
  namaIbu: "",
  nomorHandphone: "",
  alamatTempatTinggal: "",
};

const kolomSantri = [
  { name: "namaSantri", label: "Nama Santri" },
  { name: "tempatLahir", label: "Tempat Lahir" },
  { name: "tanggalLahir", label: "Tanggal Lahir", type: "date" },
  { name: "sekolah", label: "Sekolah" },
];

const kolomWali = [
  { name: "namaAyah", label: "Nama Ayah" },
  { name: "namaIbu", label: "Nama Ibu" },
  {
    name: "nomorHandphone",
    label: "Nomor Handphone",
    type: "tel",
    inputProps: {
      inputMode: "tel",
      minLength: 8,
      maxLength: 20,
    },
  },
  {
    name: "alamatTempatTinggal",
    label: "Alamat Tempat Tinggal",
    multiline: true,
    minRows: 2,
  },
];

export default function PendaftaranWalisantri({ pengguna, onLogout }) {
  const theme = useTheme();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(dataKosong);
  const [daftarCabang, setDaftarCabang] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCabang, setLoadingCabang] = useState(true);
  const [errorCabang, setErrorCabang] = useState("");

  const [notifikasi, setNotifikasi] = useState({
    open: false,
    severity: "success",
    message: "",
  });

  const ambilToken = () =>
    localStorage.getItem("token") ||
    sessionStorage.getItem("token") ||
    localStorage.getItem("accessToken");

  const tampilkanNotifikasi = (severity, message) => {
    setNotifikasi({
      open: true,
      severity,
      message,
    });
  };

  const ambilCabang = useCallback(async () => {
    setLoadingCabang(true);
    setErrorCabang("");

    try {
      const token = ambilToken();

      if (!token) {
        throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
      }

      const response = await fetch(`${API_URL}/api/cabang`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(
          hasil.error || hasil.message || "Gagal mengambil data cabang."
        );
      }

      const data = Array.isArray(hasil)
        ? hasil
        : hasil.data || hasil.cabang || [];

      setDaftarCabang(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Gagal mengambil cabang:", error);
      setErrorCabang(error.message || "Gagal mengambil data cabang.");
    } finally {
      setLoadingCabang(false);
    }
  }, []);

  useEffect(() => {
    ambilCabang();
  }, [ambilCabang]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((dataSebelumnya) => ({
      ...dataSebelumnya,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    const semuaTerisi = Object.values(formData).every(
      (value) => typeof value === "string" && value.trim() !== ""
    );

    if (!semuaTerisi) {
      tampilkanNotifikasi(
        "warning",
        "Semua kolom wajib diisi sebelum mengirim pendaftaran."
      );
      return;
    }

    const cabangDipilih = daftarCabang.find(
      (item) =>
        String(item.id || item.cabang_id) === String(formData.cabangId)
    );

    if (!cabangDipilih) {
      tampilkanNotifikasi(
        "warning",
        "Silakan pilih cabang Rumah Tahfidz terlebih dahulu."
      );
      return;
    }

    try {
      setLoading(true);

      const token = ambilToken();

      if (!token) {
        tampilkanNotifikasi(
          "error",
          "Sesi login tidak ditemukan. Silakan login kembali."
        );
        return;
      }

      const response = await fetch(`${API_URL}/api/pendaftaran-santri`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          namaSantri: formData.namaSantri.trim(),
          tempatLahir: formData.tempatLahir.trim(),
          tanggalLahir: formData.tanggalLahir,
          sekolah: formData.sekolah.trim(),
          cabangId: formData.cabangId,
          namaCabang:
            cabangDipilih.nama ||
            cabangDipilih.nama_cabang ||
            cabangDipilih.namaCabang ||
            "",
          namaAyah: formData.namaAyah.trim(),
          namaIbu: formData.namaIbu.trim(),
          nomorHandphone: formData.nomorHandphone.trim(),
          alamatTempatTinggal: formData.alamatTempatTinggal.trim(),
        }),
      });

      const hasil = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          hasil.error || hasil.message || "Pendaftaran gagal dikirim."
        );
      }

      setFormData(dataKosong);

      tampilkanNotifikasi(
        "success",
        hasil.message ||
          "Pendaftaran berhasil dikirim dan menunggu verifikasi Admin."
      );
    } catch (error) {
      console.error("Gagal mengirim pendaftaran:", error);

      tampilkanNotifikasi(
        "error",
        error.message || "Terjadi kesalahan saat mengirim pendaftaran."
      );
    } finally {
      setLoading(false);
    }
  };

  const renderFields = (fields) =>
    fields.map(({ name, label, ...props }) => (
      <Box
        key={name}
        sx={{
          minWidth: 0,
          gridColumn: props.multiline ? "1 / -1" : undefined,
        }}
      >
        <TextField
          name={name}
          label={label}
          type={props.type || "text"}
          value={formData[name]}
          onChange={handleChange}
          required
          fullWidth
          size="small"
          disabled={loading}
          slotProps={{
            inputLabel:
              props.type === "date" ? { shrink: true } : undefined,
            htmlInput: props.inputProps,
          }}
          multiline={props.multiline}
          minRows={props.minRows}
        />
      </Box>
    ));

  const getNamaCabang = (cabang) =>
    cabang.nama ||
    cabang.nama_cabang ||
    cabang.namaCabang ||
    "Cabang tanpa nama";

  const getIdCabang = (cabang) =>
    cabang.id || cabang.cabang_id;

  return (
    <LayoutWalisantri pengguna={pengguna} onLogout={onLogout}>
      <Stack
        spacing={3}
        sx={{
          width: "100%",
          maxWidth: 1050,
          mx: "auto",
          pb: 4,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3.5 },
            borderRadius: 3,
            color: "primary.contrastText",
            background:
              "linear-gradient(135deg, #1D4F2C 0%, #2E6F40 62%, #4E8F5E 100%)",
            position: "relative",
            overflow: "hidden",
            "&::after": {
              content: '""',
              position: "absolute",
              width: 180,
              height: 180,
              right: -70,
              top: -85,
              borderRadius: "50%",
              bgcolor: "rgba(255,255,255,0.08)",
            },
          }}
        >
          <Stack spacing={1} sx={{ position: "relative", zIndex: 1 }}>
            <Typography
              variant="overline"
              sx={{ color: "#D7F0D9", fontWeight: 800, letterSpacing: "0.12em" }}
            >
              Pendaftaran Wali Santri
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              Form Pendaftaran Santri Baru
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "rgba(255,255,255,0.82)", maxWidth: 620 }}
            >
              Isi data dengan teliti. Setelah dikirim, Admin akan memeriksa
              pendaftaran sebelum santri diaktifkan di sistem.
            </Typography>
          </Stack>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5 },
            borderRadius: 2.5,
            border: 1,
            borderColor: "info.light",
            bgcolor: "info.light",
          }}
        >
          <Stack direction="row" spacing={1.25} alignItems="flex-start">
            <InfoOutlined sx={{ color: "info.dark", mt: 0.15 }} />
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                Alur pendaftaran
              </Typography>
              <Typography variant="body2">
                Daftarkan santri - Admin melakukan verifikasi - Santri aktif
                dan fitur wali santri dapat digunakan.
              </Typography>
            </Box>
          </Stack>
        </Paper>

        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
            Lengkapi Data Santri
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Gunakan data sesuai dokumen resmi agar proses verifikasi berjalan
            lancar.
          </Typography>
        </Box>

        <Card
          sx={{
            borderRadius: `${theme.shape.borderRadius + 8}px`,
          }}
        >
          <CardContent
            sx={{
              p: { xs: 2.5, sm: 3.5 },
              "&:last-child": {
                pb: { xs: 2.5, sm: 3.5 },
              },
            }}
          >
            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2.25}>
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <ChildCareOutlined color="primary" />
                  <Box>
                    <Typography variant="h6" component="h2" fontWeight={700}>
                      Data Santri
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Informasi dasar calon santri
                    </Typography>
                  </Box>
                </Stack>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                    gap: 2,
                  }}
                >
                  {renderFields(kolomSantri)}
                </Box>

                {/* PILIH CABANG */}
                <FormControl
                  fullWidth
                  size="small"
                  required
                  disabled={loading || loadingCabang}
                >
                  <InputLabel id="cabang-label">
                    Pilih Cabang Rumah Tahfidz
                  </InputLabel>

                  <Select
                    labelId="cabang-label"
                    name="cabangId"
                    value={formData.cabangId}
                    label="Pilih Cabang Rumah Tahfidz"
                    onChange={handleChange}
                  >
                    {daftarCabang.map((cabang) => (
                      <MenuItem
                        key={getIdCabang(cabang)}
                        value={String(getIdCabang(cabang))}
                      >
                        {getNamaCabang(cabang)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {loadingCabang && (
                  <Typography variant="caption" color="text.secondary">
                    Memuat daftar cabang...
                  </Typography>
                )}

                {errorCabang && (
                  <Alert
                    severity="error"
                    action={
                      <Button
                        color="inherit"
                        size="small"
                        onClick={ambilCabang}
                      >
                        Coba Lagi
                      </Button>
                    }
                  >
                    {errorCabang}
                  </Alert>
                )}

                {!loadingCabang &&
                  !errorCabang &&
                  daftarCabang.length === 0 && (
                    <Alert severity="warning">
                      Belum ada data cabang yang tersedia.
                    </Alert>
                  )}

                <Divider sx={{ my: 1 }} />

                {/* DATA WALI SANTRI */}
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <FamilyRestroomOutlined color="primary" />
                  <Box>
                    <Typography variant="h6" component="h2" fontWeight={700}>
                      Data Wali Santri
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Kontak yang dapat dihubungi Admin
                    </Typography>
                  </Box>
                </Stack>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                    gap: 2,
                  }}
                >
                  {renderFields(kolomWali)}
                </Box>
              </Stack>

              <Divider sx={{ my: 3 }} />

              <Stack
                direction={{ xs: "column-reverse", sm: "row" }}
                spacing={1.5}
                sx={{ justifyContent: "space-between" }}
              >
                <Button
                  variant="outlined"
                  startIcon={<ArrowBack />}
                  onClick={() => navigate("/walisantri/dashboard")}
                  disabled={loading}
                  sx={{ minWidth: 160 }}
                >
                  Kembali
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveOutlined />}
                  disabled={loading || loadingCabang || daftarCabang.length === 0}
                  sx={{ minWidth: 190 }}
                >
                  {loading ? "Menyimpan..." : "Simpan Data Santri"}
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Stack>

      {/* NOTIFIKASI */}
      <Snackbar
        open={notifikasi.open}
        autoHideDuration={6000}
        onClose={() =>
          setNotifikasi((status) => ({
            ...status,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={notifikasi.severity}
          variant="filled"
          icon={
            notifikasi.severity === "success" ? (
              <CheckCircleRounded />
            ) : undefined
          }
          onClose={() =>
            setNotifikasi((status) => ({
              ...status,
              open: false,
            }))
          }
          sx={{ width: "100%" }}
        >
          {notifikasi.message}
        </Alert>
      </Snackbar>
    </LayoutWalisantri>
  );
}
