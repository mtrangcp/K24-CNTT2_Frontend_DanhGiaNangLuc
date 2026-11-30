import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosClient.js";
import useCategories from "../hooks/useCategories.js";

const initialForm = {
  name: "",
  sku: "",
  category: "",
  price: "",
  stock: "",
  status: "active",
};

const inputFields = [
  { name: "name", label: "Tên sản phẩm" },
  { name: "sku", label: "SKU" },
  { name: "price", label: "Giá", inputMode: "decimal" },
  { name: "stock", label: "Tồn kho", inputMode: "numeric" },
];

function validateProduct(form) {
  const errors = {};
  const name = form.name.trim();
  const price = Number(form.price);
  const stock = Number(form.stock);

  if (name.length < 3 || name.length > 100) {
    errors.name = "Tên sản phẩm phải có từ 3 đến 100 ký tự.";
  }

  if (!/^[A-Z]{3}\d{5}$/.test(form.sku)) {
    errors.sku = "SKU phải có dạng ABC12345.";
  }

  if (!form.category) {
    errors.category = "Hãy chọn danh mục.";
  }

  if (!Number.isFinite(price) || price <= 0) {
    errors.price = "Giá phải là số lớn hơn 0.";
  }

  if (!form.stock.trim() || !Number.isInteger(stock) || stock < 0) {
    errors.stock = "Tồn kho phải là số nguyên không âm.";
  }

  return errors;
}

export function ProductFormPage() {
  const { id } = useParams();
  return <ProductForm key={id ?? "new"} id={id} />;
}

function ProductForm({ id }) {
  const navigate = useNavigate();
  const isEdit = id !== undefined;
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const {
    data: categories,
    loading: loadingCategories,
    error: categoryError,
  } = useCategories();
  const [loadingProduct, setLoadingProduct] = useState(isEdit);
  const [productError, setProductError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id === undefined) return;
    const controller = new AbortController();

    async function loadProduct() {
      try {
        const { data } = await api.get(`/products/${id}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setForm({
          name: data.name,
          sku: data.sku,
          category: data.category,
          price: String(data.price),
          stock: String(data.stock),
          status: data.status,
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        setProductError(
          err.response?.status === 404
            ? "Không tìm thấy sản phẩm"
            : (err.response?.data?.message ?? "Không tải được sản phẩm."),
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingProduct(false);
        }
      }
    }

    loadProduct();
    return () => controller.abort();
  }, [id]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving || loadingCategories || categoryError) return;

    const validationErrors = validateProduct(form);
    setErrors(validationErrors);
    setSubmitError("");

    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
      };

      if (isEdit) {
        await api.put(`/products/${id}`, payload);
      } else {
        await api.post("/products", payload);
      }

      navigate("/products", {
        replace: true,
        state: { toast: isEdit ? "Đã cập nhật sản phẩm" : "Đã thêm sản phẩm" },
      });
    } catch (err) {
      const response = err.response;
      const message = response?.data?.message ?? "Không lưu được sản phẩm.";

      if (response?.status === 409) {
        setErrors({ sku: message });
      } else if (response?.status === 404 && isEdit) {
        setProductError("Không tìm thấy sản phẩm");
      } else {
        setSubmitError(message);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loadingProduct)
    return (
      <main>
        <p data-testid="loading">Đang tải sản phẩm...</p>
      </main>
    );
  if (productError)
    return (
      <main>
        <p data-testid="error-message" role="alert">
          {productError}
        </p>
      </main>
    );

  return (
    <main>
      <h1>{isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h1>

      <form
        className="product-form"
        data-testid="product-form"
        onSubmit={handleSubmit}
        noValidate
      >
        {inputFields.map(({ name, label, inputMode }) => (
          <div key={name}>
            <label htmlFor={name}>{label}</label>
            <input
              id={name}
              name={name}
              inputMode={inputMode}
              value={form[name]}
              onChange={handleChange}
            />
            {errors[name] && (
              <p data-testid={`field-error-${name}`}>{errors[name]}</p>
            )}
          </div>
        ))}

        <div>
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            disabled={loadingCategories || Boolean(categoryError)}
          >
            <option value="">
              {loadingCategories ? "Đang tải danh mục..." : "Chọn danh mục"}
            </option>
            {categories.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p data-testid="field-error-category">{errors.category}</p>
          )}
          {categoryError && <p role="alert">{categoryError}</p>}
        </div>

        <div>
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bày bán</option>
            <option value="inactive">Tạm ngưng bán</option>
          </select>
        </div>

        {submitError && <p role="alert">{submitError}</p>}

        <button
          type="submit"
          className="btn-add"
          data-testid="submit-button"
          disabled={saving || loadingCategories || Boolean(categoryError)}
        >
          {saving ? "Đang lưu..." : "Lưu"}
        </button>
      </form>
    </main>
  );
}
