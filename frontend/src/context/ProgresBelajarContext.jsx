import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getProgres } from "../api/progres";

const ProgresBelajarContext = createContext(null);

export function ProgresBelajarProvider({ children }) {
  const [progres, setProgres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ulangan, setUlangan] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getProgres(controller.signal)
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("Respons daftar progres belajar tidak valid.");
        }
        setProgres(data);
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Daftar progres belajar gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [ulangan]);

  const muatUlang = useCallback(() => {
    setLoading(true);
    setError("");
    setUlangan((sebelumnya) => sebelumnya + 1);
  }, []);

  return (
    <ProgresBelajarContext.Provider
      value={{ progres, setProgres, loading, error, muatUlang }}
    >
      {children}
    </ProgresBelajarContext.Provider>
  );
}

export function useProgresBelajar() {
  const context = useContext(ProgresBelajarContext);
  if (!context) {
    throw new Error("useProgresBelajar harus digunakan di dalam ProgresBelajarProvider");
  }
  return context;
}
