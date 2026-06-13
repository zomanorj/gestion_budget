import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';

export function usePaginatedResource(endpoint, initialParams = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });
  const [params, setParams] = useState(initialParams);

  const fetchData = useCallback(
    async (nextParams = params) => {
      setLoading(true);
      setError('');
      try {
        const response = await api.get(endpoint, { params: nextParams });
        setItems(response.data.results);
        setPagination({
          count: response.data.count,
          next: response.data.next,
          previous: response.data.previous,
        });
      } catch (requestError) {
        setError("Impossible de charger les données pour l'instant.");
      } finally {
        setLoading(false);
      }
    },
    [endpoint, params],
  );

  useEffect(() => {
    fetchData(params);
  }, [fetchData, params]);

  return {
    items,
    loading,
    error,
    pagination,
    params,
    setParams,
    refresh: fetchData,
  };
}
