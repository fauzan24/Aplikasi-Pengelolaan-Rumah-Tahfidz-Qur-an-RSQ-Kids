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
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Permintaan absensi gagal.");
  }

  return result;
}

// Mengambil seluruh data absensi berdasarkan periode akademik
export function getAbsensi(tahunAjaran, semester, signal) {
  const params = new URLSearchParams({
    tahunAjaran,
    semester,
  });

  return request(`/absensi?${params}`, { signal });
}

// Menyimpan data absensi
export function simpanAbsensi(data) {
  return request("/absensi", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}