
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import { getAbsensi, simpanAbsensi } from "../../api/absensi";
import { getKelas } from "../../api/kelas";
import { getSantri } from "../../api/santri";
import LayoutPengajar from "../../components/pengajar/LayoutPengajar";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";
import { buatMingguKalender } from "../../utils/absensiCalendar";

const SEMESTER = ["Ganjil", "Genap"];

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const NAMA_HARI = [
  ["Min", "Minggu"],
  ["Sen", "Senin"],
  ["Sel", "Selasa"],
  ["Rab", "Rabu"],
  ["Kam", "Kamis"],
  ["Jum", "Jumat"],
  ["Sab", "Sabtu"],
];

const STATUS_ABSENSI = [
  { label: "Hadir", warna: "success" },
  { label: "Sakit", warna: "warning" },
  { label: "Izin", warna: "info" },
  { label: "Alfa", warna: "error" },
];

const STATUS_KALENDER = {
  Hadir: { huruf: "H", latar: "#E7F2E9", teks: "#1D5A31" },
  Sakit: { huruf: "S", latar: "#FFF2D6", teks: "#7A4B00" },
  Izin: { huruf: "I", latar: "#E6F1F8", teks: "#145479" },
  Alfa: { huruf: "A", latar: "#FCE8E6", teks: "#8F2720" },
};

