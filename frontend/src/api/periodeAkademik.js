const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Pengaturan periode akademik gagal dimuat.");
  }
  return result;
}

export function getPeriodeAkademik(signal) {
  return request("/periode-akademik", { signal });
}

export function updatePeriodeAkademik(data) {
  return request("/periode-akademik", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
