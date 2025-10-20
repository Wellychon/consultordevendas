export default function StaticPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <h1 className="text-3xl font-bold mb-6">Página Estática - Teste</h1>
      
      <div className="space-y-4">
        <div className="bg-green-100 p-4 rounded-lg">
          <h2 className="text-xl font-semibold text-green-800">✅ Página Carregada!</h2>
          <p className="text-green-700">Esta é uma página estática que não depende de hooks ou APIs.</p>
        </div>
        
        <div className="bg-blue-100 p-4 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-800">Teste de API:</h3>
          <button 
            onClick={async () => {
              try {
                console.log('Testando API...');
                const response = await fetch('/api/dashboard');
                console.log('Response:', response);
                const data = await response.json();
                console.log('Data:', data);
                alert('API funcionando! Receita: R$ ' + data.receitaTotal.toLocaleString('pt-BR'));
              } catch (error) {
                console.error('Erro:', error);
                alert('Erro na API: ' + error.message);
              }
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Testar API
          </button>
        </div>
      </div>
    </div>
  );
}
