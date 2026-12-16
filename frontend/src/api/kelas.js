const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  if (response.status === 204) return null;

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Permintaan data kelas gagal.");
  }
  return result;
}

export function getKelas(signal) {
  return request("/kelas", { signal });
}

export function createKelas(data) {
  return request("/kelas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function updateKelas(id, data) {
  return request(`/kelas/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function deleteKelas(id) {
  return request(`/kelas/${encodeURIComponent(id)}`, { method: "DELETE" });
}
