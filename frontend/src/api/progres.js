const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  if (response.status === 204) return null;

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Permintaan data progres belajar gagal.");
  }
  return result;
}

export function getProgres(signal) {
  return request("/progres-belajar", { signal });
}

export function createProgres(data) {
  return request("/progres-belajar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function updateProgres(jenis, id, data) {
  return request(
    `/progres-belajar/${encodeURIComponent(jenis)}/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  );
}

export function deleteProgres(jenis, id) {
  return request(
    `/progres-belajar/${encodeURIComponent(jenis)}/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}
