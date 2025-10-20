import { useState, useEffect, useCallback } from 'react';
import { DataCache, CACHE_KEY } from '@/lib/cache';

interface DashboardData {
  receitaTotal: number;
  totalVendas: number;
  mediaPorVenda: number;
  topProdutos: Array<{ produto: string; receita: number; quantidade: number }>;
  vendasPorRegiao: Array<{ regiao: string; receita: number }>;
  vendasPorMes: Array<{ mes: string; receita: number }>;
  vendasPorCategoria: Array<{ categoria: string; receita: number }>;
  cached?: boolean;
  lastUpdated?: string;
  nextUpdate?: string;
}

interface UseDashboardDataReturn {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  isRefreshing: boolean;
  timeUntilNextUpdate: number;
  isCached: boolean;
}

export function useDashboardData(): UseDashboardDataReturn {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeUntilNextUpdate, setTimeUntilNextUpdate] = useState(0);
  const [hasCheckedCache, setHasCheckedCache] = useState(false);

  const fetchData = useCallback(async (forceRefresh = false) => {
    try {
      if (forceRefresh) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const url = forceRefresh ? '/api/dashboard?refresh=true' : '/api/dashboard';
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Erro ao carregar dados do dashboard');
      }

      const result = await response.json();
      setData(result);
      
      // Atualiza o tempo até a próxima atualização
      if (result.nextUpdate) {
        const nextUpdate = new Date(result.nextUpdate).getTime();
        const now = Date.now();
        setTimeUntilNextUpdate(Math.max(0, nextUpdate - now));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await fetchData(true);
  }, [fetchData]);

  // Carrega dados iniciais
  useEffect(() => {
    if (!data && !loading) {
      fetchData();
    }
  }, [data, loading, fetchData]);

  // Atualiza o contador de tempo a cada minuto
  useEffect(() => {
    const interval = setInterval(() => {
      if (data?.nextUpdate) {
        const nextUpdate = new Date(data.nextUpdate).getTime();
        const now = Date.now();
        setTimeUntilNextUpdate(Math.max(0, nextUpdate - now));
      }
    }, 60000); // Atualiza a cada minuto

    return () => clearInterval(interval);
  }, [data?.nextUpdate]);

  // Auto-refresh quando o cache expira (apenas uma vez por carregamento)
  useEffect(() => {
    if (!hasCheckedCache && !loading && !isRefreshing) {
      setHasCheckedCache(true);
      if (DataCache.isExpired(CACHE_KEY)) {
        fetchData(true);
      }
    }
  }, [hasCheckedCache, loading, isRefreshing, fetchData]);

  return {
    data,
    loading,
    error,
    refresh,
    isRefreshing,
    timeUntilNextUpdate,
    isCached: data?.cached || false
  };
}
