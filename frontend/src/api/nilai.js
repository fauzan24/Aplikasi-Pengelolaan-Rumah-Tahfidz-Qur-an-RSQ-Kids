const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Permintaan data nilai gagal.");
  }
  return result;
}

export function getNilai(signal) {
  return request("/nilai", { signal });
}

export function createNilaiPeriode(data) {
  return request("/nilai/periode", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function saveNilaiPeriode(data) {
  return request("/nilai/periode", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
