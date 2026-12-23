
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Mengambil token dari penyimpanan login
function getToken() {
  return (
    localStorage.getItem("token") ||
    sessionStorage.getItem("token") ||
    ""
  );
}

// Request API
async function request(path, options = {}) {
  const token = getToken();

  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json")
    ? await response.json()
    : {};

  if (!response.ok) {
    throw new Error(
      result.error || "Permintaan pembayaran SPP gagal."
    );
  }

  return result;
}

// ==========================================
// PEMBAYARAN SPP BULANAN (FITUR LAMA)
// ==========================================

export function getPembayaranSpp(tahunAjaran, signal, santriId) {
  const params = new URLSearchParams({ tahunAjaran });

  if (santriId) {
    params.set("santriId", santriId);
  }

  return request(`/pembayaran-spp?${params}`, {
    signal,
  });
}

export function updatePembayaranSpp(data) {
  return request("/pembayaran-spp", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

// ==========================================
// PENGAJUAN PEMBAYARAN SPP SEMESTER
// ==========================================

// Wali Santri: melihat riwayat pengajuan
export function getPengajuanSpp(tahunAjaran, signal) {
  const params = new URLSearchParams();

  if (tahunAjaran) {
    params.set("tahunAjaran", tahunAjaran);
  }

  return request(`/pengajuan-pembayaran-spp?${params}`, {
    signal,
  });
}

// Wali Santri: mengirim pengajuan dan bukti transfer
export function ajukanPembayaranSpp(data) {
  const formData = new FormData();

  formData.append("tahunAjaran", data.tahunAjaran);
  formData.append("semester", data.semester);
  formData.append("buktiTransfer", data.buktiTransfer);

  return request("/pengajuan-pembayaran-spp", {
    method: "POST",
    body: formData,
  });
}

// Wali Santri: mengunggah ulang bukti setelah ditolak
export function unggahUlangBuktiSpp(id, buktiTransfer) {
  const formData = new FormData();

  formData.append("buktiTransfer", buktiTransfer);

  return request(`/pengajuan-pembayaran-spp/${id}/unggah-ulang`, {
    method: "PUT",
    body: formData,
  });
}

// ==========================================
// ADMIN: VERIFIKASI PEMBAYARAN SEMESTER
// ==========================================

// Admin: melihat daftar pengajuan
export function getDaftarPengajuanSpp(tahunAjaran, semester, signal) {
  const params = new URLSearchParams();

  if (tahunAjaran) {
    params.set("tahunAjaran", tahunAjaran);
  }

  if (semester) {
    params.set("semester", semester);
  }

  return request(`/admin/pengajuan-pembayaran-spp?${params}`, {
    signal,
  });
}

// Admin: menerima atau menolak pengajuan
export function verifikasiPengajuanSpp(id, data) {
  return request(`/admin/pengajuan-pembayaran-spp/${id}/verifikasi`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}
