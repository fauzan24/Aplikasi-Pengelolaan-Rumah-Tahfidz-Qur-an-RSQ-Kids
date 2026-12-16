import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "data-pengajar-v1";

const dataPengajarAwal = [
  { id: 1, nama: "Ust. Ahmad", jabatan: "Pagi", noHp: "08536342239" },
  { id: 2, nama: "Ust. Fatimah", jabatan: "Pagi", noHp: "08635426235" },
  { id: 3, nama: "Ust. Hasan", jabatan: "Sore", noHp: "08356324373" },
  { id: 4, nama: "Ust. Aisyah", jabatan: "Sore", noHp: "08532352632" },
];

const PengajarContext = createContext(null);

function bacaPengajarTersimpan() {
  const tersimpan = localStorage.getItem(STORAGE_KEY);
  if (!tersimpan) return dataPengajarAwal;

  const data = JSON.parse(tersimpan);
  if (!Array.isArray(data)) {
    throw new Error("Data pengajar tersimpan harus berupa daftar.");
  }
  return data;
}

export function PengajarProvider({ children }) {
  const [dataPengajar, setDataPengajar] = useState(bacaPengajarTersimpan);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataPengajar));
  }, [dataPengajar]);

  return (
    <PengajarContext.Provider value={{ dataPengajar, setDataPengajar }}>
      {children}
    </PengajarContext.Provider>
  );
}

export function usePengajar() {
  const context = useContext(PengajarContext);
  if (!context) {
    throw new Error("usePengajar harus digunakan di dalam PengajarProvider");
  }
  return context;
}
