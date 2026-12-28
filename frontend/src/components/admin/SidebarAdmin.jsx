import { useState } from "react";
import {
  PeopleAltOutlined,
  SchoolOutlined,
  ClassOutlined,
  AssessmentOutlined,
  CreditCardOutlined,
  DescriptionOutlined,
  Close,
  DashboardOutlined,
  BusinessOutlined,
  EditOutlined,
  SettingsOutlined,
  HowToRegOutlined,
  FactCheckOutlined,
  ManageAccountsOutlined,
  ExpandLess,
  ExpandMore,
} from "@mui/icons-material";

import {
  Box,
  Collapse,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
  Chip,
} from "@mui/material";

import { Link, NavLink, useLocation } from "react-router-dom";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";

const grupMenuAdmin = [
  {
    id: "santri",
    label: "Santri & Akademik",
    icon: PeopleAltOutlined,
    items: [
      { label: "Data Santri", to: "/admin/data-santri", icon: PeopleAltOutlined },
      { label: "Absensi Santri", to: "/admin/absensi", icon: HowToRegOutlined },
      { label: "Input Nilai", to: "/admin/input-nilai", icon: EditOutlined },
      { label: "Progres Belajar", to: "/admin/progres-belajar", icon: AssessmentOutlined },
      { label: "Raport", to: "/admin/raport", icon: DescriptionOutlined },
    ],
  },
  {
    id: "manajemen",
    label: "Manajemen Data",
    icon: BusinessOutlined,
    items: [
      { label: "Kelola Cabang", to: "/admin/kelola-cabang", icon: BusinessOutlined },
      { label: "Data Pengajar", to: "/admin/data-pengajar", icon: SchoolOutlined },
      { label: "Daftar Kelas", to: "/admin/daftar-kelas", icon: ClassOutlined },
      { label: "Kelola Akun", to: "/admin/kelola-akun", icon: ManageAccountsOutlined },
    ],
  },
  {
    id: "keuangan",
    label: "Keuangan & Pengaturan",
    icon: SettingsOutlined,
    items: [
      { label: "Pembayaran SPP", to: "/admin/pembayaran-spp", icon: CreditCardOutlined },
      { label: "Verifikasi Pembayaran SPP", to: "/admin/verifikasi-pembayaran-spp", icon: FactCheckOutlined },
      { label: "Pengaturan Tahun Ajaran", to: "/admin/pengaturan", icon: SettingsOutlined },
    ],
  },
];

const drawerWidth = 260;

