import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProductForm from './components/ProductForm.jsx';
import ProductList from './components/ProductList.jsx';

export default function App() {
  const [toast, setToast] = useState('');

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">OfficeMart Admin</div>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/products" replace />} />
        <Route path="/products" element={<ProductList onToast={setToast} />} />
        <Route path="/products/new" element={<ProductForm onToast={setToast} />} />
        <Route path="/products/:id/edit" element={<ProductForm onToast={setToast} />} />
        <Route path="*" element={<Navigate to="/products" replace />} />
      </Routes>

      {toast && (
        <div className="toast-message" role="status">
          {toast}
          <button type="button" aria-label="Đóng thông báo" onClick={() => setToast('')}>×</button>
        </div>
      )}
    </div>
  );
}
