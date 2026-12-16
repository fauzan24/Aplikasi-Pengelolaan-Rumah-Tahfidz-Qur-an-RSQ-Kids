import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "data-kelas-v1";

const dataKelasAwal = [
  {
    id: 1,
    nama: "Kelas Pagi",
    waktu: "Pagi",
    pengajar: "Ust. Ahmad",
    jadwal: "Senin - Kamis, 08.00 - 10.00",
    ruangan: "Ruang Abu Bakar",
    cabangId: "",
    cabangNama: "",
  },
  {
    id: 2,
    nama: "Kelas Sore",
    waktu: "Sore",
    pengajar: "Ust. Hasan",
    jadwal: "Senin - Kamis, 13.00 - 15.00",
    ruangan: "Ruang Umar bin Khattab",
    cabangId: "",
    cabangNama: "",
  },
];

const KelasContext = createContext(null);

function bacaKelasTersimpan() {
  const tersimpan = localStorage.getItem(STORAGE_KEY);
  if (!tersimpan) return dataKelasAwal;

  const data = JSON.parse(tersimpan);
  if (!Array.isArray(data)) {
    throw new Error("Data kelas tersimpan harus berupa daftar.");
  }
  return data;
}

export function KelasProvider({ children }) {
  const [dataKelas, setDataKelas] = useState(bacaKelasTersimpan);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataKelas));
  }, [dataKelas]);

  return (
    <KelasContext.Provider value={{ dataKelas, setDataKelas }}>
      {children}
    </KelasContext.Provider>
  );
}

export function useKelas() {
  const context = useContext(KelasContext);
  if (!context) {
    throw new Error("useKelas harus digunakan di dalam KelasProvider");
  }
  return context;
}