export default function SidebarAdmin({ isOpen = false, onClose }) {
  const isMobile = useMediaQuery("(max-width:900px)");
  const { pathname } = useLocation();
  const { periode } = usePeriodeAkademik();
  const [grupTerbuka, setGrupTerbuka] = useState(() => {
    const aktif = grupMenuAdmin.find((grup) =>
      grup.items.some((item) => pathname.startsWith(item.to))
    );
    return aktif ? { [aktif.id]: true } : { santri: true };
  });

  const toggleGrup = (id) => {
    setGrupTerbuka((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const navItemSx = {
    minHeight: 44,
    px: 2,
    borderRadius: "12px",
    color: "#C2D9C7",
    transition: "all 0.2s ease",
    "& .MuiListItemIcon-root": {
      minWidth: 34,
      color: "#A2C1A8",
      transition: "color 0.2s ease",
    },
    "& .MuiListItemText-primary": {
      fontSize: "0.86rem",
      fontWeight: 500,
    },
    "&:hover": {
      backgroundColor: "rgba(255, 255, 255, 0.08)",
      color: "#FFFFFF",
      "& .MuiListItemIcon-root": { color: "#FFFFFF" },
    },
    "&.active": {
      backgroundColor: "#2E6F40",
      color: "#FFFFFF",
      fontWeight: 700,
      boxShadow: "0 4px 14px rgba(46, 111, 64, 0.4)",
      "& .MuiListItemIcon-root": { color: "#FBBF24" },
      "& .MuiListItemText-primary": { fontWeight: 700 },
    },
  };

  const content = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        p: 2.5,
        backgroundColor: "#1E3D25",
        color: "#FFFFFF",
      }}
    >
      {/* Brand Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 3.5,
          px: 1,
        }}
      >
        <Box
          component={Link}
          to="/admin/dashboard"
          onClick={onClose}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            color: "inherit",
            textDecoration: "none",
          }}
        >
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "12px",
              backgroundColor: "#FFFFFF",
              display: "grid",
              placeItems: "center",
              p: 0.35,
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            <Box
              component="img"
              src="/Logo RSQ-Kidz.png"
              alt="Logo RSQ-Kids"
              sx={{
                display: "block",
                width: "100%",
                height: "100%",
                objectFit: "contain",
                objectPosition: "center",
              }}
            />
          </Box>

          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                fontSize: "1.05rem",
                lineHeight: 1.15,
                letterSpacing: "-0.01em",
              }}
            >
              RSQ-Kids
            </Typography>

            <Typography
              variant="caption"
              sx={{
                color: "#A7C4AD",
                fontWeight: 500,
                fontSize: "0.72rem",
              }}
            >
              Admin Management
            </Typography>
          </Box>
        </Box>

        {isMobile && (
          <IconButton
            aria-label="Tutup sidebar"
            onClick={onClose}
            sx={{ color: "#FFF" }}
          >
            <Close fontSize="small" />
          </IconButton>
        )}
      </Box>

      {/* Navigation List */}
      <List
        component="nav"
        aria-label="Navigasi admin"
        disablePadding
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 0.5,
        }}
      >
        <ListItemButton
          component={NavLink}
          to="/admin/dashboard"
          onClick={onClose}
          sx={navItemSx}
        >
          <ListItemIcon>
            <DashboardOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Beranda" />
        </ListItemButton>

        {grupMenuAdmin.map((grup) => {
          const GrupIcon = grup.icon;
          const terbuka = Boolean(grupTerbuka[grup.id]);
          const adaAktif = grup.items.some((item) => pathname.startsWith(item.to));

          return (
            <Box key={grup.id}>
              <ListItemButton
                onClick={() => toggleGrup(grup.id)}
                aria-expanded={terbuka}
                sx={{
                  ...navItemSx,
                  color: adaAktif ? "#FFFFFF" : "#C2D9C7",
                  backgroundColor: adaAktif && !terbuka ? "rgba(46, 111, 64, 0.45)" : "transparent",
                }}
              >
                <ListItemIcon sx={{ color: adaAktif ? "#FBBF24" : "#A2C1A8" }}>
                  <GrupIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={grup.label}
                  slotProps={{
                    primary: {
                      sx: { fontWeight: adaAktif ? 700 : 600 },
                    },
                  }}
                />
                {terbuka ? (
                  <ExpandLess fontSize="small" sx={{ color: "#A2C1A8" }} />
                ) : (
                  <ExpandMore fontSize="small" sx={{ color: "#A2C1A8" }} />
                )}
              </ListItemButton>

              <Collapse in={terbuka} timeout="auto" unmountOnExit>
                <List component="div" disablePadding sx={{ display: "flex", flexDirection: "column", gap: 0.35, pl: 1.5, pt: 0.35 }}>
                  {grup.items.map(({ label, to, icon: ItemIcon }) => (
                    <ListItemButton
                      key={to}
                      component={NavLink}
                      to={to}
                      onClick={onClose}
                      sx={{ ...navItemSx, minHeight: 40, px: 1.5 }}
                    >
                      <ListItemIcon sx={{ minWidth: 30 }}>
                        <ItemIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={label} />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>
            </Box>
          );
        })}
      </List>

      {/* Bottom Academic Year Widget */}
      <Box
        sx={{
          mt: "auto",
          p: 2,
          borderRadius: "14px",
          backgroundColor: "rgba(255, 255, 255, 0.06)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <Chip
          label="TAHUN AJARAN"
          size="small"
          sx={{
            height: 20,
            fontSize: "0.65rem",
            fontWeight: 800,
            backgroundColor: "rgba(245, 158, 11, 0.2)",
            color: "#FBBF24",
            border: "1px solid rgba(245, 158, 11, 0.35)",
            mb: 1,
          }}
        />

        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 700,
            color: "#FFFFFF",
            fontSize: "0.9rem",
          }}
        >
          {periode?.tahunAjaran || "Memuat..."}
        </Typography>

        <Typography
          variant="caption"
          sx={{
            color: "#B3CBBB",
            display: "block",
            fontSize: "0.75rem",
          }}
        >
          Semester {periode?.semester || "…"} · Aktif
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={isMobile ? "temporary" : "permanent"}
      open={isMobile ? isOpen : true}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          border: "none",
          backgroundColor: "#1E3D25",
        },
      }}
    >
      {content}
    </Drawer>
  );
}
