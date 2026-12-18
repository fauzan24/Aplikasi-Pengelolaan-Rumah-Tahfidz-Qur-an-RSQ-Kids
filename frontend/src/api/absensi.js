const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Permintaan absensi gagal.");
  }
  return result;
}

export function getAbsensi(tahunAjaran, semester, signal) {
  const params = new URLSearchParams({ tahunAjaran, semester });
  return request(`/absensi?${params}`, { signal });
}

export function simpanAbsensi(data) {
  return request("/absensi", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
