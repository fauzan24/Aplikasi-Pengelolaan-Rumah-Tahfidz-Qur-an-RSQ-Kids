import { useState } from "react";
import { CssBaseline } from "@mui/material";

import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

// LANDING PAGE
import LandingPage from "./pages/landing/LandingPage";

// AUTH
import Login from "./pages/auth/Login";

// ADMIN
import DashboardAdmin from "./pages/admin/DashboardAdmin";
import AbsensiSantri from "./pages/admin/AbsensiSantri";
import DataSantri from "./pages/admin/DataSantri";
import DataPengajar from "./pages/admin/DataPengajar";
import DaftarKelas from "./pages/admin/DaftarKelas";
import DetailKelas from "./pages/admin/DetailKelas";
import KelolaCabang from "./pages/admin/KelolaCabang";
import KelolaAkun from "./pages/admin/KelolaAkun";
import DetailAkun from "./pages/admin/DetailAkun";
import PembayaranSPP from "./pages/admin/PembayaranSPP";
import VerifikasiPembayaranSPP from "./pages/admin/VerifikasiPembayaranSPP";
import RaportAdmin from "./pages/admin/RaportAdmin";
import ProfilAdmin from "./pages/admin/ProfilAdmin";
import PengaturanAkademik from "./pages/admin/PengaturanAkademik";
import LayoutAdmin from "./components/admin/LayoutAdmin";

// PENGAJAR
import DashboardPengajar from "./pages/pengajar/DashboardPengajar";
import KelasDiampu from "./pages/pengajar/KelasDiampu";
import AbsensiPengajar from "./pages/pengajar/AbsensiPengajar";
import InputNilai from "./pages/pengajar/InputNilai";
import ProgresBelajar from "./pages/pengajar/ProgresBelajar";
import DetailProgresBelajar from "./pages/pengajar/DetailProgresBelajar";
import RaportPengajar from "./pages/pengajar/RaportPengajar";
import ProfilPengajar from "./pages/pengajar/ProfilPengajar";

// WALI SANTRI
import DashboardWalisantri from "./pages/walisantri/DashboardWalisantri";
import PendaftaranWalisantri from "./pages/walisantri/PendaftaranWalisantri";
import RiwayatPendaftaranWalisantri from "./pages/walisantri/RiwayatPendaftaranWalisantri";
import ProgresBelajarWalisantri from "./pages/walisantri/ProgresBelajarWalisantri";
import PembayaranSPPWalisantri from "./pages/walisantri/PembayaranSPPWalisantri";
import RaportWalisantri from "./pages/walisantri/RaportWalisantri";
import RiwayatAbsensiWalisantri from "./pages/walisantri/RiwayatAbsensiWalisantri";
import ProfilWalisantri from "./pages/walisantri/ProfilWalisantri";

// HALAMAN AWAL BERDASARKAN ROLE
const halamanAwal = {
  admin: "/admin/dashboard",
  pengajar: "/pengajar/dashboard",
  walisantri: "/walisantri/dashboard",
};

const halamanAwalPengguna = (akun) =>
  akun?.role === "walisantri" && !akun.santriId
    ? "/walisantri/pendaftaran"
    : halamanAwal[akun?.role] ?? "/login";

// DAFTAR MENU NAVIGASI
const ruteMenu = {
  admin: {
    Beranda: "/admin/dashboard",
    "Data Santri": "/admin/data-santri",
    "Kelola Cabang": "/admin/kelola-cabang",
    "Kelola Akun": "/admin/kelola-akun",
    "Data Pengajar": "/admin/data-pengajar",
    "Daftar Kelas": "/admin/daftar-kelas",
    "Absensi Santri": "/admin/absensi",
    "Input Nilai": "/admin/input-nilai",
    "Progres Belajar": "/admin/progres-belajar",
    "Pembayaran SPP": "/admin/pembayaran-spp",
    "Verifikasi Pembayaran SPP": "/admin/verifikasi-pembayaran-spp",
    Raport: "/admin/raport",
    "Profil Admin": "/admin/profil",
    Pengaturan: "/admin/pengaturan",
  },

  pengajar: {
    Dashboard: "/pengajar/dashboard",
    "Kelas Diampu": "/pengajar/kelas-diampu",
    Absensi: "/pengajar/absensi",
    "Input Nilai": "/pengajar/input-nilai",
    "Progres Belajar": "/pengajar/progres-belajar",
    "Raport Santri": "/pengajar/raport-santri",
    "Profil Pengajar": "/pengajar/profil",
  },

  walisantri: {
    Dashboard: "/walisantri/dashboard",
    "Pendaftaran Baru": "/walisantri/pendaftaran",
    "Riwayat Pendaftaran": "/walisantri/riwayat-pendaftaran",
    "Riwayat Absensi": "/walisantri/riwayat-absensi",
    "Perkembangan Belajar": "/walisantri/progres-belajar",
    "Pembayaran SPP": "/walisantri/pembayaran-spp",
    Raport: "/walisantri/raport",
    "Profil Wali Santri": "/walisantri/profil",
  },
};

