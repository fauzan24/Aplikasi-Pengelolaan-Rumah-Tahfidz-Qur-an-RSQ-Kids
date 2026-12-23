
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Mengambil seluruh pendaftaran santri untuk Admin
export async function getPendaftaranSantri(signal) {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  if (!token) {
    throw new Error("Token login tidak ditemukan. Silakan login kembali.");
  }

  const response = await fetch(`${API_URL}/admin/pendaftaran-santri`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    signal,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || "Gagal mengambil data pendaftaran santri."
    );
  }

  return result.data || [];
}

// Menerima pendaftaran dan membuat data santri resmi
export async function terimaPendaftaranSantri(id, kelasId) {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  if (!token) {
    throw new Error("Token login tidak ditemukan. Silakan login kembali.");
  }

  const response = await fetch(
    `${API_URL}/admin/pendaftaran-santri/${encodeURIComponent(id)}/terima`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ kelasId: Number(kelasId) }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || "Gagal menerima pendaftaran santri."
    );
  }

  return result.data;
}
