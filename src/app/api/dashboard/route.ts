import { NextRequest, NextResponse } from 'next/server';
import { loadVendasData, calculateDashboardStats } from '@/lib/data-analysis';
import { DataCache, CACHE_KEY } from '@/lib/cache';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const forceRefresh = searchParams.get('refresh') === 'true';
    
    // Verifica se deve usar cache ou forçar atualização
    if (!forceRefresh) {
      const cachedData = DataCache.get(CACHE_KEY);
      if (cachedData) {
        return NextResponse.json({
          ...cachedData,
          cached: true,
          lastUpdated: new Date(cachedData.timestamp).toISOString(),
          nextUpdate: new Date(cachedData.timestamp + (12 * 60 * 60 * 1000)).toISOString()
        });
      }
    }

    // Carrega dados frescos
    const data = await loadVendasData();
    const stats = calculateDashboardStats(data);
    
    // Salva no cache
    const cacheData = {
      ...stats,
      timestamp: Date.now()
    };
    DataCache.set(CACHE_KEY, cacheData);
    
    return NextResponse.json({
      ...stats,
      cached: false,
      lastUpdated: new Date().toISOString(),
      nextUpdate: new Date(Date.now() + (12 * 60 * 60 * 1000)).toISOString()
    });
  } catch (error) {
    console.error('Erro ao carregar dados:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar dados do dashboard' },
      { status: 500 }
    );
  }
}
