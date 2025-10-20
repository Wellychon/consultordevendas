'use client';

import { useState, useEffect } from 'react';

export default function SimplePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Fetching data...');
        const response = await fetch('/api/dashboard');
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Data received:', result);
        setData(result);
      } catch (err) {
        console.error('Error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando dados...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2 text-red-600">Erro</h1>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <h1 className="text-3xl font-bold mb-6">Página Simples - Teste</h1>
      
      {data ? (
        <div className="space-y-4">
          <div className="bg-green-100 p-4 rounded-lg">
            <h2 className="text-xl font-semibold text-green-800">✅ Dados Carregados com Sucesso!</h2>
            <p className="text-green-700">Receita Total: R$ {data.receitaTotal?.toLocaleString('pt-BR')}</p>
            <p className="text-green-700">Total de Vendas: {data.totalVendas?.toLocaleString()}</p>
          </div>
          
          <div className="bg-blue-100 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-800">Top Produtos:</h3>
            <ul className="text-blue-700">
              {data.topProdutos?.map((produto, index) => (
                <li key={index}>
                  {index + 1}. {produto.produto}: R$ {produto.receita?.toLocaleString('pt-BR')}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="bg-yellow-100 p-4 rounded-lg">
          <h2 className="text-xl font-semibold text-yellow-800">⚠️ Nenhum Dado</h2>
          <p className="text-yellow-700">Os dados não foram carregados.</p>
        </div>
      )}
    </div>
  );
}
