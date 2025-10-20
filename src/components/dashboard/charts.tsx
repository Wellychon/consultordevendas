'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

interface ChartsProps {
  vendasPorMes: Array<{ mes: string; receita: number }>;
  vendasPorRegiao: Array<{ regiao: string; receita: number }>;
  vendasPorCategoria: Array<{ categoria: string; receita: number }>;
  topProdutos: Array<{ produto: string; receita: number }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export function Charts({ vendasPorMes, vendasPorRegiao, vendasPorCategoria, topProdutos }: ChartsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Verificações de segurança para evitar erros de undefined
  const safeVendasPorMes = vendasPorMes || [];
  const safeVendasPorRegiao = vendasPorRegiao || [];
  const safeVendasPorCategoria = vendasPorCategoria || [];
  const safeTopProdutos = topProdutos || [];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Vendas por Mês */}
      <Card>
        <CardHeader>
          <CardTitle>Vendas por Mês</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={safeVendasPorMes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="mes" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value), 'Receita']}
                labelStyle={{ color: '#000' }}
              />
              <Bar dataKey="receita" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Vendas por Região */}
      <Card>
        <CardHeader>
          <CardTitle>Vendas por Região</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={safeVendasPorRegiao}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ regiao, percent }) => `${regiao} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="receita"
              >
                {safeVendasPorRegiao.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => [formatCurrency(value), 'Receita']} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Vendas por Categoria */}
      <Card>
        <CardHeader>
          <CardTitle>Vendas por Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={safeVendasPorCategoria} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis 
                dataKey="categoria" 
                type="category" 
                tick={{ fontSize: 12 }}
                width={80}
              />
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value), 'Receita']}
                labelStyle={{ color: '#000' }}
              />
              <Bar dataKey="receita" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Produtos */}
      <Card>
        <CardHeader>
          <CardTitle>Top 5 Produtos</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={safeTopProdutos}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="produto" 
                tick={{ fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value), 'Receita']}
                labelStyle={{ color: '#000' }}
              />
              <Bar dataKey="receita" fill="#ffc658" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
