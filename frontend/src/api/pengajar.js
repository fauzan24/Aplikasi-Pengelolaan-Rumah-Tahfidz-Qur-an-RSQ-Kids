const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  if (response.status === 204) return null;

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Permintaan data pengajar gagal.");
  }
  return result;
}

export function getPengajar(signal) {
  return request("/pengajar", { signal });
}

export function createPengajar(data) {
  return request("/pengajar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function updatePengajar(id, data) {
  return request(`/pengajar/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function deletePengajar(id) {
  return request(`/pengajar/${encodeURIComponent(id)}`, { method: "DELETE" });
}
