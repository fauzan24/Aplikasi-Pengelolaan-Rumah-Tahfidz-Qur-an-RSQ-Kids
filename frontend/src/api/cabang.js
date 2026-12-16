const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  if (response.status === 204) return null;

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Permintaan data cabang gagal.");
  }
  return result;
}

export function getCabang(signal) {
  return request("/cabang", { signal });
}

export function createCabang(data) {
  return request("/cabang", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function updateCabang(id, data) {
  return request(`/cabang/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function deleteCabang(id) {
  return request(`/cabang/${encodeURIComponent(id)}`, { method: "DELETE" });
}
