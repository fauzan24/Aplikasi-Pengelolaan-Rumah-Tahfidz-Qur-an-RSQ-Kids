const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Permintaan data raport gagal.");
  }
  return result;
}

export function getRaport(signal) {
  return request("/raport", { signal });
}

export function saveRaportCatatan(data) {
  return request("/raport/catatan", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
