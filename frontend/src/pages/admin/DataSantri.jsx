
import { useCallback, useEffect, useState } from "react";
import {
  Add,
  Delete,
  EditOutlined,
  Search,
  Clear,
  PeopleAltOutlined,
  WbSunnyOutlined,
  NightsStayOutlined,
  HourglassEmptyRounded,
  CheckCircle,
} from "@mui/icons-material";

import {
  Alert,
  Avatar,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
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
  createFilterOptions,
} from "@mui/material";

import LayoutAdmin from "../../components/admin/LayoutAdmin";
import PaginasiTabel, { usePaginasi } from "../../components/PaginasiTabel";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";
import { getCabang } from "../../api/cabang";
import {
  createSantri,
  deleteSantri,
  getSantri,
  updateSantri,
} from "../../api/santri";
import {
  getPendaftaranSantri,
  terimaPendaftaranSantri,
} from "../../api/pendaftaranSantri";
import { useKelasCabang } from "../../hooks/useKelasCabang";
import { cocokKelasSantri } from "../../utils/kelasFilter";
import { getUsers } from "../../api/users";

// =====================================================
// FORM KOSONG
// =====================================================

const buatFormKosong = () => ({
  nama: "",
  tempatLahir: "",
  tanggalLahir: "",
  sekolah: "",
  kelasId: "",
  status: "Aktif",
  namaAyah: "",
  namaIbu: "",
  kontak: "",
  alamat: "",
  cabangId: "",
  walisantriId: "",
});

const filterAkunWali = createFilterOptions({
  stringify: (akun) =>
    [akun.nama, akun.id, akun.username, akun.kontak]
      .filter(Boolean)
      .join(" "),
});

// =====================================================
// FORMAT TANGGAL
// =====================================================

const formatTanggalLahir = (tanggal) => {
  if (!tanggal) return "-";

  const [tahun, bulan, hari] = String(tanggal).split("-");

  return tahun && bulan && hari
    ? `${hari}/${bulan}/${tahun}`
    : tanggal;
};