const tanggalLokal = (tanggal = new Date()) => {
  const tahun = tanggal.getFullYear();
  const bulan = String(tanggal.getMonth() + 1).padStart(2, "0");
  const hari = String(tanggal.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
};

const rentangPeriode = (tahunAjaran, semester) => {
  if (!tahunAjaran || !semester) return null;

  const tahunMulai = Number(String(tahunAjaran).slice(0, 4));

  return semester === "Ganjil"
    ? {
        mulai: `${tahunMulai}-07-01`,
        selesai: `${tahunMulai}-12-31`,
      }
    : {
        mulai: `${tahunMulai + 1}-01-01`,
        selesai: `${tahunMulai + 1}-06-30`,
      };
};

const formatTanggal = (tanggal) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${tanggal}T00:00:00.000Z`));

function AbsensiPengajarRoster({ kelas, santri }) {
  const {
    periode,
    loading: periodeLoading,
    error: periodeError,
    muatUlang,
  } = usePeriodeAkademik();

  const [pilihanTahunAjaran, setPilihanTahunAjaran] = useState("");
  const [pilihanSemester, setPilihanSemester] = useState("");
  const [filterKelas, setFilterKelas] = useState("Semua");
  const [pencarian, setPencarian] = useState("");
  const [tanggal, setTanggal] = useState(tanggalLokal());
  const [pilihanSantriRiwayat, setPilihanSantriRiwayat] = useState("");
  const [bulanRiwayat, setBulanRiwayat] = useState(
    tanggalLokal().slice(0, 7),
  );
  const [absensi, setAbsensi] = useState([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [loadFailure, setLoadFailure] = useState({
    key: "",
    message: "",
  });
  const [saveError, setSaveError] = useState("");
  const [pesanSukses, setPesanSukses] = useState("");
  const [savingKey, setSavingKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const tahunAjaran =
    pilihanTahunAjaran || periode?.tahunAjaran || "";

  const semester =
    pilihanSemester || periode?.semester || "";

  const tahunAjaranTersedia = useMemo(() => {
    const tahun = new Set([
      ...(periode?.arsipTahunAjaran || []),
      ...(periode?.arsipPeriode || []).map(
        (item) => item.tahunAjaran,
      ),
      ...(periode?.tahunAjaran ? [periode.tahunAjaran] : []),
    ]);

    return [...tahun].sort(
      (a, b) =>
        Number(String(b).slice(0, 4)) -
        Number(String(a).slice(0, 4)),
    );
  }, [periode]);

  const kelasTerpilih =
    filterKelas === "Semua" ||
    kelas.some((item) => String(item.id) === filterKelas)
      ? filterKelas
      : "Semua";

  const rentangTanggal = useMemo(
    () => rentangPeriode(tahunAjaran, semester),
    [tahunAjaran, semester],
  );

  const bulanTersedia = useMemo(() => {
    if (!rentangTanggal) return [];

    let tahun = Number(rentangTanggal.mulai.slice(0, 4));
    let bulan = Number(rentangTanggal.mulai.slice(5, 7));

    const tahunSelesai = Number(
      rentangTanggal.selesai.slice(0, 4),
    );

    const bulanSelesai = Number(
      rentangTanggal.selesai.slice(5, 7),
    );

    const daftar = [];

    while (
      tahun < tahunSelesai ||
      (tahun === tahunSelesai && bulan <= bulanSelesai)
    ) {
      daftar.push({
        value: `${tahun}-${String(bulan).padStart(2, "0")}`,
        label: NAMA_BULAN[bulan - 1],
      });

      if (bulan === 12) {
        tahun += 1;
        bulan = 1;
      } else {
        bulan += 1;
      }
    }

    return daftar;
  }, [rentangTanggal]);

  const bulanKalender = bulanTersedia.some(
    (item) => item.value === bulanRiwayat,
  )
    ? bulanRiwayat
    : bulanTersedia[0]?.value || "";

  const tahunKalenderTersedia = useMemo(
    () =>
      [
        ...new Set(
          tahunAjaranTersedia.map(
            (item) =>
              Number(String(item).slice(0, 4)) +
              (semester === "Genap" ? 1 : 0),
          ),
        ),
      ].sort((a, b) => a - b),
    [semester, tahunAjaranTersedia],
  );

  const kalenderMinggu = useMemo(
    () => buatMingguKalender(bulanKalender),
    [bulanKalender],
  );

  const tanggalAbsensi = rentangTanggal
    ? tanggal < rentangTanggal.mulai
      ? rentangTanggal.mulai
      : tanggal > rentangTanggal.selesai
        ? rentangTanggal.selesai
        : tanggal
    : tanggal;

  const requestKey = `${tahunAjaran}|${semester}|${refreshKey}`;

  const loading =
    Boolean(tahunAjaran && semester) &&
    loadedKey !== requestKey &&
    loadFailure.key !== requestKey;

  const loadError =
    loadFailure.key === requestKey
      ? loadFailure.message
      : "";

  useEffect(() => {
    if (!tahunAjaran || !semester) return undefined;

    const controller = new AbortController();

    getAbsensi(tahunAjaran, semester, controller.signal)
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("Respons data absensi tidak valid.");
        }

        if (!controller.signal.aborted) {
          setAbsensi(data);
          setLoadedKey(requestKey);
          setLoadFailure({
            key: "",
            message: "",
          });
        }
      })
      .catch((error) => {
        if (
          !controller.signal.aborted &&
          error.name !== "AbortError"
        ) {
          setLoadFailure({
            key: requestKey,
            message:
              error.message || "Riwayat absensi gagal dimuat.",
          });
        }
      });

    return () => controller.abort();
  }, [requestKey, semester, tahunAjaran]);

  const periodeAktif =
    periode?.tahunAjaran === tahunAjaran &&
    periode?.semester === semester;

  const periodeDiarsipkan =
    periode?.arsipTahunAjaran?.includes(tahunAjaran) ||
    periode?.arsipPeriode?.some(
      (item) =>
        item.tahunAjaran === tahunAjaran &&
        item.semester === semester,
    );

  const bisaMengisi = Boolean(
    periodeAktif && !periodeDiarsipkan,
  );

  const santriTampil = useMemo(() => {
    const kataKunci = pencarian
      .trim()
      .toLocaleLowerCase("id-ID");

    return santri.filter((item) => {
      if (item.status !== "Aktif") return false;

      if (
        kelasTerpilih !== "Semua" &&
        String(item.kelasId) !== kelasTerpilih
      ) {
        return false;
      }

      if (!kataKunci) return true;

      return `${item.nama || ""} ${item.id || ""}`
        .toLocaleLowerCase("id-ID")
        .includes(kataKunci);
    });
  }, [kelasTerpilih, pencarian, santri]);

  const santriRiwayatTerpilih =
    santriTampil.find(
      (item) => String(item.id) === pilihanSantriRiwayat,
    ) || santriTampil[0];

  const riwayatPerSantri = useMemo(() => {
    const grouped = new Map();

    for (const item of absensi) {
      const riwayat = grouped.get(String(item.nis)) || [];
      riwayat.push(item);
      grouped.set(String(item.nis), riwayat);
    }

    return grouped;
  }, [absensi]);

  const statusPerTanggal = useMemo(() => {
    const riwayat =
      riwayatPerSantri.get(
        String(santriRiwayatTerpilih?.id),
      ) || [];

    return new Map(
      riwayat
        .filter((item) =>
          item.tanggal?.startsWith(bulanKalender),
        )
        .map((item) => [item.tanggal, item.status]),
    );
  }, [
    bulanKalender,
    riwayatPerSantri,
    santriRiwayatTerpilih,
  ]);

  const simpanStatus = useCallback(
    async (itemSantri, status) => {
      const key = `${itemSantri.id}-${tanggalAbsensi}`;

      setSavingKey(key);
      setSaveError("");
      setPesanSukses("");

      try {
        const hasil = await simpanAbsensi({
          nis: itemSantri.id,
          tanggal: tanggalAbsensi,
          tahunAjaran,
          semester,
          status,
        });

        setAbsensi((sebelumnya) => [
          hasil,
          ...sebelumnya.filter(
            (item) =>
              !(
                String(item.nis) === String(hasil.nis) &&
                item.tanggal === hasil.tanggal
              ),
          ),
        ]);

        setPesanSukses(
          `${itemSantri.nama}: ${status} pada ${formatTanggal(
            tanggalAbsensi,
          )} berhasil disimpan.`,
        );
      } catch (error) {
        setSaveError(
          error.message || "Status absensi gagal disimpan.",
        );
      } finally {
        setSavingKey("");
      }
    },
    [semester, tahunAjaran, tanggalAbsensi],
  );

  return (
    <Box
      component="section"
      aria-labelledby="absensi-pengajar-title"
    >
      <Stack spacing={2}>
        <Box>
          <Typography
            id="absensi-pengajar-title"
            variant="h5"
            sx={{
              color: "#1B2A1E",
              fontWeight: 800,
            }}
          >
            Absensi Santri
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: "#526756",
              mt: 0.5,
            }}
          >
            Catat kehadiran santri dari kelas yang kamu ampu dan
            lihat riwayat absensinya.
          </Typography>
        </Box>

        {loadError && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                onClick={() =>
                  setRefreshKey((key) => key + 1)
                }
                sx={{ minHeight: 44 }}
              >
                Coba lagi
              </Button>
            }
          >
            Riwayat absensi gagal dimuat: {loadError}
          </Alert>
        )}

        {saveError && (
          <Alert severity="error">{saveError}</Alert>
        )}

        {pesanSukses && (
          <Alert severity="success" role="status">
            {pesanSukses}
          </Alert>
        )}

        {!periodeLoading &&
          !loading &&
          !periodeError &&
          !loadError &&
          santriTampil.length > 0 && (
            <Paper
              component="section"
              aria-labelledby="absensi-riwayat-title"
              variant="outlined"
              sx={{
                p: { xs: 1.5, sm: 2 },
                borderRadius: "14px",
                borderColor: "#DCE6DC",
                minWidth: 0,
              }}
            >
              <Stack spacing={1.5}>
                <Box>
                  <Typography
                    id="absensi-riwayat-title"
                    variant="h6"
                    sx={{
                      color: "#1B2A1E",
                      fontWeight: 800,
                    }}
                  >
                    Riwayat absensi
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: "#526756",
                      mt: 0.25,
                    }}
                  >
                    Kalender menampilkan catatan kehadiran santri
                    pada periode terpilih.
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "minmax(0, 1fr)",
                      sm: "repeat(3, minmax(0, 1fr))",
                    },
                    gap: 1.5,
                  }}
                >
                  <FormControl fullWidth size="small">
                    <InputLabel id="absensi-riwayat-santri-label">
                      Santri
                    </InputLabel>

                    <Select
                      labelId="absensi-riwayat-santri-label"
                      label="Santri"
                      value={String(
                        santriRiwayatTerpilih?.id || "",
                      )}
                      onChange={(event) =>
                        setPilihanSantriRiwayat(
                          event.target.value,
                        )
                      }
                    >
                      {santriTampil.map((item) => (
                        <MenuItem
                          key={item.id}
                          value={String(item.id)}
                        >
                          {item.nama} ({item.id})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl
                    fullWidth
                    size="small"
                    disabled={!bulanKalender}
                  >
                    <InputLabel id="absensi-riwayat-bulan-label">
                      Bulan
                    </InputLabel>

                    <Select
                      labelId="absensi-riwayat-bulan-label"
                      label="Bulan"
                      value={bulanKalender.slice(5, 7)}
                      onChange={(event) =>
                        setBulanRiwayat(
                          `${bulanKalender.slice(0, 4)}-${event.target.value}`,
                        )
                      }
                    >
                      {bulanTersedia.map((item) => (
                        <MenuItem
                          key={item.value}
                          value={item.value.slice(5, 7)}
                        >
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl
                    fullWidth
                    size="small"
                    disabled={!tahunKalenderTersedia.length}
                  >
                    <InputLabel id="absensi-riwayat-tahun-label">
                      Tahun
                    </InputLabel>

                    <Select
                      labelId="absensi-riwayat-tahun-label"
                      label="Tahun"
                      value={bulanKalender.slice(0, 4)}
                      onChange={(event) => {
                        const tahunKalenderPilihan = Number(
                          event.target.value,
                        );

                        const tahunAjaranPilihan =
                          tahunAjaranTersedia.find(
                            (item) =>
                              Number(
                                String(item).slice(0, 4),
                              ) +
                                (semester === "Genap" ? 1 : 0) ===
                              tahunKalenderPilihan,
                          );

                        if (!tahunAjaranPilihan) return;

                        setPilihanTahunAjaran(
                          tahunAjaranPilihan,
                        );

                        setBulanRiwayat(
                          `${tahunKalenderPilihan}-${semester === "Genap" ? "01" : "07"}`,
                        );
                      }}
                    >
                      {tahunKalenderTersedia.map((item) => (
                        <MenuItem
                          key={item}
                          value={String(item)}
                        >
                          {item}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <TableContainer sx={{ minWidth: 0 }}>
                  <Table
                    size="small"
                    aria-label={`Kalender riwayat absensi ${
                      santriRiwayatTerpilih?.nama || ""
                    }`}
                    sx={{
                      tableLayout: "fixed",
                      "& .MuiTableCell-root": {
                        border: "1px solid #DCE6DC",
                        textAlign: "center",
                      },
                    }}
                  >
                    <TableHead>
                      <TableRow>
                        {NAMA_HARI.map(
                          ([singkat, lengkap]) => (
                            <TableCell
                              key={lengkap}
                              scope="col"
                              sx={{
                                p: { xs: 0.5, sm: 1 },
                                color: "#1B2A1E",
                                fontWeight: 700,
                              }}
                            >
                              <abbr
                                title={lengkap}
                                style={{
                                  textDecoration: "none",
                                }}
                              >
                                {singkat}
                              </abbr>
                            </TableCell>
                          ),
                        )}
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {kalenderMinggu.map(
                        (minggu, indexMinggu) => (
                          <TableRow key={indexMinggu}>
                            {minggu.map((hari, indexHari) => {
                              if (!hari) {
                                return (
                                  <TableCell
                                    key={`${indexMinggu}-${indexHari}`}
                                    aria-hidden="true"
                                    sx={{
                                      height: {
                                        xs: 48,
                                        sm: 60,
                                      },
                                      p: 0,
                                    }}
                                  />
                                );
                              }

                              const tanggalKalender =
                                `${bulanKalender}-${String(hari).padStart(2, "0")}`;

                              const status =
                                statusPerTanggal.get(
                                  tanggalKalender,
                                );

                              const warnaStatus =
                                STATUS_KALENDER[status];

                              return (
                                <TableCell
                                  key={tanggalKalender}
                                  aria-label={`${formatTanggal(
                                    tanggalKalender,
                                  )}${
                                    status
                                      ? `: ${status}`
                                      : ": Belum ada catatan"
                                  }`}
                                  sx={{
                                    height: {
                                      xs: 48,
                                      sm: 60,
                                    },
                                    p: {
                                      xs: 0.25,
                                      sm: 0.5,
                                    },
                                    verticalAlign: "top",
                                    backgroundColor:
                                      warnaStatus?.latar ||
                                      "#FFFFFF",
                                  }}
                                >
                                  <Stack
                                    spacing={0.25}
                                    sx={{
                                      alignItems: "center",
                                    }}
                                  >
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        color: "#1B2A1E",
                                        fontWeight: 700,
                                      }}
                                    >
                                      {hari}
                                    </Typography>

                                    {warnaStatus && (
                                      <Typography
                                        component="span"
                                        variant="caption"
                                        sx={{
                                          color:
                                            warnaStatus.teks,
                                          fontWeight: 800,
                                          lineHeight: 1.2,
                                        }}
                                      >
                                        {warnaStatus.huruf}
                                      </Typography>
                                    )}
                                  </Stack>
                                </TableCell>
                              );
                            })}
                          </TableRow>
                        ),
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Box
                  aria-label="Legenda status absensi"
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 1.5,
                  }}
                >
                  {Object.entries(STATUS_KALENDER).map(
                    ([label, warna]) => (
                      <Stack
                        key={label}
                        direction="row"
                        spacing={0.75}
                        aria-label={label}
                        sx={{ alignItems: "center" }}
                      >
                        <Box
                          aria-hidden="true"
                          sx={{
                            width: 22,
                            height: 22,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: "5px",
                            backgroundColor: warna.latar,
                            color: warna.teks,
                            fontSize: 12,
                            fontWeight: 800,
                          }}
                        >
                          {warna.huruf}
                        </Box>

                        <Typography
                          variant="body2"
                          sx={{ color: "#1B2A1E" }}
                        >
                          {label}
                        </Typography>
                      </Stack>
                    ),
                  )}
                </Box>

                {statusPerTanggal.size === 0 && (
                  <Typography
                    role="status"
                    variant="body2"
                    sx={{ color: "#526756" }}
                  >
                    Belum ada catatan absensi pada bulan ini.
                  </Typography>
                )}
              </Stack>
            </Paper>
          )}

        {periodeError && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                onClick={muatUlang}
                sx={{ minHeight: 44 }}
              >
                Muat ulang
              </Button>
            }
          >
            Periode akademik gagal dimuat: {periodeError}
          </Alert>
        )}

        {/* FILTER ABSENSI */}
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 1.5, sm: 2 },
            borderRadius: "14px",
            borderColor: "#DCE6DC",
          }}
        >
          <Stack spacing={2}>
            {/* Pilihan kelas berbentuk kotak */}
            <Box>
              <Typography
                variant="subtitle2"
                sx={{
                  color: "#1B2A1E",
                  fontWeight: 700,
                  mb: 1,
                }}
              >
                Kelas Diampu
              </Typography>

              <ToggleButtonGroup
                exclusive
                value={kelasTerpilih}
                onChange={(_, value) => {
                  if (value !== null) {
                    setFilterKelas(value);
                  }
                }}
                aria-label="Pilih kelas yang diampu"
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                  "& .MuiToggleButtonGroup-grouped": {
                    border: "1px solid #DCE6DC !important",
                    borderRadius: "9px !important",
                    margin: "0 !important",
                  },
                }}
              >
                <ToggleButton
                  value="Semua"
                  sx={{
                    px: 2,
                    py: 1,
                    minHeight: 42,
                    textTransform: "none",
                    fontWeight: 700,
                    color: "#526756",
                    "&.Mui-selected": {
                      backgroundColor: "#5C7652",
                      color: "#FFFFFF",
                      "&:hover": {
                        backgroundColor: "#496442",
                      },
                    },
                  }}
                >
                  Semua Kelas
                </ToggleButton>

                {kelas.map((item) => (
                  <ToggleButton
                    key={item.id}
                    value={String(item.id)}
                    sx={{
                      px: 2,
                      py: 1,
                      minHeight: 42,
                      textTransform: "none",
                      fontWeight: 700,
                      color: "#526756",
                      "&.Mui-selected": {
                        backgroundColor: "#5C7652",
                        color: "#FFFFFF",
                        "&:hover": {
                          backgroundColor: "#496442",
                        },
                      },
                    }}
                  >
                    {item.nama}
                    {item.waktu ? ` (${item.waktu})` : ""}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>

            {/* Filter lainnya dalam satu baris */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",
                  sm: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(4, minmax(0, 1fr))",
                },
                gap: 1.5,
                alignItems: "center",
              }}
            >
              {/* Tahun Ajaran */}
              <FormControl
                fullWidth
                size="small"
                disabled={periodeLoading || !periode}
              >
                <InputLabel id="absensi-tahun-label">
                  Tahun Ajaran
                </InputLabel>

                <Select
                  labelId="absensi-tahun-label"
                  label="Tahun Ajaran"
                  value={tahunAjaran}
                  onChange={(event) =>
                    setPilihanTahunAjaran(event.target.value)
                  }
                >
                  {tahunAjaranTersedia.map((tahun) => (
                    <MenuItem key={tahun} value={tahun}>
                      {tahun}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Semester */}
              <FormControl
                fullWidth
                size="small"
                disabled={periodeLoading || !periode}
              >
                <InputLabel id="absensi-semester-label">
                  Semester
                </InputLabel>

                <Select
                  labelId="absensi-semester-label"
                  label="Semester"
                  value={semester}
                  onChange={(event) =>
                    setPilihanSemester(event.target.value)
                  }
                >
                  {SEMESTER.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Tanggal Absensi */}
              <TextField
                fullWidth
                type="date"
                label="Tanggal Absensi"
                value={tanggalAbsensi}
                onChange={(event) =>
                  setTanggal(event.target.value)
                }
                disabled={!rentangTanggal || !bisaMengisi}
                required
                size="small"
                slotProps={{
                  htmlInput: {
                    min: rentangTanggal?.mulai,
                    max: rentangTanggal?.selesai,
                    "aria-label": "Tanggal absensi",
                  },
                  inputLabel: { shrink: true },
                }}
              />

              {/* Cari Santri */}
              <TextField
                fullWidth
                size="small"
                label="Cari Santri"
                value={pencarian}
                onChange={(event) =>
                  setPencarian(event.target.value)
                }
                slotProps={{
                  htmlInput: {
                    "aria-label": "Cari nama atau NIS santri",
                  },
                }}
              />
            </Box>

            <Typography
              variant="body2"
              sx={{ color: "#526756" }}
            >
              {bisaMengisi
                ? "Pilih kelas dan tanggal, lalu tandai status kehadiran setiap santri."
                : "Periode arsip hanya dapat dilihat. Absensi dapat diubah pada periode akademik aktif."}
            </Typography>
          </Stack>
        </Paper>

        {periodeLoading || loading ? (
          <Box
            role="status"
            aria-live="polite"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              py: 2,
            }}
          >
            <CircularProgress
              size={22}
              aria-label="Memuat absensi"
            />

            <Typography color="text.secondary">
              {periodeLoading
                ? "Memuat periode akademik..."
                : "Memuat data absensi..."}
            </Typography>
          </Box>
        ) : periodeError || loadError ? null : santriTampil.length === 0 ? (
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: "14px",
              borderColor: "#DCE6DC",
            }}
          >
            <Typography
              sx={{
                color: "#1B2A1E",
                fontWeight: 700,
                mb: 0.5,
              }}
            >
              Belum ada santri pada kelas yang diampu
            </Typography>

            <Typography
              variant="body2"
              sx={{ color: "#526756" }}
            >
              Pastikan kelas sudah ditetapkan kepada akun
              pengajar ini dan santri memiliki kelas yang sesuai.
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={1.5}>
            <Typography
              variant="body2"
              sx={{ color: "#526756" }}
            >
              {santriTampil.length} santri aktif dari kelas yang
              diampu
            </Typography>

            {santriTampil.map((itemSantri) => {
              const daftarRiwayat =
                riwayatPerSantri.get(
                  String(itemSantri.id),
                ) || [];

              const jumlah = Object.fromEntries(
                STATUS_ABSENSI.map(({ label }) => [
                  label,
                  0,
                ]),
              );

              for (const riwayat of daftarRiwayat) {
                if (Object.hasOwn(jumlah, riwayat.status)) {
                  jumlah[riwayat.status] += 1;
                }
              }

              const statusTanggalIni = daftarRiwayat.find(
                (item) => item.tanggal === tanggalAbsensi,
              )?.status;

              const key =
                `${itemSantri.id}-${tanggalAbsensi}`;

              return (
                <Paper
                  key={itemSantri.id}
                  variant="outlined"
                  sx={{
                    p: { xs: 1.5, sm: 2 },
                    borderRadius: "14px",
                    borderColor: "#DCE6DC",
                    minWidth: 0,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: {
                        xs: "column",
                        md: "row",
                      },
                      justifyContent: "space-between",
                      gap: 1.5,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="h6"
                        sx={{
                          color: "#1B2A1E",
                          fontWeight: 800,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {itemSantri.nama}
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{
                          color: "#526756",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {itemSantri.id} ·{" "}
                        {itemSantri.kelasNama ||
                          itemSantri.kelas ||
                          kelas.find(
                            (item) =>
                              String(item.id) ===
                              String(itemSantri.kelasId),
                          )?.nama ||
                          "Kelas belum ditentukan"}
                      </Typography>
                    </Box>

                    <Box
                      role="group"
                      aria-label={`Ringkasan absensi ${itemSantri.nama}`}
                      sx={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(4, minmax(0, 1fr))",
                        gap: 1,
                        width: {
                          xs: "100%",
                          md: "min(100%, 440px)",
                        },
                      }}
                    >
                      {STATUS_ABSENSI.map(
                        ({ label, warna }) => (
                          <Box
                            key={label}
                            sx={{
                              p: 1,
                              borderRadius: "9px",
                              backgroundColor: "#F4F7F4",
                              textAlign: "center",
                              minWidth: 0,
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                display: "block",
                                color: "#526756",
                                fontWeight: 600,
                              }}
                            >
                              {label}
                            </Typography>

                            <Typography
                              sx={{
                                color:
                                  warna === "success"
                                    ? "#1D5A31"
                                    : `${warna}.dark`,
                                fontWeight: 800,
                                lineHeight: 1.3,
                              }}
                            >
                              {jumlah[label]}
                            </Typography>
                          </Box>
                        ),
                      )}
                    </Box>
                  </Box>

                  <Box sx={{ mt: 1.5 }}>
                    <Typography
                      component="p"
                      variant="body2"
                      sx={{
                        color: "#1B2A1E",
                        fontWeight: 700,
                        mb: 1,
                      }}
                    >
                      {bisaMengisi
                        ? `Isi status untuk ${formatTanggal(
                            tanggalAbsensi,
                          )}`
                        : "Status pada tanggal terpilih"}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 1,
                      }}
                    >
                      {STATUS_ABSENSI.map(
                        ({ label, warna }) => (
                          <Button
                            key={label}
                            variant={
                              statusTanggalIni === label
                                ? "contained"
                                : "outlined"
                            }
                            color={warna}
                            disabled={
                              !bisaMengisi ||
                              !tanggalAbsensi ||
                              savingKey !== ""
                            }
                            onClick={() =>
                              simpanStatus(itemSantri, label)
                            }
                            aria-label={`Tandai ${itemSantri.nama} ${label} pada ${formatTanggal(
                              tanggalAbsensi,
                            )}`}
                            sx={{
                              minHeight: 44,
                              minWidth: {
                                xs: "calc(50% - 4px)",
                                sm: 92,
                              },
                            }}
                          >
                            {savingKey === key
                              ? "Menyimpan..."
                              : label}
                          </Button>
                        ),
                      )}
                    </Box>
                  </Box>
                </Paper>
              );
            })}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

export default function AbsensiPengajar({
  pengguna,
  onNavigate,
  onLogout,
}) {
  const [ulangan, setUlangan] = useState(0);

  const [data, setData] = useState({
    key: -1,
    kelas: [],
    santri: [],
    error: "",
  });

  const loading = data.key !== ulangan;

  const error =
    data.key === ulangan ? data.error : "";

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      getKelas(controller.signal),
      getSantri(controller.signal),
    ])
      .then(([semuaKelas, semuaSantri]) => {
        if (
          ![semuaKelas, semuaSantri].every(Array.isArray)
        ) {
          throw new Error(
            "Respons data kelas atau santri tidak valid.",
          );
        }

        if (controller.signal.aborted) return;

        // Gunakan ID pengajar dari tabel pengajar,
        // bukan ID akun users.
        const pengajarId = pengguna?.pengajarId;
        const cabangId = pengguna?.cabangId;

        if (!pengajarId) {
          throw new Error(
            "ID pengajar tidak ditemukan pada akun yang login.",
          );
        }

        // Ambil kelas yang ditugaskan kepada pengajar ini.
        const kelasPengajar = semuaKelas.filter(
          (item) =>
            String(item.pengajarId) === String(pengajarId) &&
            String(item.cabangId) === String(cabangId),
        );

        // Ambil ID kelas yang diampu.
        const idKelasPengajar = new Set(
          kelasPengajar.map((item) => String(item.id)),
        );

        // Ambil santri yang berada di kelas pengajar tersebut.
        const santriPengajar = semuaSantri.filter(
          (item) =>
            idKelasPengajar.has(String(item.kelasId)) &&
            String(item.cabangId) === String(cabangId),
        );

        setData({
          key: ulangan,
          kelas: kelasPengajar,
          santri: santriPengajar,
          error: "",
        });
      })
      .catch((loadError) => {
        if (
          !controller.signal.aborted &&
          loadError.name !== "AbortError"
        ) {
          setData({
            key: ulangan,
            kelas: [],
            santri: [],
            error:
              loadError.message ||
              "Data kelas dan santri gagal dimuat.",
          });
        }
      });

    return () => controller.abort();
  }, [
    ulangan,
    pengguna?.pengajarId,
    pengguna?.cabangId,
  ]);

  return (
    <LayoutPengajar
      pengguna={pengguna}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 1280,
          mx: "auto",
          pb: 4,
        }}
      >
        {loading ? (
          <Box
            role="status"
            aria-live="polite"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              py: 3,
            }}
          >
            <CircularProgress
              size={22}
              aria-label="Memuat data absensi"
            />

            <Typography color="text.secondary">
              Memuat data kelas dan santri...
            </Typography>
          </Box>
        ) : error ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                onClick={() =>
                  setUlangan((sebelumnya) => sebelumnya + 1)
                }
                sx={{ minHeight: 44 }}
              >
                Coba lagi
              </Button>
            }
          >
            {error}
          </Alert>
        ) : (
          <AbsensiPengajarRoster
            kelas={data.kelas}
            santri={data.santri}
          />
        )}
      </Box>
    </LayoutPengajar>
  );
}
