import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient.js";
import ProductTable from "../components/ProductTable.jsx";
import useCategories from "../hooks/useCategories.js";
import useProductSearch from "../hooks/useProductSearch.js";
import useSearchDebounce from "../hooks/useSearchDebounce.js";

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: categories, error: categoryError } = useCategories();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const status = params.get("status") ?? "";
  const requestedPage = Number(params.get("page") ?? 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const [draft, setDraft] = useState(null);
  const keyword = draft?.key === location.key ? draft.value : q;
  const { products, loading, error, total, reload: reloadProducts } = useProductSearch({
    q: q.trim(), category, status, page, limit: 15,
  });
  const totalPages = Math.max(1, Math.ceil(total / 15));
  const correctingPage = !loading && !error && page > totalPages;
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleteToast, setDeleteToast] = useState("");
  const toast = deleteToast || location.state?.toast;

  const commitKeyword = useCallback((value) => {
    setDraft(null);
    if (value === q) return;
    const next = new URLSearchParams(params);
    if (value) next.set("q", value);
    else next.delete("q");
    if (value !== q.trim()) next.set("page", "1");
    setParams(next);
  }, [params, q, setParams]);
  useSearchDebounce(keyword, q, commitKeyword);

  useEffect(() => {
    if (!correctingPage && (!params.has("page") || requestedPage === page)) return;
    const next = new URLSearchParams(params);
    next.set("page", String(correctingPage ? totalPages : page));
    setParams(next, { replace: true });
  }, [correctingPage, page, params, requestedPage, setParams, totalPages]);

  function changeFilter(event) {
    const { name, value } = event.target;
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    next.set("page", "1");
    setParams(next);
  }

  function changePage(value) {
    const next = new URLSearchParams(params);
    next.set("page", String(value));
    setParams(next);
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

      <div className="product-filters">
        <label>
          Tìm kiếm
          <input type="search" placeholder="Tên hoặc SKU" data-testid="search-input"
            value={keyword}
            onChange={(event) => setDraft({ key: location.key, value: event.target.value })}
          />
        </label>
        <label>
          Danh mục
          <select name="category" data-testid="category-filter" value={category} onChange={changeFilter}>
            <option value="">Tất cả</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          Trạng thái
          <select name="status" data-testid="status-filter" value={status} onChange={changeFilter}>
            <option value="">Tất cả</option>
            <option value="active">Đang bày bán</option>
            <option value="inactive">Tạm ngưng bán</option>
          </select>
        </label>
      </div>
      {categoryError && <p role="alert">{categoryError}</p>}

      {(loading || correctingPage) && <p data-testid="loading">Đang tải dữ liệu...</p>}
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
      {!loading && !error && !correctingPage && products.length === 0 && (
        <p data-testid="empty-state">Không có sản phẩm.</p>
      )}
      {!loading && !error && !correctingPage && products.length > 0 && (
        <ProductTable
          products={products}
          categories={categories}
          onEdit={(product) => navigate(`/products/${product.id}/edit`)}
          onDelete={askToDelete}
        />
      )}

      {!loading && !error && !correctingPage && (
        <nav aria-label="Phân trang" className="pagination" data-testid="pagination">
          <button type="button" data-testid="page-prev" disabled={page === 1}
            onClick={() => changePage(page - 1)}>Trước</button>
          <span data-testid="page-current">{page} / {totalPages}</span>
          <button type="button" data-testid="page-next" disabled={page >= totalPages}
            onClick={() => changePage(page + 1)}>Sau</button>
        </nav>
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
