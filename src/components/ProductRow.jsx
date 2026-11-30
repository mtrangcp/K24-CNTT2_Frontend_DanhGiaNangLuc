const priceFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

export default function ProductRow({ product, categoryName, onEdit, onDelete }) {
  const isActive = product.status === "active";
  const isOutOfStock = product.stock === 0;

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryName ?? product.category}</td>
      <td data-label="Giá">{priceFormatter.format(product.price)}</td>
      <td data-label="Tồn kho">
        {isOutOfStock ? (
          <span className="out-of-stock">Cháy hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={
            isActive ? "status status-active" : "status status-inactive"
          }
        >
          {isActive ? "Đang bày bán" : "Tạm ngưng bán"}
        </span>
      </td>
      <td data-label="Thao tác">
        <button type="button" data-testid="edit-button" className="btn-edit" onClick={() => onEdit?.(product)}>
          Sửa
        </button>{" "}
        <button
          type="button"
          data-testid="delete-button"
          className="btn-delete"
          onClick={() => onDelete?.(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}
