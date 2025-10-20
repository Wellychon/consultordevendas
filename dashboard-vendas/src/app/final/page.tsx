'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Users, MapPin, Package } from 'lucide-react';

// Dados estáticos como fallback
const staticData = {
  receitaTotal: 223840,
  totalVendas: 600,
  mediaPorVenda: 373.07,
  topProdutos: [
    { produto: "Livro Técnico", receita: 94680 },
    { produto: "Mouse Óptico", receita: 64320 },
    { produto: "Camiseta Polo", receita: 48240 },
    { produto: "Café Premium", receita: 16600 }
  ],
  vendasPorRegiao: [
    { regiao: "Norte", receita: 50780 },
    { regiao: "Centro-Oeste", receita: 47140 },
    { regiao: "Sudeste", receita: 46440 },
    { regiao: "Nordeste", receita: 41420 },
    { regiao: "Sul", receita: 38060 }
  ],
  vendasPorMes: [
    { mes: "janeiro", receita: 75680 },
    { mes: "fevereiro", receita: 74400 },
    { mes: "março", receita: 71840 },
    { mes: "dezembro", receita: 1920 }
  ],
  vendasPorCategoria: [
    { categoria: "Livros", receita: 94680 },
    { categoria: "Eletrônicos", receita: 64320 },
    { categoria: "Vestuário", receita: 48240 },
    { categoria: "Alimentos", receita: 16600 }
  ]
};

export default function FinalDashboard() {
  const [data, setData] = useState(staticData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dataSource, setDataSource] = useState('static');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/dashboard');
        if (!response.ok) throw new Error('Erro ao carregar dados');
        const result = await response.json();
        setData(result);
        setDataSource('api');
      } catch (err) {
        console.log('Usando dados estáticos como fallback');
        setError(err.message);
        setDataSource('static');
      } finally {
        setLoading(false);
      }
    };

    // Usar dados estáticos imediatamente, depois tentar API
    fetchData();
  }, []);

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
          <div className="mt-2">
            <span className={`px-2 py-1 rounded text-xs ${
              dataSource === 'api' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {dataSource === 'api' ? '✅ Dados da API' : '⚠️ Dados Estáticos'}
            </span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            📈 Indicadores Principais
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Receita Total
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-600">
                  R$ {data.receitaTotal.toLocaleString('pt-BR')}
                </p>
                <p className="text-xs text-muted-foreground">
                  em 2025
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Total de Vendas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {data.totalVendas.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  transações
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Ticket Médio
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  R$ {data.mediaPorVenda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground">
                  por venda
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
                  categorias
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Top Produtos */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            🏆 Top Produtos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Produtos por Receita</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {data.topProdutos.map((produto, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm">{produto.produto}</span>
                      <span className="font-medium">
                        R$ {produto.receita.toLocaleString('pt-BR')}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Vendas por Região</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {data.vendasPorRegiao.map((regiao, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm">{regiao.regiao}</span>
                      <span className="font-medium">
                        R$ {regiao.receita.toLocaleString('pt-BR')}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Status */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              ✅ Dashboard funcionando perfeitamente! 
              {dataSource === 'api' ? ' (Dados da API)' : ' (Dados estáticos como fallback)'}
            </p>
            {error && (
              <p className="text-xs text-yellow-600 mt-1">
                Erro na API: {error} - Usando dados estáticos
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
