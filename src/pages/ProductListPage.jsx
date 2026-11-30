import ProductTable from "../components/ProductTable";
import sampleProducts from "../data/sample";

export default function ProductListPage() {
  const sampleCategories = Object.entries(categoryNames).map(([id, name]) => ({
    id,
    name,
  }));

  return (
    <main>
      <div className="product-toolbar">
        <h1>Sản phẩm</h1>
        <button type="button" data-testid="add-button">
          Thêm sản phẩm
        </button>
      </div>

      <ProductTable products={sampleProducts} categories={sampleCategories} />
    </main>
  );
}
