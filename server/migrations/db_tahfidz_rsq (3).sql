-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 23, 2026 at 07:59 AM
-- Server version: 8.4.3
-- PHP Version: 8.3.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_tahfidz_rsq`
--

-- --------------------------------------------------------

--
-- Table structure for table `absensi_santri`
--

CREATE TABLE `absensi_santri` (
  `santri_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tanggal` date NOT NULL,
  `tahun_ajaran` varchar(9) COLLATE utf8mb4_unicode_ci NOT NULL,
  `semester` enum('Ganjil','Genap') COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Hadir','Sakit','Izin','Alfa') COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `absensi_santri`
--

INSERT INTO `absensi_santri` (`santri_id`, `tanggal`, `tahun_ajaran`, `semester`, `status`, `updated_at`) VALUES
('RSQ001', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:48:33'),
('RSQ002', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:48:31'),
('RSQ003', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:48:27'),
('RSQ004', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:48:28'),
('RSQ005', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:48:30'),
('RSQ006', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:26'),
('RSQ006', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:46:04'),
('RSQ006', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:33'),
('RSQ007', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:48:17'),
('RSQ008', '2026-12-01', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:51'),
('RSQ008', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:28'),
('RSQ008', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:02'),
('RSQ008', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:35'),
('RSQ009', '2026-12-01', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:52'),
('RSQ009', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:29'),
('RSQ009', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:08'),
('RSQ009', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:37'),
('RSQ011', '2026-12-01', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:54'),
('RSQ011', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:30'),
('RSQ011', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:10'),
('RSQ011', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:39'),
('RSQ012', '2026-12-01', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:55'),
('RSQ012', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:31'),
('RSQ012', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:11'),
('RSQ012', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:43'),
('RSQ013', '2026-12-01', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:56'),
('RSQ013', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:33'),
('RSQ013', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:13'),
('RSQ013', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:42'),
('RSQ014', '2026-12-01', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:57'),
('RSQ014', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:34'),
('RSQ014', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:14'),
('RSQ014', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:45'),
('RSQ015', '2026-12-01', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:58'),
('RSQ015', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:36'),
('RSQ015', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:16'),
('RSQ015', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:47'),
('RSQ016', '2026-12-01', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:54:00'),
('RSQ016', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:37'),
('RSQ016', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:19'),
('RSQ016', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:49'),
('RSQ017', '2026-12-01', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:54:01'),
('RSQ017', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:39'),
('RSQ017', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:21'),
('RSQ017', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:51'),
('RSQ018', '2026-12-01', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:54:03'),
('RSQ018', '2026-12-21', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 10:49:41'),
('RSQ018', '2026-12-22', '2026/2027', 'Ganjil', 'Hadir', '2026-12-22 01:53:23'),
('RSQ018', '2026-12-23', '2026/2027', 'Ganjil', 'Hadir', '2026-12-23 00:35:54');

-- --------------------------------------------------------

--
-- Table structure for table `arsip_periode_akademik`
--

CREATE TABLE `arsip_periode_akademik` (
  `tahun_ajaran` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `semester` enum('Ganjil','Genap') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `diarsipkan_pada` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `arsip_periode_akademik`
--

INSERT INTO `arsip_periode_akademik` (`tahun_ajaran`, `semester`, `diarsipkan_pada`) VALUES
('2025/2026', 'Genap', '2026-12-16 06:05:15'),
('2027/2028', 'Ganjil', '2026-12-16 06:14:32');

-- --------------------------------------------------------

--
-- Table structure for table `arsip_tahun_ajaran`
--

CREATE TABLE `arsip_tahun_ajaran` (
  `tahun_ajaran` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `diarsipkan_pada` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `arsip_tahun_ajaran`
--

INSERT INTO `arsip_tahun_ajaran` (`tahun_ajaran`, `diarsipkan_pada`) VALUES
('2025/2026', '2026-12-16 05:41:31'),
('2027/2028', '2026-12-16 06:14:32');

-- --------------------------------------------------------

--
-- Table structure for table `cabang`
--

CREATE TABLE `cabang` (
  `id` int NOT NULL,
  `nama` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `alamat` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cabang`
--

INSERT INTO `cabang` (`id`, `nama`, `alamat`, `created_at`) VALUES
(1, 'City Garden', 'Batam Centres', '2026-12-07 07:01:23'),
(2, 'Tembesi', 'Jln Batu Aji', '2026-12-07 07:01:58'),
(3, 'Botania', 'Batam Centre Botania 1', '2026-12-07 15:33:51'),
(4, 'Tiban', 'Perum Cipta Garden', '2026-12-14 08:20:37');

-- --------------------------------------------------------

--
-- Table structure for table `kelas`
--