const formatTanggalDaftar = (tanggal) => {
  if (!tanggal) return "-";

  const hasil = new Date(tanggal);

  if (Number.isNaN(hasil.getTime())) return "-";

  return hasil.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

// =====================================================
// VALIDASI FIELD
// =====================================================

const getFieldError = (field, value) => {
  if (!value) {
    return field === "kelasId"
      ? "Pilih kelas terlebih dahulu."
      : "Data wajib diisi.";
  }

  const namaFields = {
    nama: "Nama santri",
    namaAyah: "Nama ayah",
    namaIbu: "Nama ibu",
  };

  if (namaFields[field] && /\p{N}/u.test(value)) {
    return `${namaFields[field]} tidak boleh mengandung angka.`;
  }

  if (field === "kontak" && /\p{L}/u.test(value)) {
    return "Nomor telepon tidak boleh mengandung huruf.";
  }

  return "";
};

// =====================================================
// FUNGSI PEMBANTU ANTI-DUPLIKAT
// =====================================================

const normalisasiTeks = (nilai) =>
  String(nilai || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const pendaftaranSudahMenjadiSantri = (
  pendaftaran,
  dataSantri
) => {
  return dataSantri.some((santri) => {
    // Cocokkan berdasarkan ID pendaftaran jika tersedia
    const idPendaftaranSantri =
      santri.idPendaftaran ?? santri.pendaftaranId;

    if (
      idPendaftaranSantri !== null &&
      idPendaftaranSantri !== undefined &&
      String(idPendaftaranSantri) === String(pendaftaran.id)
    ) {
      return true;
    }

    // Cocokkan berdasarkan nama, nomor HP, dan cabang
    const namaSama =
      normalisasiTeks(santri.nama) ===
      normalisasiTeks(pendaftaran.namaSantri);

    const nomorSantri = normalisasiTeks(
      santri.kontak || santri.nomorHandphone
    );

    const nomorPendaftaran = normalisasiTeks(
      pendaftaran.nomorHandphone
    );

    const nomorSama =
      nomorSantri !== "" &&
      nomorPendaftaran !== "" &&
      nomorSantri === nomorPendaftaran;

    const cabangSama =
      !santri.cabangId ||
      !pendaftaran.cabangId ||
      String(santri.cabangId) === String(pendaftaran.cabangId);

    return namaSama && nomorSama && cabangSama;
  });
};

// =====================================================
// HALAMAN DATA SANTRI
// =====================================================

export default function DataSantri({ onNavigate, onLogout }) {
  const { periode, loading: periodeLoading } = usePeriodeAkademik();

  // -----------------------------------------------------
  // STATE DATA
  // -----------------------------------------------------

  const [dataSantri, setDataSantri] = useState([]);
  const [dataCabang, setDataCabang] = useState([]);
  const [dataPendaftaran, setDataPendaftaran] = useState([]);
  const [dataWali, setDataWali] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingPendaftaran, setLoadingPendaftaran] = useState(true);
  const [cabangLoading, setCabangLoading] = useState(true);

  const [loadError, setLoadError] = useState("");
  const [errorPendaftaran, setErrorPendaftaran] = useState("");
  const [cabangError, setCabangError] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [verifikasiLoading, setVerifikasiLoading] = useState(false);

  // -----------------------------------------------------
  // STATE FILTER
  // -----------------------------------------------------

  const [keyword, setKeyword] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [filterCabang, setFilterCabang] = useState("Semua");

  // -----------------------------------------------------
  // DATA KELAS
  // -----------------------------------------------------

  const {
    dataKelas,
    kelasTersedia,
    opsiFilterKelas,
    filterKelas,
    setFilterKelas,
    loading: kelasLoading,
    error: kelasError,
    muatUlang: muatDataKelas,
  } = useKelasCabang(filterCabang);

  // -----------------------------------------------------
  // STATE DIALOG
  // -----------------------------------------------------

  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [dialogHapusTerbuka, setDialogHapusTerbuka] = useState(false);
  const [dialogVerifikasiTerbuka, setDialogVerifikasiTerbuka] =
    useState(false);

  const [pendaftaranDiproses, setPendaftaranDiproses] = useState(null);
  const [kelasIdVerifikasi, setKelasIdVerifikasi] = useState("");

  // -----------------------------------------------------
  // STATE FORM
  // -----------------------------------------------------

  const [form, setForm] = useState(buatFormKosong);
  const [formErrors, setFormErrors] = useState({});
  const [idDiedit, setIdDiedit] = useState(null);
  const [santriDihapus, setSantriDihapus] = useState(null);

  // -----------------------------------------------------
  // STATE NOTIFIKASI
  // -----------------------------------------------------

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // =====================================================
  // MEMUAT DATA SANTRI
  // =====================================================

  const muatDataSantri = useCallback(async (signal) => {
    setLoading(true);
    setLoadError("");

    try {
      const hasil = await getSantri(signal);

      setDataSantri(Array.isArray(hasil) ? hasil : []);
    } catch (error) {
      if (error.name !== "AbortError") {
        setLoadError(error.message || "Data santri gagal dimuat.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // =====================================================
  // MEMUAT DATA PENDAFTARAN
  // =====================================================

  const muatDataPendaftaran = useCallback(async (signal) => {
    setLoadingPendaftaran(true);
    setErrorPendaftaran("");

    try {
      const hasil = await getPendaftaranSantri(signal);

      setDataPendaftaran(Array.isArray(hasil) ? hasil : []);
    } catch (error) {
      if (error.name !== "AbortError") {
        setErrorPendaftaran(
          error.message || "Data pendaftaran santri gagal dimuat."
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoadingPendaftaran(false);
      }
    }
  }, []);

  // =====================================================
  // MEMUAT DATA CABANG
  // =====================================================

  const muatDataCabang = useCallback(async (signal) => {
    setCabangLoading(true);
    setCabangError("");

    try {
      const hasil = await getCabang(signal);

      setDataCabang(Array.isArray(hasil) ? hasil : []);
    } catch (error) {
      if (error.name !== "AbortError") {
        setCabangError(error.message || "Daftar cabang gagal dimuat.");
      }
    } finally {
      if (!signal?.aborted) {
        setCabangLoading(false);
      }
    }
  }, []);

  // =====================================================
  // EFFECT MEMUAT DATA
  // =====================================================

  useEffect(() => {
    const controller = new AbortController();

    void muatDataSantri(controller.signal);

    return () => controller.abort();
  }, [muatDataSantri]);

  useEffect(() => {
    const controller = new AbortController();

    void muatDataPendaftaran(controller.signal);

    return () => controller.abort();
  }, [muatDataPendaftaran]);

  useEffect(() => {
    const controller = new AbortController();

    void muatDataCabang(controller.signal);

    return () => controller.abort();
  }, [muatDataCabang]);

  useEffect(() => {
    const controller = new AbortController();

    getUsers(controller.signal)
      .then((hasil) => {
        setDataWali(
          (Array.isArray(hasil) ? hasil : []).filter(
            (akun) => akun.role === "walisantri" && akun.walisantriId,
          ),
        );
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setToast({
            open: true,
            message: error.message || "Daftar akun wali gagal dimuat.",
            severity: "error",
          });
        }
      });

    return () => controller.abort();
  }, []);

  // =====================================================
  // DATA RINGKAS
  // =====================================================

  const totalSantri = dataSantri.length;

  const santriPagi = dataSantri.filter(
    (santri) => santri.kelas === "Pagi"
  ).length;

  const santriSore = dataSantri.filter(
    (santri) => santri.kelas === "Sore"
  ).length;

  const santriMalam = dataSantri.filter(
    (santri) => santri.kelas === "Malam"
  ).length;

  const jumlahPendaftaranMenunggu = dataPendaftaran.filter(
    (pendaftaran) => pendaftaran.status === "Menunggu"
  ).length;

  const waitingList =
    dataSantri.filter(
      (santri) => santri.status === "Waiting list"
    ).length + jumlahPendaftaranMenunggu;

  const kelasUntukCabang = dataKelas.filter(
    (kelas) => String(kelas.cabangId) === String(form.cabangId)
  );

  const opsiFilterCabang = [
    { id: "Semua", label: "Semua Cabang" },

    ...dataCabang.map((cabang) => ({
      id: String(cabang.id),
      label: cabang.nama,
    })),

    ...(
      dataSantri.some((santri) => !santri.cabangId) ||
      dataPendaftaran.some((pendaftaran) => !pendaftaran.cabangId)
        ? [{ id: "Belum ditentukan", label: "Belum ditentukan" }]
        : []
    ),
  ];

  // =====================================================
  // FILTER DATA SANTRI RESMI
  // =====================================================

  const dataSantriTampil = dataSantri.filter((santri) => {
    const pencarian = keyword.trim().toLowerCase();

    const cocokPencarian =
      String(santri.nama || "").toLowerCase().includes(pencarian) ||
      String(santri.id || "").toLowerCase().includes(pencarian) ||
      String(santri.namaAyah || santri.wali || "")
        .toLowerCase()
        .includes(pencarian) ||
      String(santri.namaIbu || "").toLowerCase().includes(pencarian) ||
      String(santri.cabangNama || "").toLowerCase().includes(pencarian);

    const cocokStatus =
      kategori === "Semua" || santri.status === kategori;

    const cocokCabang =
      filterCabang === "Semua" ||
      (filterCabang === "Belum ditentukan"
        ? !santri.cabangId
        : String(santri.cabangId) === filterCabang);

    const cocokKelas = cocokKelasSantri(
      santri,
      filterKelas,
      kelasTersedia
    );

    return (
      cocokPencarian &&
      cocokStatus &&
      cocokCabang &&
      cocokKelas
    );
  });

  // =====================================================
  // FILTER PENDAFTARAN WALI SANTRI
  // =====================================================

  const pendaftaranTampil = dataPendaftaran.filter((pendaftaran) => {
    const pencarian = keyword.trim().toLowerCase();

    // Hanya pendaftaran yang masih menunggu
    const cocokStatus = pendaftaran.status === "Menunggu";

    // Cek apakah pendaftaran sudah menjadi santri resmi
    const sudahMenjadiSantri = pendaftaranSudahMenjadiSantri(
      pendaftaran,
      dataSantri
    );

    const cocokPencarian = [
      pendaftaran.namaSantri,
      pendaftaran.id,
      pendaftaran.tempatLahir,
      pendaftaran.sekolah,
      pendaftaran.namaCabang,
      pendaftaran.namaAyah,
      pendaftaran.namaIbu,
      pendaftaran.nomorHandphone,
      pendaftaran.alamatTempatTinggal,
    ].some((nilai) =>
      String(nilai || "").toLowerCase().includes(pencarian)
    );

    const cocokCabang =
      filterCabang === "Semua" ||
      (filterCabang === "Belum ditentukan"
        ? !pendaftaran.cabangId
        : String(pendaftaran.cabangId) === filterCabang);

    const cocokKategori =
      kategori === "Semua" || kategori === "Waiting list";

    return (
      cocokStatus &&
      !sudahMenjadiSantri &&
      cocokPencarian &&
      cocokCabang &&
      cocokKategori
    );
  });

  // =====================================================
  // FORMAT PENDAFTARAN UNTUK TABEL
  // =====================================================

  const barisPendaftaran = pendaftaranTampil.map((pendaftaran) => ({
    ...pendaftaran,
    id: pendaftaran.id,
    nama: pendaftaran.namaSantri,
    kelas: "Belum ditentukan",
    kelasNama: "",
    cabangNama: pendaftaran.namaCabang || "Belum ditentukan",
    namaAyah: pendaftaran.namaAyah,
    namaIbu: pendaftaran.namaIbu,
    kontak: pendaftaran.nomorHandphone,
    alamat: pendaftaran.alamatTempatTinggal,
    status: "Menunggu",
    isPendaftaran: true,
  }));

  const dataTampil = [
    ...dataSantriTampil,
    ...barisPendaftaran,
  ];

  const paginasi = usePaginasi(dataTampil);

  // =====================================================
  // FORM TAMBAH SANTRI
  // =====================================================

  const bukaFormTambah = () => {
    setIdDiedit(null);
    setForm(buatFormKosong());
    setFormErrors({});
    setDialogTerbuka(true);

    void muatDataKelas();
  };

  // =====================================================
  // FORM EDIT SANTRI
  // =====================================================

  const bukaFormEdit = (santri) => {
    if (santri.isPendaftaran) return;

    setIdDiedit(santri.id);

    setForm({
      nama: santri.nama || "",
      tempatLahir: santri.tempatLahir || "",
      tanggalLahir: santri.tanggalLahir || "",
      sekolah: santri.sekolah || "",
      kelasId: santri.kelasId ? String(santri.kelasId) : "",
      status: santri.status || "Aktif",
      namaAyah: santri.namaAyah || santri.wali || "",
      namaIbu: santri.namaIbu || "",
      kontak: santri.kontak || "",
      alamat: santri.alamat || "",
      cabangId: santri.cabangId ? String(santri.cabangId) : "",
      walisantriId: santri.walisantriId ? String(santri.walisantriId) : "",
    });

    setFormErrors({});
    setDialogTerbuka(true);

    void muatDataKelas();
  };

  // =====================================================
  // UBAH FIELD FORM
  // =====================================================

  const ubahField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === "cabangId" ? { kelasId: "" } : {}),
    }));

    setFormErrors((current) => {
      const next = { ...current };

      if (current[field]) {
        const error = getFieldError(field, String(value).trim());

        if (error) {
          next[field] = error;
        } else {
          delete next[field];
        }
      }

      if (field === "cabangId") {
        delete next.kelasId;
      }

      return next;
    });
  };

  // =====================================================
  // SIMPAN DATA SANTRI
  // =====================================================

  const simpanSantri = async (event) => {
    event.preventDefault();

    const payload = Object.fromEntries(
      Object.entries(form).map(([field, value]) => [
        field,
        String(value).trim(),
      ])
    );

    const errors = Object.fromEntries(
      Object.entries(payload)
        .filter(([field]) => field !== "walisantriId" || !idDiedit)
        .map(([field, value]) => [
          field,
          getFieldError(field, value),
        ])
        .filter(([, error]) => error)
    );

    setFormErrors(errors);

    if (Object.keys(errors).length > 0) return;

    setSaving(true);

    try {
      if (idDiedit) {
        const hasil = await updateSantri(idDiedit, payload);

        setDataSantri((data) =>
          data.map((santri) =>
            santri.id === idDiedit ? hasil : santri
          )
        );

        setToast({
          open: true,
          message: `Data santri ${payload.nama} berhasil diperbarui.`,
          severity: "success",
        });
      } else {
        const hasil = await createSantri(payload);

        setDataSantri((data) => [...data, hasil]);

        setToast({
          open: true,
          message: `Santri ${payload.nama} berhasil ditambahkan.`,
          severity: "success",
        });
      }

      setDialogTerbuka(false);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Data santri gagal disimpan.",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // HAPUS DATA SANTRI
  // =====================================================

  const hapusSantri = async () => {
    if (!santriDihapus || santriDihapus.isPendaftaran) return;

    setDeleting(true);

    try {
      await deleteSantri(santriDihapus.id);

      setDataSantri((data) =>
        data.filter((santri) => santri.id !== santriDihapus.id)
      );

      setToast({
        open: true,
        message: `Data santri ${santriDihapus.nama} berhasil dihapus.`,
        severity: "info",
      });

      setDialogHapusTerbuka(false);
      setSantriDihapus(null);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Data santri gagal dihapus.",
        severity: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  // =====================================================
  // VERIFIKASI PENDAFTARAN
  // =====================================================

  const bukaVerifikasi = (pendaftaran) => {
    setPendaftaranDiproses(pendaftaran);
    setKelasIdVerifikasi("");
    setDialogVerifikasiTerbuka(true);

    void muatDataKelas();
  };

  const kelasUntukVerifikasi = dataKelas.filter(
    (kelas) =>
      String(kelas.cabangId) ===
      String(pendaftaranDiproses?.cabangId)
  );

  const tutupDialogVerifikasi = () => {
    if (verifikasiLoading) return;

    setDialogVerifikasiTerbuka(false);
    setPendaftaranDiproses(null);
    setKelasIdVerifikasi("");
  };

  const prosesVerifikasi = async () => {
    if (!pendaftaranDiproses || !kelasIdVerifikasi) {
      setToast({
        open: true,
        message: "Pilih kelas terlebih dahulu.",
        severity: "warning",
      });

      return;
    }

    setVerifikasiLoading(true);

    try {
      await terimaPendaftaranSantri(
        pendaftaranDiproses.id,
        kelasIdVerifikasi
      );

      setToast({
        open: true,
        message: `Pendaftaran ${pendaftaranDiproses.namaSantri} berhasil diterima dan ditambahkan sebagai santri resmi.`,
        severity: "success",
      });

      setDialogVerifikasiTerbuka(false);
      setPendaftaranDiproses(null);
      setKelasIdVerifikasi("");

      await Promise.all([
        muatDataSantri(),
        muatDataPendaftaran(),
      ]);
    } catch (error) {
      setToast({
        open: true,
        message: error.message || "Pendaftaran gagal diverifikasi.",
        severity: "error",
      });
    } finally {
      setVerifikasiLoading(false);
    }
  };

  // =====================================================
  // LABEL KELAS
  // =====================================================

  const labelKelas = (santri) => {
    if (santri.isPendaftaran) return "Belum dipilih";

    return santri.kelasNama
      ? `${santri.kelasNama} (${santri.kelasWaktu || santri.kelas})`
      : `Belum dipilih (${santri.kelas || "-"})`;
  };

  // =====================================================
  // TAMPILAN
  // =====================================================

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout}>
      <Stack
        spacing={3}
        sx={{
          width: "100%",
          maxWidth: 1280,
          mx: "auto",
          pb: 4,
        }}
      >
        {/* HEADER */}

        <Box>
          <Typography
            variant="h5"
            sx={{ fontWeight: 800, color: "#1B2A1E" }}
          >
            Data & Manajemen Santri
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Pantau status santri, pembagian kelas, serta kontak wali santri RSQ-Kids.
          </Typography>

          <Typography
            variant="caption"
            sx={{ display: "block", color: "#526756", mt: 0.5 }}
          >
            Data induk seluruh periode · Periode aktif:{" "}
            {periodeLoading
              ? "memuat..."
              : periode
                ? `${periode.tahunAjaran}, Semester ${periode.semester}`
                : "belum tersedia"}
          </Typography>
        </Box>

        {/* INFORMASI CABANG */}

        {cabangError ? (
          <Alert
            severity="error"
            action={
              <Button
                onClick={() => void muatDataCabang()}
                sx={{ minHeight: 44 }}
              >
                Muat ulang
              </Button>
            }
          >
            {cabangError}
          </Alert>
        ) : !cabangLoading && dataCabang.length === 0 ? (
          <Alert
            severity="info"
            action={
              <Button
                onClick={() => onNavigate?.("Kelola Cabang")}
                sx={{ minHeight: 44 }}
              >
                Kelola cabang
              </Button>
            }
          >
            Tambahkan cabang terlebih dahulu sebelum mendaftarkan santri.
          </Alert>
        ) : null}

        {kelasError && (
          <Alert
            severity="error"
            action={
              <Button onClick={muatDataKelas} sx={{ minHeight: 44 }}>
                Muat ulang
              </Button>
            }
          >
            Daftar kelas gagal dimuat: {kelasError}
          </Alert>
        )}

        {/* SUMMARY CARDS */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              md: "repeat(3, minmax(0, 1fr))",
              lg: "repeat(5, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          {[
            {
              label: "Total Terdaftar",
              count: loading ? "..." : loadError ? "-" : totalSantri,
              icon: PeopleAltOutlined,
              color: "#2E6F40",
              bg: "#EBF5ED",
            },
            {
              label: "Kelas Pagi",
              count: loading ? "..." : loadError ? "-" : santriPagi,
              icon: WbSunnyOutlined,
              color: "#D97706",
              bg: "#FEF3C7",
            },
            {
              label: "Kelas Sore",
              count: loading ? "..." : loadError ? "-" : santriSore,
              icon: NightsStayOutlined,
              color: "#2563EB",
              bg: "#EFF6FF",
            },
            {
              label: "Kelas Malam",
              count: loading ? "..." : loadError ? "-" : santriMalam,
              icon: NightsStayOutlined,
              color: "#4F46E5",
              bg: "#EEF2FF",
            },
            {
              label: "Waiting List",
              count:
                loading || loadingPendaftaran
                  ? "..."
                  : loadError || errorPendaftaran
                    ? "-"
                    : waitingList,
              icon: HourglassEmptyRounded,
              color: "#DC2626",
              bg: "#FEE2E2",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <Card
                key={item.label}
                sx={{
                  p: 2,
                  borderRadius: "14px",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
                  },
                }}
              >
                <CardContent
                  sx={{
                    p: 0,
                    "&:last-child": { pb: 0 },
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      width: "100%",
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 600, color: "#6A7D6E" }}
                      >
                        {item.label}
                      </Typography>

                      <Typography
                        variant="h4"
                        sx={{ fontWeight: 800, mt: 1, color: "#1B2A1E" }}
                      >
                        {item.count}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: "10px",
                        backgroundColor: item.bg,
                        color: item.color,
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon sx={{ fontSize: 18 }} />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Box>

        {/* FILTER DAN TABEL */}

        <Paper
          elevation={0}
          sx={{
            borderRadius: "18px",
            border: "1px solid #E5ECE4",
            backgroundColor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          {/* FILTER */}

          <Box
            sx={{
              p: { xs: 2, sm: 2.5 },
              borderBottom: "1px solid #EEF3ED",
            }}
          >
            <Stack spacing={1.5}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "minmax(0, 1fr)",
                    sm: "repeat(2, minmax(0, 1fr))",
                    md: "minmax(220px, 1.5fr) repeat(2, minmax(150px, 1fr)) auto",
                  },
                  gap: 1.5,
                  alignItems: "start",
                }}
              >
                <TextField
                  fullWidth
                  size="small"
                  label="Cari santri atau pendaftar"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="Nama, NIS, atau wali..."
                  sx={{
                    minWidth: 0,
                    gridColumn: { xs: "1 / -1", md: "auto" },
                    "& .MuiInputBase-root": { minHeight: 44 },
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search sx={{ color: "#7A8E7D", fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: keyword && (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            aria-label="Hapus kata kunci pencarian"
                            onClick={() => setKeyword("")}
                            sx={{ minWidth: 44, minHeight: 44 }}
                          >
                            <Clear fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Kelas"
                  value={filterKelas}
                  onChange={(event) => setFilterKelas(event.target.value)}
                  disabled={kelasLoading || Boolean(kelasError)}
                  helperText={kelasLoading ? "Memuat kelas..." : ""}
                  sx={{
                    minWidth: 0,
                    "& .MuiInputBase-root": { minHeight: 44 },
                  }}
                >
                  <MenuItem value="Semua">Semua Kelas</MenuItem>

                  {opsiFilterKelas.map((opsi) => (
                    <MenuItem key={opsi.value} value={opsi.value}>
                      {opsi.label}
                    </MenuItem>
                  ))}

                  {!opsiFilterKelas.length && !kelasLoading && (
                    <MenuItem disabled>
                      Belum ada kelas di cabang ini
                    </MenuItem>
                  )}
                </TextField>

                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Status Santri"
                  value={kategori}
                  onChange={(event) => setKategori(event.target.value)}
                  sx={{
                    minWidth: 0,
                    "& .MuiInputBase-root": { minHeight: 44 },
                  }}
                >
                  <MenuItem value="Semua">Semua Status</MenuItem>
                  <MenuItem value="Aktif">Aktif</MenuItem>
                  <MenuItem value="Waiting list">Waiting List</MenuItem>
                  <MenuItem value="Nonaktif">Nonaktif</MenuItem>
                </TextField>

                <Button
                  variant="contained"
                  size="small"
                  startIcon={<Add />}
                  onClick={bukaFormTambah}
                  disabled={
                    loading ||
                    cabangLoading ||
                    Boolean(cabangError) ||
                    dataCabang.length === 0
                  }
                  sx={{
                    height: 44,
                    minHeight: 44,
                    px: 2,
                    whiteSpace: "nowrap",
                    gridColumn: { xs: "1 / -1", md: "auto" },
                    justifySelf: { xs: "stretch", md: "end" },
                  }}
                >
                  Tambah Santri Baru
                </Button>
              </Box>

              {/* FILTER CABANG */}

              <Box>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: "text.secondary",
                    display: "block",
                    mb: 0.75,
                  }}
                >
                  Filter Cabang
                </Typography>

                <Box
                  role="group"
                  aria-label="Filter cabang"
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "repeat(2, minmax(0, 1fr))",
                      sm: "repeat(auto-fit, minmax(150px, 1fr))",
                    },
                    gap: 1,
                    p: 0.75,
                    borderRadius: "12px",
                    backgroundColor: "#F4F7F3",
                    border: "1px solid #E5ECE4",
                  }}
                >
                  {opsiFilterCabang.map((cabang) => {
                    const active = filterCabang === cabang.id;

                    return (
                      <Button
                        key={cabang.id}
                        onClick={() => {
                          setFilterCabang(cabang.id);
                          setFilterKelas("Semua");
                        }}
                        disabled={cabangLoading || Boolean(cabangError)}
                        aria-pressed={active}
                        sx={{
                          minHeight: 40,
                          px: 1.5,
                          borderRadius: "9px",
                          fontWeight: 700,
                          fontSize: "0.82rem",
                          textTransform: "none",
                          backgroundColor: active ? "primary.main" : "#FFFFFF",
                          color: active ? "primary.contrastText" : "text.primary",
                          border: "1px solid",
                          borderColor: active ? "primary.main" : "#E2EAE1",
                          boxShadow: "none",
                          "&:hover": {
                            backgroundColor: active ? "primary.dark" : "#F8FAF8",
                            borderColor: active ? "primary.dark" : "#C5D8C7",
                            boxShadow: "none",
                          },
                        }}
                      >
                        {cabang.label}
                      </Button>
                    );
                  })}
                </Box>
              </Box>
            </Stack>
          </Box>

          {/* ERROR PENDAFTARAN */}

          {errorPendaftaran && (
            <Alert
              severity="error"
              sx={{ m: 2 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => void muatDataPendaftaran()}
                >
                  Coba lagi
                </Button>
              }
            >
              {errorPendaftaran}
            </Alert>
          )}

          {/* TABEL MOBILE */}

          <Box
            sx={{
              display: { xs: "block", md: "none" },
              p: { xs: 1.5, sm: 2 },
            }}
          >
            {loading || loadingPendaftaran ? (
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  alignItems: "center",
                  justifyContent: "center",
                  py: 4,
                }}
              >
                <CircularProgress size={22} />
                <Typography>Memuat data santri...</Typography>
              </Stack>
            ) : loadError ? (
              <Alert
                severity="error"
                action={
                  <Button onClick={() => void muatDataSantri()}>
                    Coba lagi
                  </Button>
                }
              >
                {loadError}
              </Alert>
            ) : dataTampil.length === 0 ? (
              <Typography align="center" sx={{ py: 4 }}>
                Belum ada data yang sesuai dengan filter.
              </Typography>
            ) : (
              <Stack spacing={1.5}>
                {paginasi.pagedItems.map((santri) => (
                  <Paper
                    key={`${santri.isPendaftaran ? "pendaftaran" : "santri"}-${santri.id}`}
                    variant="outlined"
                    sx={{ p: 2, borderRadius: "12px" }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 700,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {santri.nama}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                          {santri.isPendaftaran
                            ? "NIS belum diterbitkan"
                            : santri.id}
                        </Typography>
                      </Box>

                      <Chip
                        size="small"
                        label={santri.isPendaftaran ? "Menunggu" : santri.status}
                        color={santri.isPendaftaran ? "warning" : "default"}
                      />
                    </Stack>

                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "1fr",
                          sm: "repeat(2, minmax(0, 1fr))",
                        },
                        gap: 1.5,
                        mt: 2,
                      }}
                    >
                      {[
                        ["Kelas", labelKelas(santri)],
                        ["Cabang", santri.cabangNama || "Belum ditentukan"],
                        ["Tempat lahir", santri.tempatLahir],
                        ["Tanggal lahir", formatTanggalLahir(santri.tanggalLahir)],
                        ["Sekolah", santri.sekolah],
                        ["Nama ayah", santri.namaAyah || santri.wali],
                        ["Nama ibu", santri.namaIbu],
                        ["Nomor HP", santri.kontak || santri.nomorHandphone],
                        ["Alamat", santri.alamat || santri.alamatTempatTinggal],
                      ].map(([label, value]) => (
                        <Box key={label} sx={{ minWidth: 0 }}>
                          <Typography variant="caption" color="text.secondary">
                            {label}
                          </Typography>

                          <Typography
                            variant="body2"
                            sx={{ overflowWrap: "anywhere" }}
                          >
                            {value || "-"}
                          </Typography>
                        </Box>
                      ))}
                    </Box>

                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ justifyContent: "flex-end", mt: 1.5 }}
                    >
                      {santri.isPendaftaran ? (
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<CheckCircle />}
                          onClick={() => bukaVerifikasi(santri)}
                        >
                          Verifikasi
                        </Button>
                      ) : (
                        <>
                          <Tooltip title="Edit data">
                            <IconButton
                              aria-label={`Edit data ${santri.nama}`}
                              onClick={() => bukaFormEdit(santri)}
                              sx={{
                                minWidth: 44,
                                minHeight: 44,
                                color: "#2563EB",
                                backgroundColor: "#EFF6FF",
                              }}
                            >
                              <EditOutlined />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Hapus santri">
                            <IconButton
                              aria-label={`Hapus data ${santri.nama}`}
                              onClick={() => {
                                setSantriDihapus(santri);
                                setDialogHapusTerbuka(true);
                              }}
                              sx={{
                                minWidth: 44,
                                minHeight: 44,
                                color: "#DC2626",
                                backgroundColor: "#FEF2F2",
                              }}
                            >
                              <Delete />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Box>

          {/* TABEL DESKTOP */}

          <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
            <Table sx={{ minWidth: 1200 }}>
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ width: 60 }}>NO</TableCell>
                  <TableCell>NIS</TableCell>
                  <TableCell>NAMA SANTRI</TableCell>
                  <TableCell>TEMPAT LAHIR</TableCell>
                  <TableCell>TANGGAL LAHIR</TableCell>
                  <TableCell>SEKOLAH</TableCell>
                  <TableCell>KELAS</TableCell>
                  <TableCell>CABANG</TableCell>
                  <TableCell>NAMA AYAH</TableCell>
                  <TableCell>NAMA IBU</TableCell>
                  <TableCell>NOMOR HP</TableCell>
                  <TableCell>ALAMAT</TableCell>
                  <TableCell>STATUS</TableCell>
                  <TableCell align="center">AKSI</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading || loadingPendaftaran ? (
                  <TableRow>
                    <TableCell colSpan={14} align="center" sx={{ py: 6 }}>
                      <Stack
                        direction="row"
                        spacing={1.5}
                        sx={{
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <CircularProgress size={22} />
                        <Typography>Memuat data santri...</Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : loadError ? (
                  <TableRow>
                    <TableCell colSpan={14}>
                      <Alert
                        severity="error"
                        action={
                          <Button onClick={() => void muatDataSantri()}>
                            Coba lagi
                          </Button>
                        }
                      >
                        {loadError}
                      </Alert>
                    </TableCell>
                  </TableRow>
                ) : dataTampil.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={14} align="center" sx={{ py: 6 }}>
                      Tidak ada data yang sesuai dengan filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginasi.pagedItems.map((santri, index) => {
                    const isPendaftaran = Boolean(santri.isPendaftaran);
                    const isAktif = santri.status === "Aktif";

                    const initials = (santri.nama || "")
                      .split(" ")
                      .map((bagian) => bagian[0])
                      .slice(0, 2)
                      .join("");

                    return (
                      <TableRow
                        key={`${isPendaftaran ? "pendaftaran" : "santri"}-${santri.id}`}
                        hover
                      >
                        <TableCell align="center">
                          {index + 1}
                        </TableCell>

                        <TableCell
                          sx={{
                            fontWeight: 700,
                            color: "#2E6F40",
                          }}
                        >
                          {isPendaftaran ? "Belum ada" : santri.id}
                        </TableCell>

                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={1.5}
                            sx={{ alignItems: "center" }}
                          >
                            <Avatar
                              sx={{
                                width: 34,
                                height: 34,
                                fontSize: "0.78rem",
                                fontWeight: 700,
                                backgroundColor: "#E3EFE5",
                                color: "#2E6F40",
                              }}
                            >
                              {initials}
                            </Avatar>

                            <Typography variant="body2" fontWeight={700}>
                              {santri.nama}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell>{santri.tempatLahir || "-"}</TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatTanggalLahir(santri.tanggalLahir)}
                        </TableCell>

                        <TableCell>{santri.sekolah || "-"}</TableCell>

                        <TableCell>
                          <Chip
                            label={labelKelas(santri)}
                            size="small"
                            sx={{
                              backgroundColor: isPendaftaran
                                ? "#F3F4F6"
                                : santri.kelas === "Pagi"
                                  ? "#FEF3C7"
                                  : "#EFF6FF",
                              color: isPendaftaran
                                ? "#4B5563"
                                : santri.kelas === "Pagi"
                                  ? "#92400E"
                                  : "#1E40AF",
                              fontWeight: 700,
                            }}
                          />
                        </TableCell>

                        <TableCell>
                          {santri.cabangNama || "Belum ditentukan"}
                        </TableCell>

                        <TableCell>
                          {santri.namaAyah || santri.wali || "-"}
                        </TableCell>

                        <TableCell>{santri.namaIbu || "-"}</TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {santri.kontak || santri.nomorHandphone || "-"}
                        </TableCell>

                        <TableCell sx={{ minWidth: 200, maxWidth: 280 }}>
                          {santri.alamat || santri.alamatTempatTinggal || "-"}
                        </TableCell>

                        <TableCell>
                          <Chip
                            size="small"
                            label={isPendaftaran ? "Menunggu" : santri.status}
                            sx={{
                              backgroundColor: isPendaftaran
                                ? "#FEF3C7"
                                : isAktif
                                  ? "#DCFCE7"
                                  : "#FEE2E2",
                              color: isPendaftaran
                                ? "#92400E"
                                : isAktif
                                  ? "#166534"
                                  : "#991B1B",
                              fontWeight: 700,
                            }}
                          />
                        </TableCell>

                        <TableCell align="center">
                          {isPendaftaran ? (
                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<CheckCircle />}
                              onClick={() => bukaVerifikasi(santri)}
                            >
                              Verifikasi
                            </Button>
                          ) : (
                            <Stack
                              direction="row"
                              spacing={0.5}
                              sx={{ justifyContent: "center" }}
                            >
                              <Tooltip title="Edit data">
                                <IconButton
                                  aria-label={`Edit data ${santri.nama}`}
                                  onClick={() => bukaFormEdit(santri)}
                                  sx={{
                                    minWidth: 44,
                                    minHeight: 44,
                                    color: "#2563EB",
                                    backgroundColor: "#EFF6FF",
                                  }}
                                >
                                  <EditOutlined fontSize="small" />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Hapus santri">
                                <IconButton
                                  aria-label={`Hapus data ${santri.nama}`}
                                  onClick={() => {
                                    setSantriDihapus(santri);
                                    setDialogHapusTerbuka(true);
                                  }}
                                  sx={{
                                    minWidth: 44,
                                    minHeight: 44,
                                    color: "#DC2626",
                                    backgroundColor: "#FEF2F2",
                                  }}
                                >
                                  <Delete fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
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

          {/* FOOTER */}

          <Box
            sx={{
              p: 2,
              px: 3,
              backgroundColor: "#FCFDFC",
              borderTop: "1px solid #EEF3ED",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Menampilkan {dataTampil.length} baris · {dataSantri.length} santri resmi
              {kategori === "Waiting list"
                ? ` · ${pendaftaranTampil.length} pendaftaran menunggu`
                : ""}
            </Typography>
          </Box>
        </Paper>
      </Stack>

      {/* =================================================
          MODAL TAMBAH / EDIT SANTRI
      ================================================= */}

      <Dialog
        open={dialogTerbuka}
        onClose={() => !saving && setDialogTerbuka(false)}
        fullWidth
        maxWidth="md"
      >
        <Box component="form" noValidate onSubmit={simpanSantri}>
          <DialogTitle
            sx={{
              fontWeight: 800,
              color: "#1B2A1E",
              pt: 3,
              px: 3,
            }}
          >
            {idDiedit ? "Perbarui Data Santri" : "Tambah Data Santri Baru"}
          </DialogTitle>

          <DialogContent sx={{ px: 3, pt: 1 }}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2.5 }}
            >
              Lengkapi data santri dan data wali santri.
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "minmax(0, 1fr) 1px minmax(0, 1fr)",
                },
                columnGap: { xs: 0, sm: 3 },
                rowGap: 2,
              }}
            >
              {/* DATA SANTRI */}

              <Stack spacing={1.5}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Data Santri
                </Typography>

                <TextField
                  required
                  fullWidth
                  label="Nama Santri"
                  placeholder="Nama lengkap santri"
                  error={Boolean(formErrors.nama)}
                  helperText={formErrors.nama}
                  value={form.nama}
                  onChange={(event) => ubahField("nama", event.target.value)}
                />

                <TextField
                  required
                  fullWidth
                  label="Tempat Lahir"
                  placeholder="Kota tempat lahir"
                  error={Boolean(formErrors.tempatLahir)}
                  helperText={formErrors.tempatLahir}
                  value={form.tempatLahir}
                  onChange={(event) =>
                    ubahField("tempatLahir", event.target.value)
                  }
                />

                <TextField
                  required
                  fullWidth
                  type="date"
                  label="Tanggal Lahir"
                  error={Boolean(formErrors.tanggalLahir)}
                  helperText={formErrors.tanggalLahir}
                  value={form.tanggalLahir}
                  onChange={(event) =>
                    ubahField("tanggalLahir", event.target.value)
                  }
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                />

                <TextField
                  required
                  fullWidth
                  label="Sekolah"
                  placeholder="Nama sekolah"
                  error={Boolean(formErrors.sekolah)}
                  helperText={formErrors.sekolah}
                  value={form.sekolah}
                  onChange={(event) =>
                    ubahField("sekolah", event.target.value)
                  }
                />

                <TextField
                  select
                  required
                  fullWidth
                  label="Cabang"
                  error={Boolean(formErrors.cabangId)}
                  helperText={
                    formErrors.cabangId ||
                    (cabangLoading
                      ? "Memuat daftar cabang..."
                      : dataCabang.length === 0
                        ? "Tambahkan cabang terlebih dahulu."
                        : "")
                  }
                  value={form.cabangId}
                  onChange={(event) =>
                    ubahField("cabangId", event.target.value)
                  }
                  disabled={
                    cabangLoading ||
                    Boolean(cabangError) ||
                    dataCabang.length === 0
                  }
                >
                  {dataCabang.map((cabang) => (
                    <MenuItem key={cabang.id} value={String(cabang.id)}>
                      {cabang.nama}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  required
                  fullWidth
                  label="Pilihan Kelas"
                  error={Boolean(formErrors.kelasId)}
                  helperText={
                    formErrors.kelasId ||
                    (!form.cabangId
                      ? "Pilih cabang terlebih dahulu."
                      : kelasLoading
                        ? "Memuat daftar kelas..."
                        : kelasError ||
                          (kelasUntukCabang.length === 0
                            ? "Belum ada kelas di cabang ini."
                            : ""))
                  }
                  value={form.kelasId}
                  onChange={(event) =>
                    ubahField("kelasId", event.target.value)
                  }
                  disabled={
                    !form.cabangId ||
                    kelasLoading ||
                    Boolean(kelasError) ||
                    kelasUntukCabang.length === 0
                  }
                >
                  {kelasUntukCabang.map((kelas) => (
                    <MenuItem key={kelas.id} value={String(kelas.id)}>
                      <Box>
                        <Typography variant="body2">
                          {kelas.nama} ({kelas.waktu})
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                          Jadwal: {kelas.jadwal}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  required
                  fullWidth
                  label="Status Santri"
                  error={Boolean(formErrors.status)}
                  helperText={formErrors.status}
                  value={form.status}
                  onChange={(event) =>
                    ubahField("status", event.target.value)
                  }
                >
                  <MenuItem value="Aktif">Aktif</MenuItem>
                  <MenuItem value="Waiting list">Waiting List</MenuItem>
                  <MenuItem value="Nonaktif">Nonaktif</MenuItem>
                </TextField>
              </Stack>

              <Divider
                orientation="vertical"
                flexItem
                sx={{
                  gridColumn: { xs: "1", sm: "2" },
                  display: { xs: "none", sm: "block" },
                }}
              />

              {/* DATA WALI */}

              <Stack
                spacing={1.5}
                sx={{ gridColumn: { xs: "1", sm: "3" } }}
              >
                <Typography variant="subtitle1" fontWeight={700}>
                  Data Wali Santri
                </Typography>

                <TextField
                  required
                  fullWidth
                  label="Nama Ayah"
                  placeholder="Nama ayah"
                  error={Boolean(formErrors.namaAyah)}
                  helperText={formErrors.namaAyah}
                  value={form.namaAyah}
                  onChange={(event) =>
                    ubahField("namaAyah", event.target.value)
                  }
                />

                <TextField
                  required
                  fullWidth
                  label="Nama Ibu"
                  placeholder="Nama ibu"
                  error={Boolean(formErrors.namaIbu)}
                  helperText={formErrors.namaIbu}
                  value={form.namaIbu}
                  onChange={(event) =>
                    ubahField("namaIbu", event.target.value)
                  }
                />

                <TextField
                  required
                  fullWidth
                  label="Nomor Handphone"
                  placeholder="Contoh: 0812-3456-7890"
                  error={Boolean(formErrors.kontak)}
                  helperText={formErrors.kontak}
                  value={form.kontak}
                  onChange={(event) =>
                    ubahField("kontak", event.target.value)
                  }
                />

                <Autocomplete
                  fullWidth
                  required={!idDiedit}
                  options={dataWali}
                  value={
                    dataWali.find(
                      (akun) => String(akun.walisantriId) === form.walisantriId,
                    ) || null
                  }
                  filterOptions={filterAkunWali}
                  getOptionLabel={(akun) =>
                    akun ? `${akun.nama} (${akun.id})` : ""
                  }
                  isOptionEqualToValue={(option, value) =>
                    option.walisantriId === value.walisantriId
                  }
                  onChange={(_, akun) =>
                    ubahField(
                      "walisantriId",
                      akun ? String(akun.walisantriId) : "",
                    )
                  }
                  disabled={saving || !dataWali.length}
                  noOptionsText="Akun wali tidak ditemukan"
                  clearText="Hapus pilihan"
                  openText="Buka daftar akun wali"
                  closeText="Tutup daftar akun wali"
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      required={!idDiedit}
                      label="Terhubung ke Akun Wali"
                      placeholder="Cari nama, ID, username, atau kontak"
                      error={Boolean(formErrors.walisantriId)}
                      helperText={
                        formErrors.walisantriId ||
                        (!dataWali.length
                          ? "Belum ada akun wali yang tersedia."
                          : "Ketik untuk mencari akun wali berdasarkan nama, ID, username, atau kontak.")
                      }
                    />
                  )}
                />

                <TextField
                  required
                  fullWidth
                  multiline
                  minRows={2}
                  label="Alamat Tempat Tinggal"
                  placeholder="Alamat lengkap"
                  error={Boolean(formErrors.alamat)}
                  helperText={formErrors.alamat}
                  value={form.alamat}
                  onChange={(event) =>
                    ubahField("alamat", event.target.value)
                  }
                />
              </Stack>
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 3, gap: 1 }}>
            <Button
              onClick={() => setDialogTerbuka(false)}
              disabled={saving}
              sx={{ color: "#6A7D6E" }}
            >
              Kembali
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{
                minHeight: 44,
                backgroundColor: "#2E6F40",
                px: 3,
                "&:hover": { backgroundColor: "#235933" },
              }}
            >
              {saving
                ? "Menyimpan..."
                : idDiedit
                  ? "Simpan Perubahan"
                  : "Simpan Data Santri"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* =================================================
          MODAL VERIFIKASI PENDAFTARAN
      ================================================= */}

      <Dialog
        open={dialogVerifikasiTerbuka}
        onClose={tutupDialogVerifikasi}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 800, color: "#1B2A1E" }}>
          Verifikasi Pendaftaran Santri
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity="info">
              Setelah diterima, calon santri akan otomatis ditambahkan ke data
              santri resmi dan mendapatkan NIS.
            </Alert>

            <Box>
              <Typography variant="caption" color="text.secondary">
                Nama calon santri
              </Typography>

              <Typography fontWeight={700}>
                {pendaftaranDiproses?.namaSantri || "-"}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                Cabang pilihan
              </Typography>

              <Typography fontWeight={700}>
                {pendaftaranDiproses?.namaCabang || "Belum ditentukan"}
              </Typography>
            </Box>

            <TextField
              select
              fullWidth
              required
              label="Pilih Kelas"
              value={kelasIdVerifikasi}
              onChange={(event) =>
                setKelasIdVerifikasi(event.target.value)
              }
              disabled={kelasLoading || verifikasiLoading}
              helperText={
                kelasLoading
                  ? "Memuat daftar kelas..."
                  : kelasUntukVerifikasi.length === 0
                    ? "Belum ada kelas pada cabang pendaftar."
                    : "Tentukan kelas untuk calon santri."
              }
            >
              {kelasUntukVerifikasi.map((kelas) => (
                <MenuItem key={kelas.id} value={String(kelas.id)}>
                  {kelas.nama} ({kelas.waktu}) - {kelas.jadwal}
                </MenuItem>
              ))}
            </TextField>

            {kelasError && (
              <Alert severity="error">{kelasError}</Alert>
            )}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={tutupDialogVerifikasi}
            disabled={verifikasiLoading}
          >
            Batal
          </Button>

          <Button
            variant="contained"
            startIcon={
              verifikasiLoading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <CheckCircle />
              )
            }
            onClick={prosesVerifikasi}
            disabled={
              verifikasiLoading ||
              kelasLoading ||
              !kelasIdVerifikasi ||
              kelasUntukVerifikasi.length === 0
            }
          >
            {verifikasiLoading ? "Memproses..." : "Terima Pendaftaran"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* =================================================
          MODAL HAPUS
      ================================================= */}

      <Dialog
        open={dialogHapusTerbuka}
        onClose={() => {
          if (!deleting) setDialogHapusTerbuka(false);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle
          sx={{
            fontWeight: 800,
            color: "#1B2A1E",
            pt: 3,
            px: 3,
          }}
        >
          Hapus Data Santri?
        </DialogTitle>

        <DialogContent sx={{ px: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Apakah Anda yakin ingin menghapus data santri{" "}
            <strong>
              {santriDihapus?.nama} ({santriDihapus?.id})
            </strong>
            ? Tindakan ini tidak dapat dibatalkan.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button
            onClick={() => setDialogHapusTerbuka(false)}
            disabled={deleting}
            sx={{ minHeight: 44, color: "#6A7D6E" }}
          >
            Batal
          </Button>

          <Button
            onClick={hapusSantri}
            color="error"
            variant="contained"
            disabled={deleting}
            sx={{ minHeight: 44 }}
          >
            {deleting ? "Menghapus..." : "Ya, Hapus Data"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* NOTIFIKASI */}

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() =>
          setToast((current) => ({
            ...current,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={toast.severity}
          sx={{ borderRadius: "10px" }}
          onClose={() =>
            setToast((current) => ({
              ...current,
              open: false,
            }))
          }
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </LayoutAdmin>
  );
}
