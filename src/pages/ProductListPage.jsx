import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axiosClient.js";
import ProductTable from "../components/ProductTable";

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: categories, error: categoryError } = useCategories();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/products", {
          params: { page: 1, limit: 15 },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setProducts(response.data.data);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.response?.data?.message ?? "Không tải được sản phẩm.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [revision]);

  function reloadProducts() {
    setRevision((previous) => previous + 1);
  }

  function askToDelete(product) {
    setDeleteError("");
    setProductToDelete(product);
  }

  async function confirmDelete() {
    if (deleting || !productToDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await api.delete(`/products/${productToDelete.id}`);
      setProductToDelete(null);
      setDeleteToast("Đã xoá sản phẩm");
      reloadProducts();
    } catch (err) {
      setDeleteError(err.response?.data?.message ?? "Không xoá được sản phẩm.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main>
      <div className="product-toolbar">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn-add"
          onClick={() => navigate("/products/new")}
        >
          Thêm sản phẩm
        </button>
      </div>
      {toast && (
        <p role="status" className="toast" data-testid="toast">
          {toast}
        </p>
      )}

      {categoryError && <p role="alert">{categoryError}</p>}

      {loading && <p data-testid="loading">Đang tải dữ liệu...</p>}
      {!loading && error && (
        <div className="error-message" data-testid="error-message">
          <p role="alert">{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            onClick={reloadProducts}
          >
            Thử lại
          </button>
        </div>
      )}
      {!loading && !error && products.length === 0 && (
        <p data-testid="empty-state">Không có sản phẩm.</p>
      )}
      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categories={categories}
          onEdit={(product) => navigate(`/products/${product.id}/edit`)}
          onDelete={askToDelete}
        />
      )}

      {productToDelete && (
        <div className="dialog-backdrop">
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            data-testid="confirm-dialog"
            onKeyDown={(event) => {
              if (event.key === "Escape" && !deleting) setProductToDelete(null);
            }}
          >
            <h2 id="delete-title">Xoá sản phẩm?</h2>
            <p>Bạn có muốn xoá {productToDelete.name}?</p>
            {deleteError && <p role="alert">{deleteError}</p>}
            <div className="dialog-actions">
              <button
                type="button"
                data-testid="confirm-no"
                autoFocus
                disabled={deleting}
                onClick={() => setProductToDelete(null)}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="btn-add"
                data-testid="confirm-yes"
                disabled={deleting}
                onClick={confirmDelete}
              >
                {deleting ? "Đang xoá..." : "Đồng ý"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
