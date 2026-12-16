import { useCallback, useEffect, useMemo, useState } from "react";
import { getCabang } from "../api/cabang";
import { getSantri } from "../api/santri";
import { buatIndeksCabangSantri } from "../utils/cabangFilter";

export function useCabangSantri() {
  const [dataCabang, setDataCabang] = useState([]);
  const [dataSantri, setDataSantri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ulangan, setUlangan] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      getCabang(controller.signal),
      getSantri(controller.signal),
    ])
      .then(([cabang, santri]) => {
        if (!Array.isArray(cabang) || !Array.isArray(santri)) {
          throw new Error("Daftar cabang dan santri tidak valid.");
        }
        setDataCabang(cabang);
        setDataSantri(santri);
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Daftar cabang gagal dimuat.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [ulangan]);

  const muatUlang = useCallback(() => {
    setError("");
    setLoading(true);
    setUlangan((sebelumnya) => sebelumnya + 1);
  }, []);

  const indeksCabangSantri = useMemo(
    () => buatIndeksCabangSantri(dataSantri),
    [dataSantri]
  );

  return { dataCabang, dataSantri, indeksCabangSantri, loading, error, muatUlang };
}
