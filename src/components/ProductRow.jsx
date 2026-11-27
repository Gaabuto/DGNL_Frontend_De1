import { useNavigate } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

const currency = new Intl.NumberFormat('vi-VN');

export default function ProductRow({ product, onDelete }) {
  const navigate = useNavigate();

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryNames[product.category] || product.category}</td>
      <td data-label="Giá">{currency.format(Number(product.price))} ₫</td>
      <td data-label="Tồn kho">
        {Number(product.stock) === 0
          ? <span className="out-of-stock">Hết hàng</span>
          : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span
          className={`status-badge ${product.status === 'active' ? 'status-active' : 'status-inactive'}`}
          data-testid="product-status"
        >
          {product.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác" className="product-actions">
        <button
          type="button"
          className="small-button edit-button"
          onClick={() => navigate(`/products/${product.id}/edit`)}
        >
          Sửa
        </button>
        <button
          type="button"
          className="small-button delete-button"
          onClick={() => onDelete?.(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}
