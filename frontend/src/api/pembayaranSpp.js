const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Data pembayaran SPP gagal dimuat.");
  }
  return result;
}

export function getPembayaranSpp(tahunAjaran, signal, santriId) {
  const params = new URLSearchParams({ tahunAjaran });
  if (santriId) params.set("santriId", santriId);
  return request(
    `/pembayaran-spp?${params}`,
    { signal },
  );
}

export function updatePembayaranSpp(data) {
  return request("/pembayaran-spp", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
