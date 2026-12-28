import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  ArrowForwardRounded,
  CheckCircleOutlineRounded,
  InfoOutlined,
  PersonAddAlt1Outlined,
  WarningAmberRounded,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ambilToken = () =>
  localStorage.getItem("token") ||
  sessionStorage.getItem("token") ||
  localStorage.getItem("accessToken");

export default function WaliRegistrationStatusBanner({
  pengguna,
  onStatusChange,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState("loading");

  const ubahStatus = useCallback((statusBerikutnya) => {
    setStatus(statusBerikutnya);
    onStatusChange?.(statusBerikutnya);
  }, [onStatusChange]);

  useEffect(() => {
    const controller = new AbortController();

    async function cekPendaftaran() {
      try {
        const token = ambilToken();

        if (!token) {
          ubahStatus("error");
          return;
        }

        const response = await fetch(
          `${API_URL}/api/pendaftaran-santri/saya`,
          {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          },
        );

        const hasil = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(hasil.error || "Gagal memeriksa status pendaftaran.");
        }

        const pendaftaran = Array.isArray(hasil)
          ? hasil
          : hasil.data || hasil.pendaftaran || hasil.riwayat || [];
        const pendaftaranTerbaru = pendaftaran[0];
        const statusTerbaru = String(pendaftaranTerbaru?.status || "")
          .trim()
          .toLowerCase()
          .replace(/\s+/g, " ");

        if (
          ["menunggu", "waiting list", "menunggu verifikasi"].includes(
            statusTerbaru,
          )
        ) {
          ubahStatus("menunggu");
        } else if (statusTerbaru === "ditolak") {
          ubahStatus("ditolak");
        } else if (["diterima", "disetujui"].includes(statusTerbaru)) {
          ubahStatus(pengguna?.santriId ? "aktif" : "sinkronisasi");
        } else if (pengguna?.santriId) {
          const santriResponse = await fetch(`${API_URL}/api/santri`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          });
          const daftarSantri = await santriResponse.json().catch(() => []);
          const dataSantri = Array.isArray(daftarSantri)
            ? daftarSantri
            : daftarSantri.data || [];
          const santriTerhubung = dataSantri.find(
            (santri) => String(santri.id) === String(pengguna.santriId),
          );
          const statusSantri = String(santriTerhubung?.status || "")
            .trim()
            .toLowerCase();

          ubahStatus(statusSantri === "waiting list" ? "menunggu" : "aktif");
        } else {
          ubahStatus("belum");
        }
      } catch (error) {
        if (error.name !== "AbortError") ubahStatus("error");
      }
    }

    cekPendaftaran();
    return () => controller.abort();
  }, [pengguna?.santriId, ubahStatus]);

  if (
    status === "loading" ||
    status === "aktif" ||
    (location.pathname === "/walisantri/pendaftaran" &&
      !["menunggu", "sinkronisasi"].includes(status))
  ) {
    return null;
  }

  const konfigurasi = {
    belum: {
      tone: "warning",
      icon: <WarningAmberRounded />,
      title: "Santri belum terdaftar",
      message:
        "Akun Anda belum memiliki pendaftaran santri. Daftarkan santri terlebih dahulu agar fitur absensi, perkembangan belajar, raport, dan pembayaran dapat digunakan.",
      label: "Daftarkan Santri",
      tujuan: "/walisantri/pendaftaran",
    },
    menunggu: {
      tone: "info",
      icon: <InfoOutlined />,
      title: "Pendaftaran sedang diperiksa",
      message:
        "Data santri sudah dikirim dan sedang menunggu verifikasi Admin. Fitur santri akan aktif setelah pendaftaran disetujui.",
      label: "Lihat Riwayat",
      tujuan: "/walisantri/riwayat-pendaftaran",
    },
    ditolak: {
      tone: "error",
      icon: <WarningAmberRounded />,
      title: "Pendaftaran perlu diperbaiki",
      message:
        "Pendaftaran terakhir belum dapat diterima. Silakan cek riwayat atau kirim data santri kembali.",
      label: "Buka Pendaftaran",
      tujuan: "/walisantri/pendaftaran",
    },
    sinkronisasi: {
      tone: "success",
      icon: <CheckCircleOutlineRounded />,
      title: "Pendaftaran sudah diterima",
      message:
        "Data santri sudah diterima. Silakan login ulang agar seluruh fitur wali santri terbuka.",
      label: "Buka Beranda",
      tujuan: "/walisantri/dashboard",
    },
    error: {
      tone: "error",
      icon: <WarningAmberRounded />,
      title: "Status pendaftaran belum dapat dimuat",
      message:
        "Sistem belum dapat memeriksa status pendaftaran. Silakan buka pendaftaran santri atau coba lagi setelah koneksi tersedia.",
      label: "Buka Pendaftaran",
      tujuan: "/walisantri/pendaftaran",
    },
  }[status] || {
    tone: "error",
    icon: <WarningAmberRounded />,
    title: "Status pendaftaran tidak dikenali",
    message: "Silakan buka halaman pendaftaran santri untuk melanjutkan.",
    label: "Buka Pendaftaran",
    tujuan: "/walisantri/pendaftaran",
  };

  const statusFlow =
    status === "belum"
      ? [
          "Belum mendaftar",
          "Menunggu verifikasi Admin",
          "Fitur wali santri aktif",
        ]
      : [
          "Data pendaftaran dikirim",
          "Menunggu verifikasi Admin",
          "Fitur wali santri aktif",
        ];
  const flowActiveStep = status === "belum" ? 0 : status === "sinkronisasi" ? 2 : 1;

  return (
    <Paper
      role="status"
      elevation={0}
      sx={{
        mb: { xs: 2, md: 2.5 },
        p: {
          xs: ["belum", "menunggu"].includes(status) ? 2.75 : 2.25,
          sm: ["belum", "menunggu"].includes(status) ? 3.5 : 3,
          md: ["belum", "menunggu"].includes(status) ? 4 : 3.5,
        },
        border: 1,
        borderColor: `${konfigurasi.tone}.main`,
        bgcolor: `${konfigurasi.tone}.light`,
        borderRadius: 2.5,
        boxShadow: ["belum", "menunggu"].includes(status) ? 2 : 0,
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        alignItems={{ xs: "flex-start", sm: "center" }}
      >
        <Box
          sx={{
            display: "grid",
            placeItems: "center",
            width: 40,
            height: 40,
            flexShrink: 0,
            borderRadius: 1.5,
            color: `${konfigurasi.tone}.dark`,
            bgcolor: "rgba(255,255,255,0.7)",
          ...(status === "menunggu" && {
            animation: "waliStatusPulse 1.8s ease-in-out infinite",
            "@media (prefers-reduced-motion: reduce)": {
              animation: "none",
            },
          }),
          }}
          aria-hidden="true"
        >
          {konfigurasi.icon}
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant={["belum", "menunggu"].includes(status) ? "h5" : "subtitle2"}
            sx={{ fontWeight: 800 }}
          >
            {konfigurasi.title}
          </Typography>
          <Typography
            variant={["belum", "menunggu"].includes(status) ? "body1" : "body2"}
            sx={{ mt: 0.5 }}
          >
            {konfigurasi.message}
          </Typography>
        </Box>

        <Button
          variant={status === "belum" ? "contained" : "outlined"}
          color={konfigurasi.tone}
          size="small"
          startIcon={status === "belum" ? <PersonAddAlt1Outlined /> : undefined}
          endIcon={status !== "belum" ? <ArrowForwardRounded /> : undefined}
          onClick={() => navigate(konfigurasi.tujuan)}
          sx={{
            flexShrink: 0,
            minHeight: 48,
            px: status === "belum" ? 2.25 : 1.5,
            whiteSpace: "nowrap",
            ...(status === "belum" && {
              bgcolor: "warning.dark",
              color: "common.white",
              fontWeight: 800,
              boxShadow: 2,
              "&:hover": {
                bgcolor: "warning.main",
                boxShadow: 4,
              },
            }),
          }}
        >
          {konfigurasi.label}
        </Button>
      </Stack>

      {["belum", "menunggu", "sinkronisasi"].includes(status) && (
        <Box
          sx={{
            mt: 3,
            pt: 2.5,
            borderTop: 1,
            borderColor: "divider",
            overflowX: "auto",
          }}
        >
          <Stepper
            activeStep={status === "belum" ? 0 : flowActiveStep}
            alternativeLabel
            sx={{ minWidth: 560 }}
          >
            {statusFlow.map((label, index) => (
              <Step key={label} completed={index < flowActiveStep}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>
      )}

      <style>{`
        @keyframes waliStatusPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.08); opacity: 0.78; }
        }
      `}</style>
    </Paper>
  );
}
