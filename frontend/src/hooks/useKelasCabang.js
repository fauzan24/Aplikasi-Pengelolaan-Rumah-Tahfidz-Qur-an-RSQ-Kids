
import { useCallback, useEffect, useMemo, useState } from "react";
import { getKelas } from "../api/kelas";
import {
  buatOpsiFilterKelas,
  filterKelasByCabang,
} from "../utils/kelasFilter";

export function useKelasCabang(cabangTerpilih) {
  const [dataKelas, setDataKelas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterKelas, setFilterKelas] = useState("Semua");
  const [ulangan, setUlangan] = useState(0);

  // Reset pilihan kelas ketika cabang berubah
  useEffect(() => {
    setFilterKelas("Semua");
  }, [cabangTerpilih]);

  useEffect(() => {
    const controller = new AbortController();

    getKelas(controller.signal)
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("Respons daftar kelas tidak valid.");
        }

        setDataKelas(data);
        setError("");
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Daftar kelas gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [ulangan]);

  const kelasTersedia = useMemo(
    () => filterKelasByCabang(dataKelas, cabangTerpilih),
    [dataKelas, cabangTerpilih]
  );

  const opsiFilterKelas = useMemo(
    () => buatOpsiFilterKelas(dataKelas, cabangTerpilih),
    [dataKelas, cabangTerpilih]
  );

  const muatUlang = useCallback(() => {
    setError("");
    setLoading(true);
    setFilterKelas("Semua");
    setUlangan((sebelumnya) => sebelumnya + 1);
  }, []);

  return {
    dataKelas,
    kelasTersedia,
    opsiFilterKelas,
    filterKelas,
    setFilterKelas,
    loading,
    error,
    muatUlang,
  };
}