CREATE TABLE `kelas` (
  `id` int NOT NULL,
  `nama` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `waktu` enum('Pagi','Sore','Malam') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `pengajar_id` int DEFAULT NULL,
  `jadwal` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ruangan` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `cabang_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `kelas`
--

INSERT INTO `kelas` (`id`, `nama`, `waktu`, `pengajar_id`, `jadwal`, `ruangan`, `cabang_id`) VALUES
(1, 'Kelas Pagi 1', 'Pagi', 1, 'Senin - Kamis, 08.00 - 10.00', 'Ruang Abu Bakar', 2),
(2, 'Kelas Sore 1', 'Sore', 3, 'Senin - Kamis, 13.00 - 15.00', 'Ruang Umar bin Khattab', 3),
(3, 'Kelas Malam 1', 'Malam', 1, 'Senin - Kamis, 18.00 - 20.00', 'Ruang Kelas 1', 1),
(4, 'Kelas Sore 2', 'Sore', 2, 'Senin - Kamis, 13.00 - 15.00', 'Ruang Kelas 2', 3),
(5, 'Kelas Pagi 3', 'Pagi', 3, 'Senin - Kamis, 08.00 - 10.00', 'Ruang Kelas 3', 3),
(6, 'Kelas Pagi 4', 'Pagi', 7, 'Senin - Kamis, 08.00 - 10.00', 'Ruang Kelas 4', 3),
(7, 'Kelas Sore 5', 'Sore', 1, 'Senin - Kamis, 13.00 - 15.00', 'Ruang Kelas 5', 3),
(8, 'Kelas Pagi 6', 'Pagi', 9, 'Senin - Kamis, 08.00 - 10.00', 'Ruang Kelas 6', 3),
(9, 'Kelas Pagi 7', 'Pagi', 8, 'Senin - Kamis, 08.00 - 10.00', 'Ruang Kelas 7', 4),
(10, 'Kelas Pagi 2', 'Pagi', 10, 'Senin - Kamis, 08.00 - 10.00', 'Ruang Kelas 8', 1),
(11, 'Kelas Sore 1', 'Sore', 10, 'Senin - Kamis, 13.00 - 15.00', 'Ruang Kelas 3', 1);

-- --------------------------------------------------------

--
-- Table structure for table `nilai_santri`
--

CREATE TABLE `nilai_santri` (
  `id` int NOT NULL,
  `santri_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tahun_ajaran` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `semester` enum('Ganjil','Genap') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `bacaan` tinyint UNSIGNED DEFAULT NULL,
  `doa` tinyint UNSIGNED DEFAULT NULL,
  `tahfidz` tinyint UNSIGNED DEFAULT NULL,
  `hadits` tinyint UNSIGNED DEFAULT NULL,
  `adab` tinyint UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `nilai_santri`
--

INSERT INTO `nilai_santri` (`id`, `santri_id`, `tahun_ajaran`, `semester`, `bacaan`, `doa`, `tahfidz`, `hadits`, `adab`) VALUES
(1, 'RSQ001', '2026/2027', 'Ganjil', 90, 88, 100, 88, 89),
(2, 'RSQ002', '2026/2027', 'Ganjil', 90, 87, 89, 88, 90),
(3, 'RSQ003', '2026/2027', 'Ganjil', 88, NULL, 87, 88, 90),
(4, 'RSQ004', '2026/2027', 'Ganjil', 88, 89, 88, 87, 90),
(5, 'RSQ005', '2026/2027', 'Ganjil', 90, 88, 89, 88, 89),
(6, 'RSQ006', '2026/2027', 'Ganjil', 90, 90, 90, 88, 89),
(11, 'RSQ007', '2026/2027', 'Ganjil', 50, 20, 45, 30, 10),
(12, 'RSQ008', '2026/2027', 'Ganjil', 80, 89, 88, 87, 100),
(16, 'RSQ009', '2026/2027', 'Ganjil', 78, 89, 77, 88, 100),
(17, 'RSQ011', '2026/2027', 'Ganjil', 85, 87, 74, 87, 100),
(18, 'RSQ012', '2026/2027', 'Ganjil', 78, 80, 87, 76, 100),
(19, 'RSQ013', '2026/2027', 'Ganjil', 85, 84, 78, 90, 100),
(20, 'RSQ014', '2026/2027', 'Ganjil', 89, 78, 74, 83, 100),
(21, 'RSQ015', '2026/2027', 'Ganjil', 84, 75, 82, 89, 100),
(22, 'RSQ016', '2026/2027', 'Ganjil', 90, 76, 89, 76, 100),
(23, 'RSQ017', '2026/2027', 'Ganjil', 83, 86, 78, 93, 100),
(24, 'RSQ018', '2026/2027', 'Ganjil', 75, 84, 93, 89, 100);

-- --------------------------------------------------------

--
-- Table structure for table `pembayaran_spp`
--

CREATE TABLE `pembayaran_spp` (
  `santri_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tahun_ajaran` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `bulan` tinyint UNSIGNED NOT NULL,
  `lunas` tinyint(1) NOT NULL DEFAULT '1',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `pembayaran_spp`
--

INSERT INTO `pembayaran_spp` (`santri_id`, `tahun_ajaran`, `bulan`, `lunas`, `updated_at`) VALUES
('RSQ006', '2026/2027', 7, 1, '2026-12-22 10:47:37'),
('RSQ006', '2026/2027', 8, 1, '2026-12-22 10:47:41'),
('RSQ006', '2026/2027', 9, 1, '2026-12-22 10:47:45'),
('RSQ006', '2026/2027', 10, 1, '2026-12-22 10:47:49');

-- --------------------------------------------------------

--
-- Table structure for table `pembayaran_spp_kalender_legacy`
--

CREATE TABLE `pembayaran_spp_kalender_legacy` (
  `id` int NOT NULL,
  `santri_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tahun` smallint UNSIGNED NOT NULL,
  `bulan` tinyint UNSIGNED NOT NULL,
  `nominal` int UNSIGNED NOT NULL DEFAULT '50000',
  `status` enum('Lunas','Belum Lunas','Menunggak','Belum Jatuh Tempo') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Belum Lunas',
  `tanggal_bayar` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pembayaran_spp_kalender_legacy`
--

INSERT INTO `pembayaran_spp_kalender_legacy` (`id`, `santri_id`, `tahun`, `bulan`, `nominal`, `status`, `tanggal_bayar`) VALUES
(1, 'RSQ001', 2026, 4, 50000, 'Menunggak', NULL),
(2, 'RSQ001', 2026, 8, 50000, 'Menunggak', NULL),
(3, 'RSQ002', 2026, 2, 50000, 'Menunggak', NULL),
(4, 'RSQ002', 2026, 5, 50000, 'Menunggak', NULL),
(5, 'RSQ002', 2026, 10, 50000, 'Menunggak', NULL),
(6, 'RSQ004', 2026, 6, 50000, 'Menunggak', NULL),
(7, 'RSQ005', 2026, 1, 50000, 'Menunggak', NULL),
(8, 'RSQ005', 2026, 10, 50000, 'Menunggak', NULL),
(9, 'RSQ006', 2026, 3, 50000, 'Menunggak', NULL),
(10, 'RSQ006', 2026, 9, 50000, 'Menunggak', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `pendaftaran_santri`
--

CREATE TABLE `pendaftaran_santri` (
  `id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `wali_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cabang_id` int DEFAULT NULL,
  `nama_santri` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tempat_lahir` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tanggal_lahir` date NOT NULL,
  `sekolah` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_ayah` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_ibu` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nomor_handphone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `alamat_tempat_tinggal` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Menunggu','Diterima','Ditolak') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Menunggu',
  `tanggal_daftar` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pendaftaran_santri`
--

INSERT INTO `pendaftaran_santri` (`id`, `wali_id`, `cabang_id`, `nama_santri`, `tempat_lahir`, `tanggal_lahir`, `sekolah`, `nama_ayah`, `nama_ibu`, `nomor_handphone`, `alamat_tempat_tinggal`, `status`, `tanggal_daftar`) VALUES
('8db8adab-f66d-4011-bbdd-3cece128f069', 'WALI001', 2, 'Naomi', 'Batam', '2019-06-12', 'SMPN 11 Batam', 'Juned', 'Romlah', '082537432343', 'Batu Aji', 'Menunggu', '2026-12-22 22:32:19'),
('d3377a58-f530-4d5c-b0fa-a46a053cd20e', 'WALI001', 2, 'Naomi', 'Batam', '2019-05-12', 'SMPN 11 Batam', 'Juned', 'Romlah', '082537432343', 'Batu Aji', 'Menunggu', '2026-12-22 23:05:53');

-- --------------------------------------------------------

--
-- Table structure for table `pengajar`
--

CREATE TABLE `admin` (
  `id` int NOT NULL,
  `user_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `jabatan` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Administrator',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `admin` (`id`, `user_id`, `jabatan`, `created_at`) VALUES
(1, 'ADM001', 'Administrator', '2026-12-04 12:24:59');

-- --------------------------------------------------------

--
-- Table structure for table `walisantri`
--

CREATE TABLE `walisantri` (
  `id` int NOT NULL,
  `user_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `hubungan` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Orang Tua',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `walisantri` (`id`, `user_id`, `hubungan`, `created_at`) VALUES
(1, 'WALI001', 'Orang Tua', '2026-12-04 12:24:59'),
(2, 'WALI002', 'Orang Tua', '2026-12-04 12:24:59'),
(3, 'WALI003', 'Orang Tua', '2026-12-04 12:24:59'),
(4, 'WALI004', 'Orang Tua', '2026-12-04 12:24:59'),
(5, 'WALI005', 'Orang Tua', '2026-12-04 12:24:59'),
(6, 'WALI006', 'Orang Tua', '2026-12-04 12:24:59'),
(7, 'WALI007', 'Orang Tua', '2026-12-04 13:35:13'),
(8, 'WALI008', 'Orang Tua', '2026-12-07 15:33:19'),
(9, 'WALI009', 'Orang Tua', '2026-12-20 02:58:27'),
(10, 'WALI010', 'Orang Tua', '2026-12-20 02:59:55'),
(11, 'WALI011', 'Orang Tua', '2026-12-20 02:59:55'),
(12, 'WALI012', 'Orang Tua', '2026-12-20 02:59:55'),
(13, 'WALI013', 'Orang Tua', '2026-12-20 02:59:55'),
(14, 'WALI014', 'Orang Tua', '2026-12-20 02:59:55'),
(15, 'WALI015', 'Orang Tua', '2026-12-20 02:59:55'),
(16, 'WALI016', 'Orang Tua', '2026-12-20 02:59:55'),
(17, 'WALI017', 'Orang Tua', '2026-12-20 02:59:55');

-- --------------------------------------------------------

--
-- Table structure for table `pengajar`
--

CREATE TABLE `pengajar` (
  `id` int NOT NULL,
  `user_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `kode_pengajar` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `jabatan` enum('Pagi','Sore') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pagi',
  `cabang_id` int DEFAULT NULL,
  `bidang` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pengajar`
--

INSERT INTO `pengajar` (`id`, `user_id`, `kode_pengajar`, `jabatan`, `cabang_id`, `bidang`, `created_at`) VALUES
(1, 'PGJ002', NULL, 'Pagi', 1, 'Tahfidz Al-Qur\'an', '2026-12-04 12:24:59'),
(2, 'PGJ003', NULL, 'Pagi', 2, 'Tahfidz Al-Qur\'an', '2026-12-04 12:24:59'),
(3, 'PGJ004', NULL, 'Sore', 1, 'Tahfidz Al-Qur\'an', '2026-12-04 12:24:59'),
(7, 'PGJ005', NULL, 'Pagi', 3, NULL, '2026-12-08 08:34:17'),
(8, 'PGJ006', NULL, 'Pagi', 4, NULL, '2026-12-08 08:50:21'),
(9, 'PGJ007', NULL, 'Pagi', 2, NULL, '2026-12-10 07:56:13'),
(10, 'PGJ001', 'PGJ001', 'Pagi', 1, 'Tahfidz Al-Qur\'an', '2026-12-19 06:01:47');

-- --------------------------------------------------------

--
-- Table structure for table `pengajuan_pembayaran_spp`
--

CREATE TABLE `pengajuan_pembayaran_spp` (
  `id` int NOT NULL,
  `santri_id` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tahun_ajaran` varchar(9) COLLATE utf8mb4_unicode_ci NOT NULL,
  `semester` enum('Ganjil','Genap') COLLATE utf8mb4_unicode_ci NOT NULL,
  `nominal` decimal(12,2) NOT NULL DEFAULT '300000.00',
  `metode_pembayaran` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Transfer Bank',
  `bukti_transfer` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Menunggu Verifikasi','Disetujui','Ditolak') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Menunggu Verifikasi',
  `catatan_admin` text COLLATE utf8mb4_unicode_ci,
  `tanggal_pengajuan` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `tanggal_verifikasi` timestamp NULL DEFAULT NULL,
  `diverifikasi_oleh` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pengajuan_pembayaran_spp`
--

INSERT INTO `pengajuan_pembayaran_spp` (`id`, `santri_id`, `tahun_ajaran`, `semester`, `nominal`, `metode_pembayaran`, `bukti_transfer`, `status`, `catatan_admin`, `tanggal_pengajuan`, `tanggal_verifikasi`, `diverifikasi_oleh`) VALUES
(1, 'RSQ006', '2026/2027', 'Ganjil', '300000.00', 'Transfer Bank', 'bukti-spp-1797998099097-605627843.jpg', 'Menunggu Verifikasi', NULL, '2026-12-23 03:54:59', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `pengaturan_akademik`
--

CREATE TABLE `pengaturan_akademik` (
  `id` tinyint UNSIGNED NOT NULL,
  `tahun_ajaran` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `semester` enum('Ganjil','Genap') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `pengaturan_akademik`
--

INSERT INTO `pengaturan_akademik` (`id`, `tahun_ajaran`, `semester`, `updated_at`) VALUES
(1, '2026/2027', 'Ganjil', '2026-12-16 06:14:32');

-- --------------------------------------------------------

--
-- Table structure for table `progres_hafalan_doa`
--

CREATE TABLE `progres_hafalan_doa` (
  `id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `santri_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tanggal` date NOT NULL,
  `tahun_ajaran` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `semester` enum('Ganjil','Genap') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_doa` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `penilaian_doa` enum('B.L.','L','L.D.A') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'B.L.',
  `paraf_pengajar` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `catatan` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `dibuat_oleh` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `progres_hafalan_doa`
--

INSERT INTO `progres_hafalan_doa` (`id`, `santri_id`, `tanggal`, `tahun_ajaran`, `semester`, `nama_doa`, `penilaian_doa`, `paraf_pengajar`, `catatan`, `dibuat_oleh`, `created_at`) VALUES
('2da3c310-266e-4310-8b27-305321cbed4b', 'RSQ001', '2026-12-15', '2026/2027', 'Ganjil', 'Doa Makan', 'L.D.A', 'Ust. Ahmad', 'Sudah lancar semua', 'Administrator', '2026-12-15 09:01:35'),
('dc292335-52e1-41ef-afc7-7cdb1258f74c', 'RSQ008', '2026-12-22', '2026/2027', 'Ganjil', 'Doa mau tidur', 'L.D.A', 'Ustadzah Aisyah', 'Lanjut ke doa  berikutnya', 'Ustadzah Aisyah', '2026-12-22 01:11:21'),
('RSQ001-hafalan-doa-1', 'RSQ001', '2026-04-15', '2025/2026', 'Genap', 'Doa sebelum makan', 'L', 'Ust. Aisyah', 'Hafalan sudah lancar dan pelafalan jelas.', 'Pengajar', '2026-12-04 12:24:59'),
('RSQ006-hafalan-doa-demo-1', 'RSQ006', '2026-10-29', '2026/2027', 'Ganjil', 'Doa sebelum makan', 'L.D.A', 'Ust. Aisyah', 'Hafalan lancar dan sudah dapat menyebutkan artinya.', 'Pengajar', '2026-12-04 12:24:59');

-- --------------------------------------------------------

--
-- Table structure for table `progres_hafalan_hadist`
--

CREATE TABLE `progres_hafalan_hadist` (
  `id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `santri_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tanggal` date NOT NULL,
  `tahun_ajaran` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `semester` enum('Ganjil','Genap') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_hadist` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `penilaian_hadist` enum('B.L','L','L.D.A.P') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'B.L',
  `catatan` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `dibuat_oleh` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `progres_hafalan_hadist`
--

INSERT INTO `progres_hafalan_hadist` (`id`, `santri_id`, `tanggal`, `tahun_ajaran`, `semester`, `nama_hadist`, `penilaian_hadist`, `catatan`, `dibuat_oleh`, `created_at`) VALUES
('af14a559-9566-44c6-80ea-725015abf6d5', 'RSQ008', '2026-12-22', '2026/2027', 'Ganjil', 'Hadits Larangan Marah', 'L', 'Sudah Lancar', 'Ustadzah Aisyah', '2026-12-22 01:12:10'),
('RSQ006-hafalan-hadist-demo-1', 'RSQ006', '2026-10-30', '2026/2027', 'Ganjil', 'Hadist kebersihan', 'L', 'Lafal hadist sudah lancar. Perlu mengulang arti dan perawi.', 'Pengajar', '2026-12-04 12:24:59');

-- --------------------------------------------------------

--
-- Table structure for table `progres_hafalan_quran`
--

CREATE TABLE `progres_hafalan_quran` (
  `id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `santri_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tanggal` date NOT NULL,
  `tahun_ajaran` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `semester` enum('Ganjil','Genap') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `hal` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `surah` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ayat` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nilai` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `kesalahan` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `keterangan` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paraf_pengajar` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `catatan` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `dibuat_oleh` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `progres_hafalan_quran`
--

INSERT INTO `progres_hafalan_quran` (`id`, `santri_id`, `tanggal`, `tahun_ajaran`, `semester`, `hal`, `surah`, `ayat`, `nilai`, `kesalahan`, `keterangan`, `paraf_pengajar`, `catatan`, `dibuat_oleh`, `created_at`) VALUES
('246f3053-0773-4b77-b090-d5c547be2c09', 'RSQ008', '2026-12-22', '2026/2027', 'Ganjil', '310', 'An-Nas', '1-6', 'A', 'Betul Semua', 'Lanjut ke halaman berikutnya', 'Ustadzah Aisyah', 'Sudah Lancar', 'Ustadzah Aisyah', '2026-12-22 01:10:36'),
('559791ec-e76e-4e87-83c6-aa43cfe15780', 'RSQ001', '2026-12-15', '2026/2027', 'Ganjil', '20', 'Al-Fatihah', '1-2', 'A', 'Betul Semua', 'Lanjut ke halaman berikutnya', 'Ust. Ahmad', 'sudah cukup', 'Administrator', '2026-12-15 08:59:55'),
('RSQ001-hafalan-quran-1', 'RSQ001', '2026-04-13', '2025/2026', 'Genap', '2', 'An-Nas', '1-6', 'Lancar', NULL, NULL, 'Ust. Aisyah', 'Setoran lancar, lanjutkan murojaah mandiri.', 'Pengajar', '2026-12-04 12:24:59'),
('RSQ006-hafalan-quran-demo-1', 'RSQ006', '2026-10-28', '2026/2027', 'Ganjil', '2', 'An-Nas', '1-6', 'Lancar', NULL, NULL, 'Ust. Aisyah', 'Setoran lancar. Tetap rutin murojaah di rumah.', 'Pengajar', '2026-12-04 12:24:59');

-- --------------------------------------------------------

--
-- Table structure for table `progres_tilawah`
--

CREATE TABLE `progres_tilawah` (
  `id` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `santri_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tanggal` date NOT NULL,
  `tahun_ajaran` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `semester` enum('Ganjil','Genap') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `hal` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `surah` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ayat` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nilai` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `kesalahan` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `keterangan` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paraf_pengajar` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `catatan` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `dibuat_oleh` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `progres_tilawah`
--

INSERT INTO `progres_tilawah` (`id`, `santri_id`, `tanggal`, `tahun_ajaran`, `semester`, `hal`, `surah`, `ayat`, `nilai`, `kesalahan`, `keterangan`, `paraf_pengajar`, `catatan`, `dibuat_oleh`, `created_at`) VALUES
('16f407d6-da62-4f8a-b89a-2464482f85fa', 'RSQ008', '2026-12-22', '2026/2027', 'Ganjil', '1', 'Iqro 1', '1-7', 'B+', 'Salah 1', 'Lanjut ke halaman berikutnya', 'Ustadzah Aisyah', 'Lanjut ke halaman berikutnya', 'Ustadzah Aisyah', '2026-12-22 01:09:39'),
('dd6412b1-fd67-4b76-ba92-46f30b7c5e80', 'RSQ001', '2026-12-15', '2026/2027', 'Ganjil', '20', 'Iqro 2', '10', 'B+', 'Salah 1', 'Lanjut ke halaman berikutnya', 'Ust. Ahmad', 'bagus sekali', 'Administrator', '2026-12-15 08:59:11'),
('RSQ001-tilawah-1', 'RSQ001', '2026-04-05', '2025/2026', 'Genap', '1', 'Al-Fatihah', '1-7', '90', NULL, NULL, 'Ust. Aisyah', 'Bacaan lancar dan makhraj semakin jelas.', 'Pengajar', '2026-12-04 12:24:59'),
('RSQ006-tilawah-demo-1', 'RSQ006', '2026-10-27', '2026/2027', 'Ganjil', '1', 'Al-Fatihah', '1-7', '90', NULL, NULL, 'Ust. Aisyah', 'Bacaan lancar, tajwid dan makhraj sudah baik.', 'Pengajar', '2026-12-04 12:24:59');

-- --------------------------------------------------------

--
-- Table structure for table `raport`
--

CREATE TABLE `raport` (
  `id` int NOT NULL,
  `santri_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `pengajar_nama` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tahun_ajaran` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `semester` enum('Ganjil','Genap') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `raport`
--

INSERT INTO `raport` (`id`, `santri_id`, `pengajar_nama`, `tahun_ajaran`, `semester`) VALUES
(1, 'RSQ006', 'Ustadzah Aisyah', '2026/2027', 'Ganjil');

-- --------------------------------------------------------

--
-- Table structure for table `raport_catatan`
--

CREATE TABLE `raport_catatan` (
  `raport_id` int NOT NULL,
  `aspek` enum('bacaan','doa','tahfidz','hadits','adab') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `catatan` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `raport_catatan`
--

INSERT INTO `raport_catatan` (`raport_id`, `aspek`, `catatan`, `updated_at`) VALUES
(1, 'bacaan', 'Bacaan lancar dengan makhraj yang semakin baik.', '2026-12-16 06:48:44'),
(1, 'doa', 'Hafalan doa lancar dan pelafalan jelas.', '2026-12-16 06:48:44'),
(1, 'tahfidz', 'Setoran surah pendek baik, terus tingkatkan murojaah.', '2026-12-16 06:48:44'),
(1, 'hadits', 'Hafalan hadits lancar, perlu mengulang arti dan perawi.', '2026-12-16 06:48:44'),
(1, 'adab', 'Menunjukkan sikap santun dan disiplin saat belajar.', '2026-12-16 06:48:44');

-- --------------------------------------------------------

--
-- Table structure for table `raport_detail`
--

CREATE TABLE `raport_detail` (
  `id` int NOT NULL,
  `raport_id` int NOT NULL,
  `pelajaran` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nilai` tinyint UNSIGNED NOT NULL,
  `predikat` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `catatan` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `raport_detail`
--

INSERT INTO `raport_detail` (`id`, `raport_id`, `pelajaran`, `nilai`, `predikat`, `catatan`) VALUES
(1, 1, 'Bacaan Iqro / Al-Qur\'an', 90, 'A', 'Bacaan lancar dengan makhraj yang semakin baik.'),
(2, 1, 'Hafalan Doa Harian', 90, 'A', 'Hafalan doa lancar dan pelafalan jelas.'),
(3, 1, 'Hafalan Surat Pendek (Tahfidz)', 90, 'A', 'Setoran surah pendek baik, terus tingkatkan murojaah.'),
(4, 1, 'Hafalan Hadits Pilihan', 88, 'B', 'Hafalan hadits lancar, perlu mengulang arti dan perawi.'),
(5, 1, 'Adab dan Kedisiplinan', 89, 'B', 'Menunjukkan sikap santun dan disiplin saat belajar.');

-- --------------------------------------------------------

--
-- Table structure for table `santri`
--

CREATE TABLE `santri` (
  `id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tempat_lahir` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tanggal_lahir` date DEFAULT NULL,
  `sekolah` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `kelas` enum('Pagi','Sore','Malam') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pagi',
  `kelas_id` int DEFAULT NULL,
  `status` enum('Aktif','Waiting list','Nonaktif') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Aktif',
  `nama_ayah` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nama_ibu` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `kontak` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `alamat` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `cabang_id` int DEFAULT NULL,
  `walisantri_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `santri`
--

INSERT INTO `santri` (`id`, `nama`, `tempat_lahir`, `tanggal_lahir`, `sekolah`, `kelas`, `kelas_id`, `status`, `nama_ayah`, `nama_ibu`, `kontak`, `alamat`, `created_at`, `cabang_id`, `walisantri_id`) VALUES
('RSQ001', 'Jauza Askana', 'Bandung', '2017-03-12', 'SD Islam Al-Azhar', 'Malam', 3, 'Aktif', 'Hendra Saputra', 'Siti Aminah', '0812-3456-7890', 'Jl. Melati No. 12, Bandung', '2026-12-04 12:24:59', 1, 2),
('RSQ002', 'Dinda Azzahra', 'Bandung', '2018-07-24', 'SDIT Insan Teladan', 'Sore', 4, 'Aktif', 'Rizki Rahman', 'Rahmawati', '0813-4567-8901', 'Jl. Cempaka No. 8, Bandung', '2026-12-04 12:24:59', 3, 3),
('RSQ003', 'Raffa Fadilla', 'Cimahi', '2016-11-05', 'SD Negeri Cibabat', 'Pagi', 1, 'Aktif', 'Faisal Hidayat', 'Nur Hasanah', '0814-5678-9012', 'Jl. Karya Bakti No. 5, Cimahi', '2026-12-04 12:24:59', 2, 4),
('RSQ004', 'Dede Ridho', 'Bandung', '2017-01-19', 'SD Muhammadiyah 7', 'Pagi', 1, 'Aktif', 'Ridwan Kamil', 'Dewi Lestari', '0815-6789-0123', 'Jl. Sukamaju No. 21, Bandung', '2026-12-04 12:24:59', 2, 5),
('RSQ005', 'Kalila Haura', 'Sumedang', '2018-09-30', 'SDIT Al-Fitrah', 'Pagi', 9, 'Aktif', 'Fajar Nugraha', 'Nurul Hidayah', '0816-7890-1234', 'Jl. Anggrek No. 4, Sumedang', '2026-12-04 12:24:59', 4, 6),
('RSQ006', 'Fauzan Najib Ali', 'Batam', '2026-12-18', 'SD Hidayatullah', 'Sore', 11, 'Aktif', 'Bapak Ahmad', 'Welly', '0895603674546', 'Tiban', '2026-12-04 12:24:59', 1, 1),
('RSQ007', 'Dwi Agung', 'batam', '2026-12-15', 'SD 005 Batam', 'Malam', 3, 'Aktif', 'Hermanto', 'Yanti', '08363846383', 'Tiban', '2026-12-04 13:35:13', 1, 7),
('RSQ008', 'Muhammad Sada', 'Batam', '2026-12-01', 'SMPN 25', 'Sore', 11, 'Aktif', 'Dwi Agung', 'Rizki Rahman', '087563645645', 'Tiban Mas', '2026-12-07 15:33:19', 1, 8),
('RSQ009', 'Alya Putri', 'Batam', '2017-05-12', 'SD Negeri Batam', 'Pagi', 10, 'Aktif', 'Ahmad', 'Siti', '081234567890', 'Batam', '2026-12-20 02:58:27', 1, 9),
('RSQ011', 'Zahra Nabila', 'Batam', '2017-02-14', 'SD Negeri 001', 'Pagi', 10, 'Aktif', 'Andi Saputra', 'Nur Aisyah', '081234567892', 'Taman Kota, Batam', '2026-12-20 02:59:55', 1, 10),
('RSQ012', 'Rizky Ramadhan', 'Batam', '2016-06-21', 'SD Islam Terpadu', 'Pagi', 10, 'Aktif', 'Dedi Kurniawan', 'Maya Sari', '081234567893', 'Taman Kota, Batam', '2026-12-20 02:59:55', 1, 11),
('RSQ013', 'Aisyah Humaira', 'Batam', '2018-01-09', 'SD Negeri 002', 'Pagi', 10, 'Aktif', 'Fajar Hidayat', 'Rina Marlina', '081234567894', 'Taman Kota, Batam', '2026-12-20 02:59:55', 1, 12),
('RSQ014', 'Muhammad Farhan', 'Batam', '2017-09-17', 'SDIT Al-Falah', 'Pagi', 10, 'Aktif', 'Agus Salim', 'Dina Rahma', '081234567895', 'Taman Kota, Batam', '2026-12-20 02:59:55', 1, 13),
('RSQ015', 'Nazwa Safira', 'Batam', '2018-03-11', 'SD Negeri 003', 'Sore', 11, 'Aktif', 'Rudi Hartono', 'Siti Rahmawati', '081234567896', 'Taman Kota, Batam', '2026-12-20 02:59:55', 1, 14),
('RSQ016', 'Ahmad Zidan', 'Batam', '2017-07-25', 'SD Islam Terpadu', 'Sore', 11, 'Aktif', 'Hendra Wijaya', 'Fitri Handayani', '081234567897', 'Taman Kota, Batam', '2026-12-20 02:59:55', 1, 15),
('RSQ017', 'Putri Aulia', 'Batam', '2018-11-02', 'SD Negeri 004', 'Sore', 11, 'Aktif', 'Bambang Setiawan', 'Lina Safitri', '081234567898', 'Taman Kota, Batam', '2026-12-20 02:59:55', 1, 16),
('RSQ018', 'Daffa Alfarizi', 'Batam', '2016-12-19', 'SDIT Bina Insani', 'Sore', 11, 'Aktif', 'Arif Maulana', 'Nia Puspita', '081234567899', 'Taman Kota, Batam', '2026-12-20 02:59:55', 1, 17);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','pengajar','walisantri') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `kontak` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `role`, `nama`, `email`, `kontak`, `created_at`) VALUES
('ADM001', 'admin', '$2b$10$/eA.LfZNDtDNq84/U509dOVGTo/ewiDCgnsdiBFN83eH.ta4QmAPS', 'admin', 'Administrator', 'admin@rsqkids.com', '081234567890', '2026-12-04 12:24:59'),
('PGJ001', 'ustadzah aisyah', '$2b$10$bWEd9/43YtuPtnJd/2A/1u76sPfdj2N7frlGANQ3UiXDYOyRmmFAG', 'pengajar', 'Ustadzah Aisyah', 'Aisyah@gmail.com', '0824352427', '2026-12-04 12:24:59'),
('PGJ002', 'ust. ahmad', '$2b$10$bWEd9/43YtuPtnJd/2A/1u76sPfdj2N7frlGANQ3UiXDYOyRmmFAG', 'pengajar', 'Ust. Ahmad', NULL, '08536342239', '2026-12-04 12:24:59'),
('PGJ003', 'ust. fatimah', '$2b$10$bWEd9/43YtuPtnJd/2A/1u76sPfdj2N7frlGANQ3UiXDYOyRmmFAG', 'pengajar', 'Ust. Fatimah', NULL, '08635426235', '2026-12-04 12:24:59'),
('PGJ004', 'ust. hasan', '$2b$10$bWEd9/43YtuPtnJd/2A/1u76sPfdj2N7frlGANQ3UiXDYOyRmmFAG', 'pengajar', 'Ust. Hasan', NULL, '08356324373', '2026-12-04 12:24:59'),
('PGJ005', 'ust dwi agung', '$2b$10$bWEd9/43YtuPtnJd/2A/1u76sPfdj2N7frlGANQ3UiXDYOyRmmFAG', 'pengajar', 'Ust Dwi Agung', NULL, '34535345', '2026-12-08 08:34:17'),
('PGJ006', 'ust zaky hidayat', '$2b$10$bWEd9/43YtuPtnJd/2A/1u76sPfdj2N7frlGANQ3UiXDYOyRmmFAG', 'pengajar', 'Ust Zaky Hidayat', NULL, '44342', '2026-12-08 08:50:21'),
('PGJ007', 'ust jaki', '$2b$10$bWEd9/43YtuPtnJd/2A/1u76sPfdj2N7frlGANQ3UiXDYOyRmmFAG', 'pengajar', 'ust jaki', NULL, '131243', '2026-12-10 07:56:13'),
('WALI001', 'bapak ahmad', '$2b$10$EW4.mzWdyre9LviJylcv1etnwBQGRbUFKl1y6JDR2ZQBZD2yJeC7K', 'walisantri', 'Bapak Ahmad', 'ahmad@gmail.com', '082534262725', '2026-12-04 12:24:59'),
('WALI002', 'hendra saputra', 'wali123', 'walisantri', 'Hendra Saputra', NULL, '0812-3456-7890', '2026-12-04 12:24:59'),
('WALI003', 'rizki rahman', 'wali123', 'walisantri', 'Rizki Rahman', NULL, '0813-4567-8901', '2026-12-04 12:24:59'),
('WALI004', 'faisal hidayat', 'wali123', 'walisantri', 'Faisal Hidayat', NULL, '0814-5678-9012', '2026-12-04 12:24:59'),
('WALI005', 'ridwan kamil', 'wali123', 'walisantri', 'Ridwan Kamil', NULL, '0815-6789-0123', '2026-12-04 12:24:59'),
('WALI006', 'fajar nugraha', 'wali123', 'walisantri', 'Fajar Nugraha', NULL, '0816-7890-1234', '2026-12-04 12:24:59'),
('WALI007', 'hermanto', 'wali123', 'walisantri', 'Hermanto', NULL, '08363846383', '2026-12-04 13:35:13'),
('WALI008', 'dwi agung', 'wali123', 'walisantri', 'Dwi Agung', NULL, '087563645645', '2026-12-07 15:33:19'),
('WALI009', 'ahmad', 'wali123', 'walisantri', 'Ahmad', NULL, '081234567890', '2026-12-20 02:58:27'),
('WALI010', 'andi saputra', 'wali123', 'walisantri', 'Andi Saputra', NULL, '081234567892', '2026-12-20 02:59:55'),
('WALI011', 'dedi kurniawan', 'wali123', 'walisantri', 'Dedi Kurniawan', NULL, '081234567893', '2026-12-20 02:59:55'),
('WALI012', 'fajar hidayat', 'wali123', 'walisantri', 'Fajar Hidayat', NULL, '081234567894', '2026-12-20 02:59:55'),
('WALI013', 'agus salim', 'wali123', 'walisantri', 'Agus Salim', NULL, '081234567895', '2026-12-20 02:59:55'),
('WALI014', 'rudi hartono', 'wali123', 'walisantri', 'Rudi Hartono', NULL, '081234567896', '2026-12-20 02:59:55'),
('WALI015', 'hendra wijaya', 'wali123', 'walisantri', 'Hendra Wijaya', NULL, '081234567897', '2026-12-20 02:59:55'),
('WALI016', 'bambang setiawan', 'wali123', 'walisantri', 'Bambang Setiawan', NULL, '081234567898', '2026-12-20 02:59:55'),
('WALI017', 'arif maulana', 'wali123', 'walisantri', 'Arif Maulana', NULL, '081234567899', '2026-12-20 02:59:55');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `absensi_santri`
--
ALTER TABLE `absensi_santri`
  ADD PRIMARY KEY (`santri_id`,`tanggal`),
  ADD KEY `idx_absensi_periode_tanggal` (`tahun_ajaran`,`semester`,`tanggal`);

--
-- Indexes for table `arsip_periode_akademik`
--
ALTER TABLE `arsip_periode_akademik`
  ADD PRIMARY KEY (`tahun_ajaran`,`semester`);

--
-- Indexes for table `arsip_tahun_ajaran`
--
ALTER TABLE `arsip_tahun_ajaran`
  ADD PRIMARY KEY (`tahun_ajaran`);

--
-- Indexes for table `cabang`
--
ALTER TABLE `cabang`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `kelas`
--
ALTER TABLE `kelas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_kelas_id_cabang` (`id`,`cabang_id`),
  ADD KEY `fk_kelas_pengajar` (`pengajar_id`),
  ADD KEY `fk_kelas_cabang` (`cabang_id`);

--
-- Indexes for table `nilai_santri`
--
ALTER TABLE `nilai_santri`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_nilai_periode` (`santri_id`,`tahun_ajaran`,`semester`);

--
-- Indexes for table `pembayaran_spp`
--
ALTER TABLE `pembayaran_spp`
  ADD PRIMARY KEY (`santri_id`,`tahun_ajaran`,`bulan`);

--
-- Indexes for table `pembayaran_spp_kalender_legacy`
--
ALTER TABLE `pembayaran_spp_kalender_legacy`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_spp_bulan` (`santri_id`,`tahun`,`bulan`);

--
-- Indexes for table `pendaftaran_santri`
--
ALTER TABLE `pendaftaran_santri`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_pendaftaran_wali` (`wali_id`);

--
-- Indexes for table `pengajar`
--
ALTER TABLE `pengajar`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD UNIQUE KEY `kode_pengajar` (`kode_pengajar`),
  ADD KEY `fk_pengajar_cabang` (`cabang_id`);

--
-- Indexes for table `pengajuan_pembayaran_spp`
--
ALTER TABLE `pengajuan_pembayaran_spp`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pengajuan_spp_santri` (`santri_id`),
  ADD KEY `idx_pengajuan_spp_periode` (`tahun_ajaran`,`semester`),
  ADD KEY `idx_pengajuan_spp_status` (`status`);

--
-- Indexes for table `pengaturan_akademik`
--
ALTER TABLE `pengaturan_akademik`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `progres_hafalan_doa`
--
ALTER TABLE `progres_hafalan_doa`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_hafalan_doa_santri_periode` (`santri_id`,`tahun_ajaran`,`semester`);

--
-- Indexes for table `progres_hafalan_hadist`
--
ALTER TABLE `progres_hafalan_hadist`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_hafalan_hadist_santri_periode` (`santri_id`,`tahun_ajaran`,`semester`);

--
-- Indexes for table `progres_hafalan_quran`
--
ALTER TABLE `progres_hafalan_quran`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_hafalan_quran_santri_periode` (`santri_id`,`tahun_ajaran`,`semester`);

--
-- Indexes for table `progres_tilawah`
--
ALTER TABLE `progres_tilawah`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_tilawah_santri_periode` (`santri_id`,`tahun_ajaran`,`semester`);

--
-- Indexes for table `raport`
--
ALTER TABLE `raport`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_raport_periode` (`santri_id`,`tahun_ajaran`,`semester`);

--
-- Indexes for table `raport_catatan`
--
ALTER TABLE `raport_catatan`
  ADD PRIMARY KEY (`raport_id`,`aspek`);

--
-- Indexes for table `raport_detail`
--
ALTER TABLE `raport_detail`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_raport_detail_header` (`raport_id`);

--
-- Indexes for table `santri`
--
ALTER TABLE `santri`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_santri_cabang` (`cabang_id`),
  ADD KEY `idx_santri_kelas_cabang` (`kelas_id`,`cabang_id`),
  ADD KEY `fk_santri_walisantri` (`walisantri_id`);

--
-- Indexes for table `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indexes for table `walisantri`
--
ALTER TABLE `walisantri`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `cabang`
--
ALTER TABLE `cabang`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `kelas`
--
ALTER TABLE `kelas`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `nilai_santri`
--
ALTER TABLE `nilai_santri`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `pembayaran_spp_kalender_legacy`
--
ALTER TABLE `pembayaran_spp_kalender_legacy`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `pengajar`
--
ALTER TABLE `pengajar`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `pengajuan_pembayaran_spp`
--
ALTER TABLE `pengajuan_pembayaran_spp`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `raport`
--
ALTER TABLE `raport`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `raport_detail`
--
ALTER TABLE `raport_detail`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `absensi_santri`
--
ALTER TABLE `absensi_santri`
  ADD CONSTRAINT `fk_absensi_santri` FOREIGN KEY (`santri_id`) REFERENCES `santri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `kelas`
--
ALTER TABLE `kelas`
  ADD CONSTRAINT `fk_kelas_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `fk_kelas_pengajar` FOREIGN KEY (`pengajar_id`) REFERENCES `pengajar` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `nilai_santri`
--
ALTER TABLE `nilai_santri`
  ADD CONSTRAINT `fk_nilai_santri` FOREIGN KEY (`santri_id`) REFERENCES `santri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pembayaran_spp`
--
ALTER TABLE `pembayaran_spp`
  ADD CONSTRAINT `fk_pembayaran_spp_santri` FOREIGN KEY (`santri_id`) REFERENCES `santri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pembayaran_spp_kalender_legacy`
--
ALTER TABLE `pembayaran_spp_kalender_legacy`
  ADD CONSTRAINT `fk_spp_santri` FOREIGN KEY (`santri_id`) REFERENCES `santri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pendaftaran_santri`
--
ALTER TABLE `pendaftaran_santri`
  ADD CONSTRAINT `fk_pendaftaran_wali` FOREIGN KEY (`wali_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `pengajar`
--
ALTER TABLE `pengajar`
  ADD CONSTRAINT `fk_pengajar_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `fk_pengajar_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pengajuan_pembayaran_spp`
--
ALTER TABLE `pengajuan_pembayaran_spp`
  ADD CONSTRAINT `fk_pengajuan_spp_santri` FOREIGN KEY (`santri_id`) REFERENCES `santri` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `progres_hafalan_doa`
--
ALTER TABLE `progres_hafalan_doa`
  ADD CONSTRAINT `fk_hafalan_doa_santri` FOREIGN KEY (`santri_id`) REFERENCES `santri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `progres_hafalan_hadist`
--
ALTER TABLE `progres_hafalan_hadist`
  ADD CONSTRAINT `fk_hafalan_hadist_santri` FOREIGN KEY (`santri_id`) REFERENCES `santri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `progres_hafalan_quran`
--
ALTER TABLE `progres_hafalan_quran`
  ADD CONSTRAINT `fk_hafalan_quran_santri` FOREIGN KEY (`santri_id`) REFERENCES `santri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `progres_tilawah`
--
ALTER TABLE `progres_tilawah`
  ADD CONSTRAINT `fk_tilawah_santri` FOREIGN KEY (`santri_id`) REFERENCES `santri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `raport`
--
ALTER TABLE `raport`
  ADD CONSTRAINT `fk_raport_santri` FOREIGN KEY (`santri_id`) REFERENCES `santri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `raport_catatan`
--
ALTER TABLE `raport_catatan`
  ADD CONSTRAINT `fk_raport_catatan_header` FOREIGN KEY (`raport_id`) REFERENCES `raport` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `raport_detail`
--
ALTER TABLE `raport_detail`
  ADD CONSTRAINT `fk_raport_detail_header` FOREIGN KEY (`raport_id`) REFERENCES `raport` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `santri`
--
ALTER TABLE `santri`
  ADD CONSTRAINT `fk_santri_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `fk_santri_kelas_cabang` FOREIGN KEY (`kelas_id`,`cabang_id`) REFERENCES `kelas` (`id`, `cabang_id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT `fk_santri_walisantri` FOREIGN KEY (`walisantri_id`) REFERENCES `walisantri` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `admin`
--
ALTER TABLE `admin`
  ADD CONSTRAINT `fk_admin_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `walisantri`
--
ALTER TABLE `walisantri`
  ADD CONSTRAINT `fk_walisantri_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
