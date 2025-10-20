'use client';

import { StatsCards } from '@/components/dashboard/stats-cards';
import { Charts } from '@/components/dashboard/charts';
import { ChatContainer } from '@/components/chat/chat-container';
import { CacheStatus } from '@/components/dashboard/cache-status';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDashboardData } from '@/hooks/useDashboardData';
import { TrendingUp, Users, MapPin, Package } from 'lucide-react';

export default function Dashboard() {
  const { 
    data, 
    loading, 
    error, 
    refresh, 
    isRefreshing, 
    timeUntilNextUpdate, 
    isCached 
  } = useDashboardData();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-destructive text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold mb-2">Erro ao carregar dados</h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-muted-foreground text-6xl mb-4">📊</div>
          <h1 className="text-2xl font-bold mb-2">Nenhum dado encontrado</h1>
          <p className="text-muted-foreground">Não há dados para exibir no dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            📊 Dashboard de Vendas - Alpha Insights
          </h1>
          <p className="text-muted-foreground text-lg">
            Análise completa do desempenho comercial em tempo real
          </p>
        </div>

        {/* Cache Status */}
        <CacheStatus
          isCached={isCached}
          lastUpdated={data.lastUpdated}
          nextUpdate={data.nextUpdate}
          timeUntilNextUpdate={timeUntilNextUpdate}
          onRefresh={refresh}
          isRefreshing={isRefreshing}
        />

        {/* Stats Cards */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            📈 Indicadores Principais
          </h2>
          <StatsCards data={data} />
        </div>

        {/* Charts */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            📊 Análises Visuais
          </h2>
          <Charts data={data} />
        </div>

        {/* Chatbot Section */}
        <div className="mb-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              🤖 Dr. Alpha Analytics - Chat Inteligente
            </h2>
            <p className="text-muted-foreground">
              Converse com nosso analista de vendas especializado. Faça perguntas, obtenha insights em tempo real e explore seus dados com conversas organizadas.
            </p>
          </div>
          <ChatContainer />
        </div>

        {/* Footer Info */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-600">
                  +{((data.receitaTotal / 200000) * 100).toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground">
                  vs meta mensal
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Transações
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {data.totalVendas.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  vendas processadas
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Cobertura
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {data.vendasPorRegiao.length}
                </p>
                <p className="text-xs text-muted-foreground">
                  regiões ativas
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Produtos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {data.topProdutos.length}
                </p>
                <p className="text-xs text-muted-foreground">
                  categorias ativas
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}