import ProductRow from "./ProductRow";

export default function ProductTable({ products, categories = [], onEdit, onDelete }) {
  const categoryNames = new Map(categories.map(({ id, name }) => [id, name]));

  return (
    <table className="product-table" data-testid="product-table">
      <thead>
        <tr>
          <th scope="col">Tên</th>
          <th scope="col">SKU</th>
          <th scope="col">Danh mục</th>
          <th scope="col">Giá</th>
          <th scope="col">Tồn kho</th>
          <th scope="col">Trạng thái</th>
          <th scope="col">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {products.map((product) => (
          <ProductRow
            key={product.id}
            product={product}
            categoryName={categoryNames.get(product.category)}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </table>
  );
}
