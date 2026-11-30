// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
// Xoá đoạn return bên dưới khi bắt đầu làm bài.
import ProductListPage from "./pages/ProductListPage";
import { Routes, Route, Navigate } from "react-router-dom";
import { ProductFormPage } from "./pages/ProductFormPage";

export default function App() {
  return (
    <>
      <header className="site-header">HomeChef Admin</header>
      <Routes>
        <Route path="/" element={<Navigate to="/products" replace />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/new" element={<ProductFormPage />} />
        <Route path="/products/:id/edit" element={<ProductFormPage />} />
      </Routes>
    </>
  );
}
