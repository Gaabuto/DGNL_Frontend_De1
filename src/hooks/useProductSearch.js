import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch(params, refreshKey = 0) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const q = params.q || '';
  const category = params.category || '';
  const status = params.status || '';
  const page = params.page || 1;

  useEffect(() => {
    const controller = new AbortController();
    const query = { page, limit: 10 };
    if (q) query.q = q;
    if (category) query.category = category;
    if (status) query.status = status;

    setLoading(true);
    setError('');

    api.get('/products', { params: query, signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted) return;
        setData(response.data.data);
        setTotal(response.data.total);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [q, category, status, page, refreshKey]);

  return { data, total, loading, error };
}
