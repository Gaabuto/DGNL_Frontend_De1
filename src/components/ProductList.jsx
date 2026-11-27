import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import useProductSearch from '../hooks/useProductSearch.js';
import ProductTable from './ProductTable.jsx';

function updateSearchParams(current, updates) {
  const next = new URLSearchParams(current);
  Object.entries(updates).forEach(([key, value]) => {
    if (value === '' || value === null || value === undefined || (key === 'page' && value === 1)) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
  });
  return next;
}

function ConfirmDialog({ product, busy, onCancel, onConfirm }) {
  if (!product) return null;

  return (
    <div className="dialog-backdrop">
      <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title">Xoá sản phẩm?</h2>
        <p>Bạn có chắc muốn xoá “{product.name}” không?</p>
        <div className="dialog-actions">
          <button type="button" className="secondary-button confirm-no" onClick={onCancel} disabled={busy}>
            Huỷ
          </button>
          <button type="button" className="danger-button confirm-yes" onClick={onConfirm} disabled={busy}>
            {busy ? 'Đang xoá…' : 'Đồng ý'}
          </button>
        </div>
      </section>
    </div>
  );
}

export default function ProductList({ onToast }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const parsedPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const [searchDraft, setSearchDraft] = useState(q);
  const [debouncedQ, setDebouncedQ] = useState(q);
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  const search = useProductSearch({ q: debouncedQ, category, status, page }, refreshKey);
  const searchPending = q !== debouncedQ;
  const visibleLoading = search.loading || searchPending;
  const totalPages = Math.max(1, Math.ceil(search.total / 10));

  useEffect(() => {
    setSearchDraft(q);
  }, [q]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQ(searchDraft), 400);
    return () => window.clearTimeout(timer);
  }, [searchDraft]);

  useEffect(() => {
    api.get('/categories')
      .then((response) => setCategories(response.data))
      .catch((err) => {
        setCategoryError(err.response?.data?.message || err.message || 'Không thể tải danh mục');
      });
  }, []);

  function changeParams(updates, resetPage = false, replace = false) {
    setSearchParams(updateSearchParams(searchParams, {
      ...updates,
      ...(resetPage ? { page: 1 } : {}),
    }), { replace });
  }

  function handleSearchChange(event) {
    const value = event.target.value;
    setSearchDraft(value);
    changeParams({ q: value }, true, true);
  }

  async function confirmDelete() {
    if (!selectedProduct || deleting) return;
    setDeleting(true);
    setActionError('');
    try {
      await api.delete(`/products/${selectedProduct.id}`);
      setSelectedProduct(null);
      onToast?.('Đã xoá sản phẩm');
      if (search.data.length === 1 && page > 1) {
        changeParams({ page: page - 1 });
      } else {
        setRefreshKey((key) => key + 1);
      }
    } catch (err) {
      setActionError(err.response?.data?.message || err.message || 'Không thể xoá sản phẩm');
      setSelectedProduct(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="page-main">
      <div className="page-heading">
        <h1>Sản phẩm</h1>
        <button type="button" className="primary-button add-button" onClick={() => navigate('/products/new')}>
          Thêm sản phẩm
        </button>
      </div>

      <section className="filter-bar" aria-label="Tìm kiếm và lọc sản phẩm">
        <label className="search-field">
          <span className="visually-hidden">Tìm theo tên hoặc SKU</span>
          <input
            className="search-input"
            type="search"
            value={searchDraft}
            onChange={handleSearchChange}
            placeholder="Tìm theo tên hoặc SKU"
          />
        </label>
        <label className="filter-field">
          <span className="visually-hidden">Lọc theo danh mục</span>
          <select
            className="category-filter"
            value={category}
            onChange={(event) => changeParams({ category: event.target.value }, true)}
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span className="visually-hidden">Lọc theo trạng thái</span>
          <select
            className="status-filter"
            value={status}
            onChange={(event) => changeParams({ status: event.target.value }, true)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </label>
      </section>

      {categoryError && (
        <p className="error-message" role="alert">
          {categoryError}
        </p>
      )}
      {actionError && <p className="error-message" role="alert">{actionError}</p>}

      {visibleLoading ? (
        <p className="loading-state" role="status">Đang tải sản phẩm…</p>
      ) : search.error ? (
        <div className="error-message" role="alert">
          <span>{search.error}</span>
          <button type="button" className="retry-button" onClick={() => setRefreshKey((key) => key + 1)}>Thử lại</button>
        </div>
      ) : search.data.length === 0 ? (
        <p className="empty-state">Không có sản phẩm nào.</p>
      ) : (
        <>
          <ProductTable products={search.data} onDelete={setSelectedProduct} />
          {search.total > 0 && (
            <nav className="pagination" aria-label="Phân trang sản phẩm">
              <button
                type="button"
                className="secondary-button page-prev"
                disabled={page <= 1}
                onClick={() => changeParams({ page: page - 1 })}
              >
                Trước
              </button>
              <span className="page-current">{page} / {totalPages}</span>
              <button
                type="button"
                className="secondary-button page-next"
                disabled={page >= totalPages}
                onClick={() => changeParams({ page: page + 1 })}
              >
                Tiếp
              </button>
            </nav>
          )}
        </>
      )}

      <ConfirmDialog
        product={selectedProduct}
        busy={deleting}
        onCancel={() => setSelectedProduct(null)}
        onConfirm={confirmDelete}
      />
    </main>
  );
}
