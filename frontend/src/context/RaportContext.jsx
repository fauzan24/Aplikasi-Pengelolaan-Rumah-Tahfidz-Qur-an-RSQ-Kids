import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getRaport, saveRaportCatatan } from "../api/raport";

const RaportContext = createContext(null);

function validasiRaport(data) {
  if (
    !Array.isArray(data) ||
    data.some(
      (item) =>
        !item ||
        typeof item.nis !== "string" ||
        typeof item.tahunAjaran !== "string" ||
        !["Ganjil", "Genap"].includes(item.semester) ||
        !Array.isArray(item.nilai)
    )
  ) {
    throw new Error("Respons raport dari server tidak valid.");
  }
  return data;
}

export function RaportProvider({ children }) {
  const [raport, setRaport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [versi, setVersi] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getRaport(controller.signal)
      .then(validasiRaport)
      .then(setRaport)
      .catch((loadError) => {
        if (!controller.signal.aborted && loadError.name !== "AbortError") {
          setError(loadError.message || "Raport gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [versi]);

  const muatUlang = useCallback(() => {
    setLoading(true);
    setError("");
    setVersi((sebelumnya) => sebelumnya + 1);
  }, []);

  const simpanCatatan = useCallback(async (data) => {
    const raportTersimpan = validasiRaport([await saveRaportCatatan(data)])[0];
    setRaport((sebelumnya) => {
      const indeks = sebelumnya.findIndex(
        (item) =>
          item.nis === raportTersimpan.nis &&
          item.tahunAjaran === raportTersimpan.tahunAjaran &&
          item.semester === raportTersimpan.semester
      );
      if (indeks === -1) return [raportTersimpan, ...sebelumnya];
      return sebelumnya.map((item, index) =>
        index === indeks ? raportTersimpan : item
      );
    });
    setError("");
    return raportTersimpan;
  }, []);

  return (
    <RaportContext.Provider
      value={{ raport, loading, error, muatUlang, simpanCatatan }}
    >
      {children}
    </RaportContext.Provider>
  );
}

export function useRaport() {
  const context = useContext(RaportContext);
  if (!context) {
    throw new Error("useRaport harus digunakan di dalam RaportProvider");
  }
  return context;
}
