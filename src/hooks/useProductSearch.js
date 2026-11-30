import { useEffect, useState } from "react";
import api from "../api/axiosClient.js";

export default function useProductSearch({ q, category, status, page, limit }) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const key = JSON.stringify([q, category, status, page, limit, revision]);

  useEffect(() => {
    const controller = new AbortController();
    setResult(null);

    async function load() {
      try {
        const { data } = await api.get("/products", {
          params: { q, category, status, page, limit },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setResult({ key, products: data.data, total: data.total, error: "" });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setResult({
            key,
            products: [],
            total: 0,
            error: err.response?.data?.message ?? "Không tải được sản phẩm.",
          });
        }
      }
    }

    load();
    return () => controller.abort();
  }, [q, category, status, page, limit, key]);

  const current = result?.key === key ? result : null;
  return {
    products: current?.products ?? [],
    total: current?.total ?? 0,
    error: current?.error ?? "",
    loading: current === null,
    reload: () => setRevision((value) => value + 1),
  };
}
