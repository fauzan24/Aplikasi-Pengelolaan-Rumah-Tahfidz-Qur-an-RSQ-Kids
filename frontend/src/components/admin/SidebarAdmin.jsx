import {
  MenuBook,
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
} from "@mui/icons-material";

import {
  Box,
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

import { Link, NavLink } from "react-router-dom";
import { usePeriodeAkademik } from "../../context/PeriodeAkademikContext";

const menuAdmin = [
  { label: "Beranda", to: "/admin/dashboard", icon: DashboardOutlined },
  { label: "Data Santri", to: "/admin/data-santri", icon: PeopleAltOutlined },
  { label: "Kelola Cabang", to: "/admin/kelola-cabang", icon: BusinessOutlined },
  { label: "Data Pengajar", to: "/admin/data-pengajar", icon: SchoolOutlined },
  { label: "Daftar Kelas", to: "/admin/daftar-kelas", icon: ClassOutlined },
  { label: "Absensi Santri", to: "/admin/absensi", icon: HowToRegOutlined },
  { label: "Input Nilai", to: "/admin/input-nilai", icon: EditOutlined },
  { label: "Progres Belajar", to: "/admin/progres-belajar", icon: AssessmentOutlined },
  { label: "Pembayaran SPP", to: "/admin/pembayaran-spp", icon: CreditCardOutlined },
  {
    label: "Verifikasi Pembayaran SPP",
    to: "/admin/verifikasi-pembayaran-spp",
    icon: FactCheckOutlined,
  },
  { label: "Raport", to: "/admin/raport", icon: DescriptionOutlined },
  {
    label: "Pengaturan Tahun Ajaran",
    to: "/admin/pengaturan",
    icon: SettingsOutlined,
  },
];

const drawerWidth = 260;

export default function SidebarAdmin({ isOpen = false, onClose }) {
  const isMobile = useMediaQuery("(max-width:900px)");
  const { periode } = usePeriodeAkademik();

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
        disablePadding
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 0.75,
        }}
      >
        {menuAdmin.map(({ label, to, icon: Icon }) => (
          <ListItemButton
            key={label}
            component={NavLink}
            to={to}
            onClick={onClose}
            sx={{
              minHeight: 46,
              px: 2,
              borderRadius: "12px",
              color: "#C2D9C7",
              transition: "all 0.2s ease",

              "& .MuiListItemIcon-root": {
                minWidth: 36,
                color: "#A2C1A8",
                transition: "color 0.2s ease",
              },

              "& .MuiListItemText-primary": {
                fontSize: "0.88rem",
                fontWeight: 500,
              },

              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                color: "#FFFFFF",
                "& .MuiListItemIcon-root": {
                  color: "#FFFFFF",
                },
              },

              "&.active": {
                backgroundColor: "#2E6F40",
                color: "#FFFFFF",
                fontWeight: 700,
                boxShadow: "0 4px 14px rgba(46, 111, 64, 0.4)",

                "& .MuiListItemIcon-root": {
                  color: "#FBBF24",
                },

                "& .MuiListItemText-primary": {
                  fontWeight: 700,
                },
              },
            }}
          >
            <ListItemIcon>
              <Icon fontSize="small" />
            </ListItemIcon>

            <ListItemText primary={label} />
          </ListItemButton>
        ))}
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