import { useEffect, useState } from "react";
import api from "../api/axiosClient.js";

export default function useCategories() {
  const [result, setResult] = useState({ data: [], loading: true, error: "" });

  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/categories", { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setResult({ data, loading: false, error: "" });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setResult({
            data: [],
            loading: false,
            error: err.response?.data?.message ?? "Không tải được danh mục.",
          });
        }
      });
    return () => controller.abort();
  }, []);

  return result;
}
