import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  getPeriodeAkademik,
  updatePeriodeAkademik,
} from "../api/periodeAkademik";

const PeriodeAkademikContext = createContext(null);

function validasiPeriode(data) {
  if (
    !data ||
    typeof data.tahunAjaran !== "string" ||
    !["Ganjil", "Genap"].includes(data.semester) ||
    !Array.isArray(data.arsipTahunAjaran) ||
    !Array.isArray(data.arsipPeriode)
  ) {
    throw new Error("Respons periode akademik dari server tidak valid.");
  }
  return data;
}

export function PeriodeAkademikProvider({ children }) {
  const [periode, setPeriode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getPeriodeAkademik(controller.signal)
      .then(validasiPeriode)
      .then(setPeriode)
      .catch((loadError) => {
        if (!controller.signal.aborted && loadError.name !== "AbortError") {
          setError(loadError.message || "Periode akademik gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const muatUlang = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setPeriode(validasiPeriode(await getPeriodeAkademik()));
    } catch (loadError) {
      setError(loadError.message || "Periode akademik gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  const simpanPeriode = useCallback(async (data) => {
    const periodeBaru = validasiPeriode(await updatePeriodeAkademik(data));
    setPeriode(periodeBaru);
    setError("");
    return periodeBaru;
  }, []);

  return (
    <PeriodeAkademikContext.Provider
      value={{ periode, loading, error, muatUlang, simpanPeriode }}
    >
      {children}
    </PeriodeAkademikContext.Provider>
  );
}

export function usePeriodeAkademik() {
  const context = useContext(PeriodeAkademikContext);
  if (!context) {
    throw new Error("usePeriodeAkademik harus digunakan di dalam PeriodeAkademikProvider");
  }
  return context;
}