// PROTEKSI HALAMAN BERDASARKAN ROLE
function RequireRole({ pengguna, role }) {
  if (!pengguna) {
    return <Navigate to="/login" replace />;
  }

  if (pengguna.role !== role) {
    return (
      <Navigate
        to={halamanAwal[pengguna.role] ?? "/login"}
        replace
      />
    );
  }

  return <Outlet />;
}

function App() {
  // DATA PENGGUNA
  const [pengguna, setPengguna] = useState(() => {
    try {
      const dataTersimpan =
        localStorage.getItem("pengguna") ||
        sessionStorage.getItem("pengguna");

      return dataTersimpan ? JSON.parse(dataTersimpan) : null;
    } catch {
      return null;
    }
  });

  const navigate = useNavigate();

  // LOGIN
  const handleLogin = (akun) => {
    const tokenTersimpan = localStorage.getItem("token");

    if (tokenTersimpan) {
      localStorage.setItem("pengguna", JSON.stringify(akun));
      sessionStorage.removeItem("pengguna");
    } else {
      sessionStorage.setItem("pengguna", JSON.stringify(akun));
      localStorage.removeItem("pengguna");
    }

    setPengguna(akun);

    navigate(halamanAwalPengguna(akun), {
      replace: true,
    });
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("pengguna");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("pengguna");

    setPengguna(null);
    navigate("/login", { replace: true });
  };

  // NAVIGASI MENU
  const handleMenuNavigate = (label) => {
    const tujuan = ruteMenu[pengguna?.role]?.[label];

    if (tujuan) {
      navigate(tujuan);
    }
  };

  const pageProps = {
    pengguna,
    onNavigate: handleMenuNavigate,
    onLogout: handleLogout,
  };

  return (
    <>
      <CssBaseline />

      <Routes>
        {/* LANDING PAGE */}
        <Route path="/" element={<LandingPage />} />

        {/* LOGIN */}
        <Route
          path="/login"
          element={
            pengguna ? (
              <Navigate
                to={halamanAwalPengguna(pengguna)}
                replace
              />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />

        {/* ADMIN */}
        <Route
          path="/admin"
          element={<RequireRole pengguna={pengguna} role="admin" />}
        >
          <Route index element={<Navigate to="dashboard" replace />} />

          <Route
            path="dashboard"
            element={<DashboardAdmin {...pageProps} />}
          />

          <Route
            path="absensi"
            element={<AbsensiSantri {...pageProps} />}
          />

          <Route
            path="data-santri"
            element={<DataSantri {...pageProps} />}
          />

          <Route
            path="kelola-cabang"
            element={<KelolaCabang {...pageProps} />}
          />
          <Route
            path="kelola-akun"
            element={<KelolaAkun {...pageProps} />}
          />
          <Route
            path="kelola-akun/:userId"
            element={<DetailAkun {...pageProps} />}
          />

          <Route
            path="kelola-cabang/:cabangId"
            element={<DaftarKelas {...pageProps} />}
          />

          <Route
            path="data-pengajar"
            element={<DataPengajar {...pageProps} />}
          />

          <Route
            path="daftar-kelas"
            element={<DaftarKelas {...pageProps} />}
          />
          <Route
            path="daftar-kelas/:kelasId"
            element={<DetailKelas {...pageProps} />}
          />

          <Route
            path="input-nilai"
            element={<InputNilai {...pageProps} Layout={LayoutAdmin} />}
          />

          <Route path="progres-belajar">
            <Route
              index
              element={
                <ProgresBelajar
                  {...pageProps}
                  Layout={LayoutAdmin}
                  onDetail={(santri, periode) =>
                    navigate(
                      `/admin/progres-belajar/${encodeURIComponent(santri.id)}?${new URLSearchParams(periode)}`
                    )
                  }
                />
              }
            />

            <Route
              path=":santriId"
              element={
                <DetailProgresBelajar
                  {...pageProps}
                  Layout={LayoutAdmin}
                />
              }
            />
          </Route>

          <Route
            path="pembayaran-spp"
            element={<PembayaranSPP {...pageProps} />}
          />

          <Route
            path="pembayaran-spp/:santriId"
            element={<PembayaranSPP {...pageProps} />}
          />

          {/* VERIFIKASI PEMBAYARAN SPP */}
          <Route
            path="verifikasi-pembayaran-spp"
            element={<VerifikasiPembayaranSPP {...pageProps} />}
          />

          <Route
            path="raport"
            element={<RaportAdmin {...pageProps} />}
          />

          <Route
            path="profil"
            element={<ProfilAdmin {...pageProps} />}
          />

          <Route
            path="pengaturan"
            element={<PengaturanAkademik {...pageProps} />}
          />
        </Route>

        {/* PENGAJAR */}
        <Route
          path="/pengajar"
          element={<RequireRole pengguna={pengguna} role="pengajar" />}
        >
          <Route index element={<Navigate to="dashboard" replace />} />

          <Route
            path="dashboard"
            element={<DashboardPengajar {...pageProps} />}
          />

          <Route
            path="kelas-diampu"
            element={<KelasDiampu {...pageProps} />}
          />

          <Route
            path="absensi"
            element={<AbsensiPengajar {...pageProps} />}
          />

          <Route
            path="input-nilai"
            element={<InputNilai {...pageProps} />}
          />

          <Route path="progres-belajar">
            <Route
              index
              element={
                <ProgresBelajar
                  {...pageProps}
                  onDetail={(santri, periode) =>
                    navigate(
                      `/pengajar/progres-belajar/${encodeURIComponent(santri.id)}?${new URLSearchParams(periode)}`
                    )
                  }
                />
              }
            />

            <Route
              path=":santriId"
              element={<DetailProgresBelajar {...pageProps} />}
            />
          </Route>

          <Route
            path="raport-santri"
            element={<RaportPengajar {...pageProps} />}
          />

          <Route
            path="profil"
            element={<ProfilPengajar {...pageProps} />}
          />
        </Route>

        {/* WALI SANTRI */}
        <Route
          path="/walisantri"
          element={<RequireRole pengguna={pengguna} role="walisantri" />}
        >
          <Route index element={<Navigate to="dashboard" replace />} />

          <Route
            path="dashboard"
            element={<DashboardWalisantri {...pageProps} />}
          />

          <Route
            path="pendaftaran"
            element={<PendaftaranWalisantri {...pageProps} />}
          />

          <Route
            path="riwayat-pendaftaran"
            element={<RiwayatPendaftaranWalisantri {...pageProps} />}
          />

          <Route
            path="riwayat-absensi"
            element={<RiwayatAbsensiWalisantri {...pageProps} />}
          />

          <Route
            path="progres-belajar"
            element={<ProgresBelajarWalisantri {...pageProps} />}
          />

          <Route
            path="pembayaran-spp"
            element={<PembayaranSPPWalisantri {...pageProps} />}
          />

          <Route
            path="raport"
            element={<RaportWalisantri {...pageProps} />}
          />

          <Route
            path="profil"
            element={<ProfilWalisantri {...pageProps} />}
          />
        </Route>

        {/* RUTE TIDAK DITEMUKAN */}
        <Route
          path="*"
          element={
            <Navigate
              to={halamanAwalPengguna(pengguna) === "/login" ? "/" : halamanAwalPengguna(pengguna)}
              replace
            />
          }
        />
      </Routes>
    </>
  );
}

export default App;
