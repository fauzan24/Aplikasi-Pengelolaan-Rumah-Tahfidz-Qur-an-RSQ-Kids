const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function getUsers(signal) {
  const response = await fetch(`${API_URL}/users`, { signal });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Daftar akun pengguna gagal dimuat.");
  }
  return result;
}

export async function getUserById(id, signal) {
  const response = await fetch(`${API_URL}/users/${encodeURIComponent(id)}`, { signal });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Detail akun pengguna gagal dimuat.");
  }
  return result;
}

export async function createUser(data) {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const response = await fetch(`${API_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Akun pengguna gagal ditambahkan.");
  }
  return result.data || result;
}

export async function resetUserPassword(id) {
  const response = await fetch(`${API_URL}/users/${encodeURIComponent(id)}/reset-password`, {
    method: "POST",
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Reset password gagal.");
  }
  return result;
}
