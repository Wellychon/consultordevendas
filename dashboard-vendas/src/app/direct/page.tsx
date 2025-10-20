'use client';

import { useState, useEffect } from 'react';

export default function DirectPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Starting fetch...');
        
        // Usar fetch com configurações explícitas
        const response = await fetch('/api/dashboard', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          cache: 'no-cache',
        });
        
        console.log('Response received:', response);
        console.log('Response status:', response.status);
        console.log('Response ok:', response.ok);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Error response:', errorText);
          throw new Error(`HTTP error! status: ${response.status}, text: ${errorText}`);
        }
        
        const result = await response.json();
        console.log('Data received:', result);
        setData(result);
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err.message);
      } finally {
        console.log('Setting loading to false');
        setLoading(false);
      }
    };

    // Adicionar um timeout
    const timeoutId = setTimeout(() => {
      console.log('Timeout reached, setting error');
      setError('Timeout: A requisição demorou muito para responder');
      setLoading(false);
    }, 10000); // 10 segundos timeout

    fetchData().finally(() => {
      clearTimeout(timeoutId);
    });
  }, []);

  console.log('Render - Loading:', loading, 'Error:', error, 'Data:', data);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando dados...</p>
          <p className="text-xs text-muted-foreground mt-2">Verifique o console do navegador para logs</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2 text-red-600">Erro</h1>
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

  return (
    <div className="min-h-screen bg-background p-8">
      <h1 className="text-3xl font-bold mb-6">Página Direta - Teste</h1>
      
      {data ? (
        <div className="space-y-4">
          <div className="bg-green-100 p-4 rounded-lg">
            <h2 className="text-xl font-semibold text-green-800">✅ Dados Carregados com Sucesso!</h2>
            <p className="text-green-700">Receita Total: R$ {data.receitaTotal?.toLocaleString('pt-BR')}</p>
            <p className="text-green-700">Total de Vendas: {data.totalVendas?.toLocaleString()}</p>
            <p className="text-green-700">Cached: {data.cached ? 'Sim' : 'Não'}</p>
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
