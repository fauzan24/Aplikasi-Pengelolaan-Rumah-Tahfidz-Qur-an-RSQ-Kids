import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BusinessOutlined,
  ClassOutlined,
  GroupsOutlined,
  SchoolOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { gsap } from "gsap";
import Lenis from "lenis";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../../components/admin/LayoutAdmin";
import { getCabang } from "../../api/cabang";
import { getKelas } from "../../api/kelas";
import { getPengajar } from "../../api/pengajar";
import { getSantri } from "../../api/santri";

const formatJumlah = (jumlah) => new Intl.NumberFormat("id-ID").format(jumlah);

const hitungPerCabang = (data, cabangId) =>
  data.filter((item) => String(item.cabangId) === String(cabangId)).length;

const getErrorMessage = (error) =>
  error instanceof Error ? error.message : "Statistik dashboard gagal dimuat.";

export default function DashboardAdmin({ onNavigate, onLogout }) {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const [cabang, setCabang] = useState([]);
  const [santri, setSantri] = useState([]);
  const [pengajar, setPengajar] = useState([]);
  const [kelas, setKelas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [prefersReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  const fetchStatistik = useCallback(async (signal) => {
    const [dataCabang, dataSantri, dataPengajar, dataKelas] = await Promise.all([
      getCabang(signal),
      getSantri(signal),
      getPengajar(signal),
      getKelas(signal),
    ]);

    if (![dataCabang, dataSantri, dataPengajar, dataKelas].every(Array.isArray)) {
      throw new Error("Respons statistik dari server tidak valid.");
    }

    return { dataCabang, dataSantri, dataPengajar, dataKelas };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchStatistik(controller.signal)
      .then(({ dataCabang, dataSantri, dataPengajar, dataKelas }) => {
        if (controller.signal.aborted) return;
        setCabang(dataCabang);
        setSantri(dataSantri);
        setPengajar(dataPengajar);
        setKelas(dataKelas);
      })
      .catch((error) => {
        if (!controller.signal.aborted && error.name !== "AbortError") {
          setLoadError(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [fetchStatistik, refreshKey]);

  useEffect(() => {
    if (prefersReducedMotion || !heroRef.current) return undefined;

    const context = gsap.context(() => {
      gsap.fromTo(
        heroRef.current,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out" },
      );
    });

    return () => context.revert();
  }, [prefersReducedMotion]);

  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: !prefersReducedMotion,
    });

    return () => lenis.destroy();
  }, [prefersReducedMotion]);

  const statistik = useMemo(
    () => [
      { label: "Total Cabang", jumlah: cabang.length, icon: BusinessOutlined },
      { label: "Total Santri", jumlah: santri.length, icon: GroupsOutlined },
      { label: "Total Pengajar", jumlah: pengajar.length, icon: SchoolOutlined },
      { label: "Total Kelas", jumlah: kelas.length, icon: ClassOutlined },
    ],
    [cabang.length, kelas.length, pengajar.length, santri.length],
  );

  return (
    <LayoutAdmin onNavigate={onNavigate} onLogout={onLogout}>
      <Stack
        spacing={{ xs: 2.5, md: 3.5 }}
        sx={{ width: "100%", maxWidth: 1280, mx: "auto", pb: 4 }}
      >
        <Paper
          ref={heroRef}
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 4 },
            borderRadius: "20px",
            background: "linear-gradient(135deg, #2E6F40 0%, #1B4527 100%)",
            color: "#FFFFFF",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
              gap: 2.5,
            }}
          >
            <Box>
              <Typography
                component="p"
                sx={{
                  color: "#FFE082",
                  fontWeight: 800,
                  fontSize: "0.75rem",
                  letterSpacing: "0.06em",
                  mb: 1.5,
                }}
              >
                PUSAT KONTROL ADMINISTRATOR
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: "#FFF",
                  mb: 0.75,
                  fontSize: "clamp(1.5rem, 3vw, 2.125rem)",
                }}
              >
                Ahlan wa Sahlan, Administrator
              </Typography>
              <Typography variant="body2" sx={{ color: "#F0F5F0", maxWidth: 560 }}>
                Pantau jumlah santri, pengajar, dan kelas pada setiap cabang Rumah Sahabat
                Qur&apos;an RSQ-Kids Batam.
              </Typography>
            </Box>

            <Button
              variant="contained"
              onClick={() => navigate("/admin/kelola-cabang")}
              sx={{
                minHeight: 44,
                backgroundColor: "#F59E0B",
                color: "#1B2A1E",
                fontWeight: 700,
                px: 2.5,
                borderRadius: "10px",
                "&:hover": { backgroundColor: "#D97706" },
                "&:active": { backgroundColor: "#B45309" },
              }}
            >
              Kelola Cabang
            </Button>
          </Box>
        </Paper>

        {loading ? (
          <Box
            role="status"
            aria-live="polite"
            sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 3 }}
          >
            <CircularProgress size={22} aria-label="Memuat statistik" />
            <Typography color="text.secondary">Memuat statistik dari database...</Typography>
          </Box>
        ) : loadError ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                onClick={() => {
                  setLoading(true);
                  setLoadError("");
                  setRefreshKey((key) => key + 1);
                }}
                sx={{ minHeight: 44 }}
              >
                Coba lagi
              </Button>
            }
          >
            Statistik gagal dimuat: {loadError}
          </Alert>
        ) : (
          <>
            <Box
              component="section"
              aria-label="Statistik keseluruhan"
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",
                  sm: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(4, minmax(0, 1fr))",
                },
                gap: { xs: 1.5, sm: 2 },
              }}
            >
              {statistik.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.35,
                      delay: prefersReducedMotion ? 0 : index * 0.06,
                    }}
                  >
                    <Card
                      sx={{
                        height: "100%",
                        border: "1px solid #E1E9E1",
                        borderRadius: "14px",
                        boxShadow: "none",
                        "&:hover": { borderColor: "#91B497" },
                      }}
                    >
                      <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            gap: 2,
                          }}
                        >
                          <Box>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600, color: "#526756", mb: 1 }}
                            >
                              {item.label}
                            </Typography>
                            <Typography
                              variant="h3"
                              sx={{ fontWeight: 800, color: "#1A251D", lineHeight: 1.1 }}
                            >
                              {formatJumlah(item.jumlah)}
                            </Typography>
                          </Box>
                          <Box
                            aria-hidden="true"
                            sx={{
                              width: 44,
                              height: 44,
                              borderRadius: "12px",
                              backgroundColor: "#EBF5ED",
                              color: "#2E6F40",
                              display: "grid",
                              placeItems: "center",
                              flexShrink: 0,
                            }}
                          >
                            <Icon sx={{ fontSize: 22 }} />
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </Box>

            <Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="h5" sx={{ color: "#1B2A1E", fontWeight: 800 }}>
                  Statistik Setiap Cabang
                </Typography>
                <Typography variant="body2" sx={{ color: "#526756", mt: 0.5 }}>
                  Rincian santri, pengajar, dan kelas berdasarkan data yang terhubung ke cabang.
                </Typography>
              </Box>

              {cabang.length === 0 ? (
                <Paper
                  variant="outlined"
                  sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: "14px", borderColor: "#DCE6DC" }}
                >
                  <Typography sx={{ color: "#1B2A1E", fontWeight: 700, mb: 0.5 }}>
                    Belum ada cabang terdaftar
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#526756", mb: 2 }}>
                    Tambahkan cabang untuk melihat rincian statistik per wilayah.
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={() => navigate("/admin/kelola-cabang")}
                    sx={{ minHeight: 44, color: "#2E6F40", borderColor: "#2E6F40" }}
                  >
                    Buka Kelola Cabang
                  </Button>
                </Paper>
              ) : (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 290px), 1fr))",
                    gap: 2,
                  }}
                >
                  {cabang.map((item, index) => {
                    const rincian = [
                      { label: "Santri", jumlah: hitungPerCabang(santri, item.id) },
                      { label: "Pengajar", jumlah: hitungPerCabang(pengajar, item.id) },
                      { label: "Kelas", jumlah: hitungPerCabang(kelas, item.id) },
                    ];

                    return (
                      <motion.div
                        key={item.id}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.35,
                          delay: prefersReducedMotion ? 0 : Math.min(index * 0.04, 0.28),
                        }}
                      >
                        <Card
                          sx={{
                            height: "100%",
                            border: "1px solid #E1E9E1",
                            borderRadius: "14px",
                            boxShadow: "none",
                          }}
                        >
                          <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                            <Typography
                              variant="h6"
                              sx={{
                                color: "#1B2A1E",
                                fontWeight: 800,
                                mb: 0.5,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {item.nama}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                color: "#526756",
                                mb: 2.25,
                                minHeight: { xs: 0, sm: 20 },
                                overflowWrap: "anywhere",
                              }}
                            >
                              {item.alamat || "Alamat cabang belum dicantumkan"}
                            </Typography>
                            <Box
                              sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                                gap: 1,
                              }}
                            >
                              {rincian.map((stat) => (
                                <Box
                                  key={stat.label}
                                  sx={{
                                    p: 1.25,
                                    borderRadius: "10px",
                                    backgroundColor: "#F4F7F4",
                                    minWidth: 0,
                                  }}
                                >
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      display: "block",
                                      color: "#526756",
                                      fontWeight: 600,
                                      overflowWrap: "anywhere",
                                    }}
                                  >
                                    {stat.label}
                                  </Typography>
                                  <Typography
                                    variant="h6"
                                    sx={{ color: "#1B2A1E", fontWeight: 800, mt: 0.25 }}
                                  >
                                    {formatJumlah(stat.jumlah)}
                                  </Typography>
                                </Box>
                              ))}
                            </Box>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </Box>
              )}
              <Typography
                variant="caption"
                sx={{ color: "#526756", display: "block", mt: 1.5 }}
              >
                Data yang belum ditautkan ke cabang tetap masuk dalam total keseluruhan.
              </Typography>
            </Box>
          </>
        )}
      </Stack>
    </LayoutAdmin>
  );
}
