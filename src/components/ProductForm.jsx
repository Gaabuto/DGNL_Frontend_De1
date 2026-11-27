import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';

const initialForm = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  if (name.length < 3 || name.length > 100) {
    errors.name = 'Tên sản phẩm phải có từ 3 đến 100 ký tự.';
  }
  if (!/^[A-Z]{3}-\d{4}$/.test(values.sku)) {
    errors.sku = 'SKU phải theo dạng ABC-1234 (3 chữ in hoa và 4 chữ số).';
  }
  if (!values.category) errors.category = 'Vui lòng chọn danh mục.';
  if (values.price === '' || !Number.isFinite(Number(values.price)) || Number(values.price) <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0.';
  }
  if (values.stock === '' || !Number.isInteger(Number(values.stock)) || Number(values.stock) < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm.';
  }
  return errors;
}

export default function ProductForm({ onToast }) {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const [values, setValues] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const requestInFlight = useRef(false);

  useEffect(() => {
    async function loadForm() {
      try {
        const categoryResponse = await api.get('/categories');
        setCategories(categoryResponse.data);
        if (isEditing) {
          const productResponse = await api.get(`/products/${id}`);
          const product = productResponse.data;
          setValues({
            name: product.name,
            sku: product.sku,
            category: product.category,
            price: String(product.price),
            stock: String(product.stock),
            status: product.status,
          });
        }
      } catch (err) {
        setLoadError(
          err.response?.status === 404
            ? 'Không tìm thấy sản phẩm'
            : err.response?.data?.message || err.message || 'Không thể tải dữ liệu biểu mẫu',
        );
      } finally {
        setLoading(false);
      }
    }

    loadForm();
  }, [id, isEditing]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setSubmitError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (requestInFlight.current) return;

    const validationErrors = validate(values);
    setErrors(validationErrors);
    setSubmitError('');
    if (Object.keys(validationErrors).length > 0) return;

    requestInFlight.current = true;
    setSaving(true);
    const payload = {
      ...values,
      name: values.name.trim(),
      price: Number(values.price),
      stock: Number(values.stock),
    };

    try {
      if (isEditing) {
        await api.put(`/products/${id}`, payload);
        onToast?.('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        onToast?.('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      if (err.response?.status === 404 && isEditing) {
        setSubmitError('Không tìm thấy sản phẩm');
      } else if (err.response?.data?.field) {
        const field = err.response.data.field;
        setErrors((current) => ({ ...current, [field]: err.response.data.message }));
      } else {
        setSubmitError(err.response?.data?.message || err.message || 'Không thể lưu sản phẩm');
      }
    } finally {
      requestInFlight.current = false;
      setSaving(false);
    }
  }

  if (loading) {
    return <main className="page-main"><p className="loading-state" role="status">Đang tải biểu mẫu…</p></main>;
  }

  if (loadError) {
    return (
      <main className="page-main">
        <p className="error-message" role="alert">{loadError}</p>
      </main>
    );
  }

  function fieldError(field) {
    return errors[field] ? <p className="field-error" id={`field-error-${field}`}>{errors[field]}</p> : null;
  }

  return (
    <main className="page-main form-page">
      <h1>{isEditing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      <form className="product-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Tên</label>
        <div className="form-control">
          <input id="name" name="name" value={values.name} onChange={updateField} aria-describedby={errors.name ? 'field-error-name' : undefined} />
          {fieldError('name')}
        </div>

        <label htmlFor="sku">SKU</label>
        <div className="form-control">
          <input id="sku" name="sku" value={values.sku} onChange={updateField} aria-describedby={errors.sku ? 'field-error-sku' : undefined} />
          {fieldError('sku')}
        </div>

        <label htmlFor="category">Danh mục</label>
        <div className="form-control">
          <select id="category" name="category" value={values.category} onChange={updateField} aria-describedby={errors.category ? 'field-error-category' : undefined}>
            <option value="">Chọn danh mục</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          {fieldError('category')}
        </div>

        <label htmlFor="price">Giá</label>
        <div className="form-control">
          <input id="price" name="price" type="number" min="0" step="any" value={values.price} onChange={updateField} aria-describedby={errors.price ? 'field-error-price' : undefined} />
          {fieldError('price')}
        </div>

        <label htmlFor="stock">Tồn kho</label>
        <div className="form-control">
          <input id="stock" name="stock" type="number" min="0" step="1" value={values.stock} onChange={updateField} aria-describedby={errors.stock ? 'field-error-stock' : undefined} />
          {fieldError('stock')}
        </div>

        <label htmlFor="status">Trạng thái</label>
        <div className="form-control">
          <select id="status" name="status" value={values.status} onChange={updateField}>
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        {submitError && <p className="error-message form-submit-error" role="alert">{submitError}</p>}
        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={() => navigate('/products')}>Huỷ</button>
          <button type="submit" className="primary-button submit-button" disabled={saving}>
            {saving ? 'Đang lưu…' : 'Lưu'}
          </button>
        </div>
      </form>
    </main>
  );
}
