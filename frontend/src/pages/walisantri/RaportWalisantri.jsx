import { useMemo, useState } from "react";
import {
  Close,
  EmojiEventsOutlined,
  MenuBook,
  PrintOutlined,
  VisibilityOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import LayoutWalisantri from "../../components/walisantri/LayoutWalisantri";
import { useRaport } from "../../context/RaportContext";

const hitungRataRata = (nilai = []) => {
  const nilaiTerisi = nilai.filter(
    (item) =>
      item.nilai !== null &&
      item.nilai !== undefined &&
      item.nilai !== "" &&
      Number.isFinite(Number(item.nilai))
  );

  return nilaiTerisi.length
    ? (
        nilaiTerisi.reduce((total, item) => total + Number(item.nilai), 0) /
        nilaiTerisi.length
      ).toFixed(1)
    : "—";
};

const getPredikat = (nilai) => {
  if (nilai === null || nilai === undefined || nilai === "") return "—";

  const angka = Number(nilai);

  if (angka >= 90) return "A";
  if (angka >= 80) return "B";
  if (angka >= 70) return "C";
  return "D";
};

const getCatatan = (item) =>
  item.catatan ||
  (item.nilai === null || item.nilai === undefined
    ? "Belum ada penilaian."
    : "Belum ada catatan perkembangan.");

export default function RaportWalisantri({ pengguna, onLogout }) {
  const theme = useTheme();

  const santriId =
    pengguna?.santriId ||
    (pengguna?.id === "WALI001" ? "RSQ006" : null);

  const {
    raport: semuaRaport,
    loading,
    error,
    muatUlang,
  } = useRaport();

  const riwayatRaport = useMemo(
    () =>
      semuaRaport
        .filter((item) => item.nis === santriId)
        .sort((a, b) => {
          const tahun = b.tahunAjaran.localeCompare(a.tahunAjaran);

          if (tahun) return tahun;

          const urutanSemester = { Genap: 2, Ganjil: 1 };

          return (
            (urutanSemester[b.semester] || 0) -
            (urutanSemester[a.semester] || 0)
          );
        }),
    [semuaRaport, santriId]
  );

  const raport = riwayatRaport[0];

  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [raportTerpilih, setRaportTerpilih] = useState(null);

  const rataRata = useMemo(
    () => (raport ? hitungRataRata(raport.nilai) : "—"),
    [raport]
  );

  const inisial = raport?.nama
    ?.split(" ")
    .map((bagian) => bagian[0])
    .slice(0, 2)
    .join("");

  const cetakRaport = () => {
    if (!raportTerpilih) return;

    window.print();
  };

  return (
    <LayoutWalisantri pengguna={pengguna} onLogout={onLogout}>
      <Stack
        spacing={3.5}
        sx={{ width: "100%", maxWidth: 1280, mx: "auto", pb: 4 }}
      >
        <Box className="no-print">
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            Raport & Laporan Belajar Ananda
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Lihat rangkuman nilai dan catatan perkembangan belajar santri.
          </Typography>
        </Box>

        {loading ? (
          <Alert severity="info" className="no-print">
            Memuat raport dari nilai yang tersimpan...
          </Alert>
        ) : error ? (
          <Alert
            severity="error"
            className="no-print"
            action={
              <Button color="inherit" size="small" onClick={muatUlang}>
                Muat ulang
              </Button>
            }
          >
            Raport gagal dimuat: {error}
          </Alert>
        ) : !raport ? (
          <Paper
            elevation={0}
            className="no-print"
            sx={{
              p: 3,
              borderRadius: `${theme.shape.borderRadius + 4}px`,
              textAlign: "center",
            }}
          >
            <Typography variant="h6" sx={{ mb: 0.5 }}>
              Raport belum tersedia
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Raport untuk santri yang terhubung ke akun wali ini belum
              tersedia. Silakan hubungi pengajar atau administrator.
            </Typography>
          </Paper>
        ) : (
          <>
            <Box
              className="no-print"
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(3, minmax(0, 1fr))",
                },
                gap: 2.5,
              }}
            >
              {[
                {
                  label: "Raport Ananda",
                  nilai: riwayatRaport.length,
                  keterangan: "Tahun ajaran tersimpan",
                  icon: MenuBook,
                  color: theme.palette.primary.main,
                  bg: theme.palette.success.light,
                },
                {
                  label: "Aspek Penilaian",
                  nilai: raport.nilai.length,
                  keterangan: "Mata pelajaran",
                  icon: EmojiEventsOutlined,
                  color: theme.palette.secondary.dark,
                  bg: theme.palette.warning.light,
                },
                {
                  label: "Rata-rata Nilai",
                  nilai: rataRata,
                  keterangan: "Rata-rata penilaian",
                  icon: EmojiEventsOutlined,
                  color: theme.palette.info.main,
                  bg: theme.palette.info.light,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <Card key={item.label} sx={{ p: 2.5 }}>
                    <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
                      <Stack
                        direction="row"
                        sx={{
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ fontWeight: 600, mb: 0.5 }}
                          >
                            {item.label}
                          </Typography>

                          <Typography variant="h5" sx={{ fontWeight: 800 }}>
                            {item.nilai}
                          </Typography>

                          <Typography variant="caption" color="text.secondary">
                            {item.keterangan}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: `${theme.shape.borderRadius}px`,
                            color: item.color,
                            bgcolor: item.bg,
                          }}
                        >
                          <Icon />
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}
            </Box>

            <Paper
              elevation={0}
              className="no-print"
              sx={{
                borderRadius: `${theme.shape.borderRadius + 4}px`,
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  p: { xs: 2.5, sm: 3 },
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  borderBottom: `1px solid ${theme.palette.divider}`,
                }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar sx={{ bgcolor: "primary.main", fontWeight: 700 }}>
                    {inisial}
                  </Avatar>

                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {raport.nama}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {raport.nis} · Kelas {raport.kelas}
                    </Typography>
                  </Box>
                </Stack>

                <Button
                  variant="contained"
                  startIcon={<VisibilityOutlined />}
                  onClick={() => {
                    setRaportTerpilih(raport);
                    setDialogTerbuka(true);
                  }}
                >
                  Lihat Raport Terbaru
                </Button>
              </Box>

              <TableContainer>
                <Table sx={{ minWidth: 680 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell align="center" sx={{ width: 60 }}>
                        NO
                      </TableCell>
                      <TableCell>ASPEK PENILAIAN</TableCell>
                      <TableCell align="center">NILAI</TableCell>
                      <TableCell align="center">PREDIKAT</TableCell>
                      <TableCell>CATATAN PERKEMBANGAN</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {raport.nilai.map((item, index) => (
                      <TableRow key={item.pelajaran} hover>
                        <TableCell align="center">{index + 1}</TableCell>

                        <TableCell sx={{ fontWeight: 600 }}>
                          {item.pelajaran}
                        </TableCell>

                        <TableCell align="center" sx={{ fontWeight: 800 }}>
                          {item.nilai === null ? "Belum diisi" : item.nilai}
                        </TableCell>

                        <TableCell align="center">
                          <Chip
                            label={item.predikat || "—"}
                            size="small"
                            color={item.predikat === "A" ? "success" : "info"}
                          />
                        </TableCell>

                        <TableCell>{getCatatan(item)}</TableCell>
                      </TableRow>
                    ))}

                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontWeight: 800 }}>
                        Rata-rata Nilai Keseluruhan
                      </TableCell>

                      <TableCell
                        align="center"
                        sx={{ fontWeight: 800, color: "primary.main" }}
                      >
                        {rataRata}
                      </TableCell>

                      <TableCell align="center">
                        <Chip label="Rata-rata" size="small" />
                      </TableCell>

                      <TableCell>
                        Tahun Ajaran {raport.tahunAjaran} · Semester{" "}
                        {raport.semester}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            <Paper
              elevation={0}
              className="no-print"
              sx={{
                borderRadius: `${theme.shape.borderRadius + 4}px`,
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  p: { xs: 2.5, sm: 3 },
                  borderBottom: `1px solid ${theme.palette.divider}`,
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Riwayat Raport
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Arsip raport ananda berdasarkan tahun ajaran dan semester.
                </Typography>
              </Box>

              <TableContainer>
                <Table sx={{ minWidth: 620 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Tahun Ajaran</TableCell>
                      <TableCell>Semester</TableCell>
                      <TableCell align="center">Rata-rata</TableCell>
                      <TableCell align="center">Aspek</TableCell>
                      <TableCell align="center">Aksi</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {riwayatRaport.map((item) => (
                      <TableRow
                        key={`${item.tahunAjaran}-${item.semester}`}
                        hover
                      >
                        <TableCell sx={{ fontWeight: 700 }}>
                          {item.tahunAjaran}
                        </TableCell>

                        <TableCell>{item.semester}</TableCell>

                        <TableCell align="center" sx={{ fontWeight: 700 }}>
                          {hitungRataRata(item.nilai)}
                        </TableCell>

                        <TableCell align="center">
                          {item.nilai.length}
                        </TableCell>

                        <TableCell align="center">
                          <Button
                            size="small"
                            startIcon={<VisibilityOutlined />}
                            onClick={() => {
                              setRaportTerpilih(item);
                              setDialogTerbuka(true);
                            }}
                          >
                            Lihat
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </>
        )}

        <Dialog
          open={dialogTerbuka}
          onClose={() => setDialogTerbuka(false)}
          fullWidth
          maxWidth="md"
          className="no-print"
        >
          <DialogTitle sx={{ pr: 7 }}>
            Raport Hasil Belajar Tahfidz & Agama Islam

            <IconButton
              aria-label="Tutup raport"
              onClick={() => setDialogTerbuka(false)}
              sx={{ position: "absolute", right: 12, top: 12 }}
            >
              <Close />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            {raportTerpilih && (
              <Stack spacing={2.5}>
                <Typography variant="body2" color="text.secondary">
                  Nama Santri: <strong>{raportTerpilih.nama}</strong> · NIS:{" "}
                  <strong>{raportTerpilih.nis}</strong> · Kelas{" "}
                  {raportTerpilih.kelas}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Tahun Ajaran {raportTerpilih.tahunAjaran} (
                  {raportTerpilih.semester}) · Pengajar:{" "}
                  {raportTerpilih.pengajar || "-"}
                </Typography>

                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>ASPEK PENILAIAN</TableCell>
                        <TableCell align="center">NILAI</TableCell>
                        <TableCell align="center">PREDIKAT</TableCell>
                        <TableCell>CATATAN</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {raportTerpilih.nilai.map((item) => (
                        <TableRow key={item.pelajaran}>
                          <TableCell>{item.pelajaran}</TableCell>

                          <TableCell align="center">
                            {item.nilai === null ? "Belum diisi" : item.nilai}
                          </TableCell>

                          <TableCell align="center">
                            {item.predikat || "—"}
                          </TableCell>

                          <TableCell>{getCatatan(item)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Typography
                  variant="h6"
                  sx={{ textAlign: "right", color: "primary.main" }}
                >
                  Rata-rata: {hitungRataRata(raportTerpilih.nilai)}
                </Typography>
              </Stack>
            )}
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDialogTerbuka(false)}>Tutup</Button>

            <Button
              variant="contained"
              startIcon={<PrintOutlined />}
              onClick={cetakRaport}
            >
              Cetak Raport
            </Button>
          </DialogActions>
        </Dialog>

        {/* AREA KHUSUS DOKUMEN CETAK */}
        {raportTerpilih && (
          <Box className="print-area">
            <Box className="print-header">
              <Typography className="print-brand">
                RUMAH SAHABAT QUR'AN
              </Typography>

              <Typography className="print-subtitle">
                BATAM
              </Typography>

              <Typography className="print-tagline">
                Menginspirasi Generasi Qur'ani
              </Typography>
            </Box>

            <Box className="print-divider" />

            <Typography className="print-title">
              RAPOR HASIL BELAJAR
            </Typography>

            <Typography className="print-title-sub">
              TAHFIDZ & AGAMA ISLAM
            </Typography>

            <Typography className="print-period">
              Tahun Ajaran {raportTerpilih.tahunAjaran} · Semester{" "}
              {raportTerpilih.semester}
            </Typography>

            <table className="print-identity">
              <tbody>
                <tr>
                  <td>Nama Santri</td>
                  <td>: {raportTerpilih.nama}</td>
                  <td>NIS</td>
                  <td>: {raportTerpilih.nis}</td>
                </tr>
                <tr>
                  <td>Kelas</td>
                  <td>: {raportTerpilih.kelas}</td>
                  <td>Pengajar</td>
                  <td>: {raportTerpilih.pengajar || "-"}</td>
                </tr>
              </tbody>
            </table>

            <Typography className="print-section-title">
              A. HASIL PENILAIAN
            </Typography>

            <table className="print-table">
              <thead>
                <tr>
                  <th style={{ width: "7%" }}>No.</th>
                  <th style={{ width: "25%" }}>Aspek Penilaian</th>
                  <th style={{ width: "12%" }}>Nilai</th>
                  <th style={{ width: "13%" }}>Predikat</th>
                  <th>Catatan Perkembangan</th>
                </tr>
              </thead>

              <tbody>
                {raportTerpilih.nilai.map((item, index) => (
                  <tr key={item.pelajaran}>
                    <td className="print-center">{index + 1}</td>
                    <td>{item.pelajaran}</td>
                    <td className="print-center">
                      {item.nilai === null || item.nilai === undefined
                        ? "Belum diisi"
                        : item.nilai}
                    </td>
                    <td className="print-center">
                      {item.predikat || getPredikat(item.nilai)}
                    </td>
                    <td>{getCatatan(item)}</td>
                  </tr>
                ))}

                <tr className="print-average">
                  <td colSpan="2">Rata-rata Nilai Keseluruhan</td>
                  <td className="print-center">
                    {hitungRataRata(raportTerpilih.nilai)}
                  </td>
                  <td className="print-center">—</td>
                  <td>
                    Tahun Ajaran {raportTerpilih.tahunAjaran} · Semester{" "}
                    {raportTerpilih.semester}
                  </td>
                </tr>
              </tbody>
            </table>

            <Typography className="print-section-title">
              B. CATATAN PERKEMBANGAN
            </Typography>

            <Box className="print-notes">
              {raportTerpilih.nilai.map((item) => (
                <Box key={item.pelajaran} className="print-note-item">
                  <strong>{item.pelajaran}:</strong> {getCatatan(item)}
                </Box>
              ))}
            </Box>

            <Box className="print-signatures">
              <Box>
                <Typography>Orang Tua / Wali Santri</Typography>
                <Box className="print-sign-space" />
                <Typography>( ................................ )</Typography>
              </Box>

              <Box>
                <Typography>Pengajar Pembimbing</Typography>
                <Box className="print-sign-space" />
                <Typography>
                  ( {raportTerpilih.pengajar || "........................"} )
                </Typography>
              </Box>
            </Box>

            <Box className="print-footer">
              Dokumen raport Rumah Sahabat Qur'an Batam
            </Box>
          </Box>
        )}

        <style>
          {`
            .print-area {
              display: none;
            }

            @page {
              size: A4 portrait;
              margin: 15mm;
            }

            @media print {
              html,
              body {
                width: 210mm !important;
                min-width: 0 !important;
                background: #ffffff !important;
                margin: 0 !important;
                padding: 0 !important;
              }

              body * {
                visibility: hidden !important;
              }

              .print-area,
              .print-area * {
                visibility: visible !important;
              }

              .print-area {
                display: block !important;
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                color: #222222 !important;
                background: #ffffff !important;
                font-family: Arial, Helvetica, sans-serif !important;
                font-size: 10pt !important;
                line-height: 1.45 !important;
              }

              .print-header {
                text-align: center;
                margin-bottom: 8px;
              }

              .print-brand {
                font-size: 18pt !important;
                font-weight: 800 !important;
                letter-spacing: 1px !important;
                color: #30442e !important;
              }

              .print-subtitle {
                font-size: 11pt !important;
                font-weight: 700 !important;
              }

              .print-tagline {
                font-size: 9pt !important;
                font-style: italic !important;
                margin-top: 3px !important;
              }

              .print-divider {
                border-top: 3px double #30442e;
                margin: 12px 0 18px;
              }

              .print-title {
                text-align: center;
                font-size: 15pt !important;
                font-weight: 800 !important;
                margin-bottom: 2px !important;
              }

              .print-title-sub {
                text-align: center;
                font-size: 11pt !important;
                font-weight: 700 !important;
              }

              .print-period {
                text-align: center;
                font-size: 10pt !important;
                margin: 5px 0 20px !important;
              }

              .print-identity {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
                font-size: 9.5pt;
              }

              .print-identity td {
                padding: 5px 4px;
                vertical-align: top;
              }

              .print-identity td:nth-child(odd) {
                width: 17%;
                font-weight: 700;
              }

              .print-section-title {
                font-size: 10pt !important;
                font-weight: 800 !important;
                margin: 16px 0 8px !important;
              }

              .print-table {
                width: 100%;
                border-collapse: collapse;
                table-layout: fixed;
                font-size: 9pt;
              }

              .print-table th,
              .print-table td {
                border: 1px solid #555555;
                padding: 7px 6px;
                vertical-align: top;
                overflow-wrap: anywhere;
              }

              .print-table th {
                background: #e9eee6 !important;
                color: #263c27 !important;
                text-align: center;
                font-weight: 700;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }

              .print-center {
                text-align: center;
              }

              .print-average {
                font-weight: 800;
                background: #f1f3ef !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }

              .print-notes {
                border: 1px solid #aaaaaa;
                padding: 9px 12px;
              }

              .print-note-item {
                margin-bottom: 6px;
                overflow-wrap: anywhere;
              }

              .print-note-item:last-child {
                margin-bottom: 0;
              }

              .print-signatures {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 30px;
                margin-top: 35px;
                text-align: center;
                font-size: 9.5pt;
              }

              .print-sign-space {
                height: 55px;
              }

              .print-footer {
                border-top: 1px solid #cccccc;
                margin-top: 30px;
                padding-top: 8px;
                text-align: center;
                color: #666666 !important;
                font-size: 8pt !important;
              }

              .print-table tr {
                break-inside: avoid;
                page-break-inside: avoid;
              }
            }
          `}
        </style>
      </Stack>
    </LayoutWalisantri>
  );
}