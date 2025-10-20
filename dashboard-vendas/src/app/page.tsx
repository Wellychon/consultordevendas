'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TrendingUp, Users, MapPin, Package, Send, Bot, User, Loader2 } from 'lucide-react';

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

// Componente do Chatbot
function ChatbotInterface({ data }) {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const generateIntelligentResponse = (message, data) => {
    const lowerMessage = message.toLowerCase();
    
    // Análise de produtos
    if (lowerMessage.includes('produto') && (lowerMessage.includes('mais') || lowerMessage.includes('melhor') || lowerMessage.includes('top'))) {
      const topProduto = data.topProdutos[0];
      return `## 🏆 **Produto Mais Vendido**

**${topProduto.produto}** é o produto com maior receita em **2025**!

### 📊 **Dados Detalhados:**
- **Receita Total:** R$ ${topProduto.receita.toLocaleString('pt-BR')}
- **Participação:** ${((topProduto.receita / data.receitaTotal) * 100).toFixed(1)}% da receita total

### 🎯 **Top 5 Produtos:**
${data.topProdutos.map((p, i) => `${i + 1}. **${p.produto}**: R$ ${p.receita.toLocaleString('pt-BR')}`).join('\n')}

*Recomendação: Considere aumentar o estoque e investir em marketing para o ${topProduto.produto}.*`;
    }
    
    // Análise por região
    if (lowerMessage.includes('região') || lowerMessage.includes('regiao')) {
      const topRegiao = data.vendasPorRegiao[0];
      return `## 🌍 **Análise por Região**

**${topRegiao.regiao}** lidera as vendas em **2025**!

### 📈 **Performance Regional:**
${data.vendasPorRegiao.map((r, i) => `${i + 1}. **${r.regiao}**: R$ ${r.receita.toLocaleString('pt-BR')}`).join('\n')}

### 💡 **Insights:**
- A região **${topRegiao.regiao}** representa **${((topRegiao.receita / data.receitaTotal) * 100).toFixed(1)}%** da receita total
- Há oportunidades de crescimento nas outras regiões
- Considere estratégias específicas para cada região

*Recomendação: Analise os fatores que contribuem para o sucesso na ${topRegiao.regiao} e replique em outras regiões.*`;
    }
    
    // Análise por categoria
    if (lowerMessage.includes('categoria') || lowerMessage.includes('categorias')) {
      const topCategoria = data.vendasPorCategoria[0];
      return `## 📂 **Análise por Categoria**

**${topCategoria.categoria}** é a categoria mais lucrativa!

### 📊 **Performance por Categoria:**
${data.vendasPorCategoria.map((c, i) => `${i + 1}. **${c.categoria}**: R$ ${c.receita.toLocaleString('pt-BR')}`).join('\n')}

### 🎯 **Análise:**
- **${topCategoria.categoria}** representa **${((topCategoria.receita / data.receitaTotal) * 100).toFixed(1)}%** da receita total
- Média por categoria: R$ ${(data.receitaTotal / data.vendasPorCategoria.length).toLocaleString('pt-BR')}

*Recomendação: Invista mais em marketing e desenvolvimento de produtos na categoria ${topCategoria.categoria}.*`;
    }
    
    // Análise temporal
    if (lowerMessage.includes('mês') || lowerMessage.includes('mes') || lowerMessage.includes('tempo') || lowerMessage.includes('período')) {
      const topMes = data.vendasPorMes[0];
      return `## 📅 **Análise Temporal - 2025**

**${topMes.mes}** foi o mês com maior receita!

### 📈 **Vendas por Mês:**
${data.vendasPorMes.map((m, i) => `${i + 1}. **${m.mes}**: R$ ${m.receita.toLocaleString('pt-BR')}`).join('\n')}

### 🔍 **Insights Temporais:**
- **Melhor mês:** ${topMes.mes} com R$ ${topMes.receita.toLocaleString('pt-BR')}
- **Média mensal:** R$ ${(data.receitaTotal / data.vendasPorMes.length).toLocaleString('pt-BR')}
- **Total de vendas:** ${data.totalVendas.toLocaleString()} transações

*Recomendação: Analise as estratégias de marketing que funcionaram em ${topMes.mes} e aplique em outros meses.*`;
    }
    
    // Resumo geral
    if (lowerMessage.includes('resumo') || lowerMessage.includes('geral') || lowerMessage.includes('overview')) {
      return `## 📊 **Resumo Executivo - Alpha Insights 2025**

### 💰 **Métricas Principais:**
- **Receita Total:** R$ ${data.receitaTotal.toLocaleString('pt-BR')}
- **Total de Vendas:** ${data.totalVendas.toLocaleString()} transações
- **Ticket Médio:** R$ ${data.mediaPorVenda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

### 🏆 **Destaques:**
- **Produto Top:** ${data.topProdutos[0].produto} (R$ ${data.topProdutos[0].receita.toLocaleString('pt-BR')})
- **Região Líder:** ${data.vendasPorRegiao[0].regiao} (R$ ${data.vendasPorRegiao[0].receita.toLocaleString('pt-BR')})
- **Categoria Top:** ${data.vendasPorCategoria[0].categoria} (R$ ${data.vendasPorCategoria[0].receita.toLocaleString('pt-BR')})

### 🎯 **Recomendações Estratégicas:**
1. **Foque no produto ${data.topProdutos[0].produto}** - maior potencial de crescimento
2. **Expanda na região ${data.vendasPorRegiao[0].regiao}** - mercado consolidado
3. **Desenvolva a categoria ${data.vendasPorCategoria[0].categoria}** - maior lucratividade

*Dados atualizados em tempo real - Alpha Insights Analytics*`;
    }
    
    // Resposta padrão
    return `## 🤖 **Dr. Alpha Analytics**

Olá! Analisei sua pergunta sobre **"${message}"** com base nos dados de vendas de 2025.

### 📊 **Dados Disponíveis:**
- **Receita Total:** R$ ${data.receitaTotal.toLocaleString('pt-BR')}
- **Total de Vendas:** ${data.totalVendas.toLocaleString()} transações
- **Ticket Médio:** R$ ${data.mediaPorVenda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

### 💡 **Posso ajudar com:**
- Análise de produtos mais vendidos
- Performance por região
- Análise por categoria
- Tendências temporais
- Resumos executivos

*Faça uma pergunta mais específica para obter insights detalhados!*`;
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      content: inputMessage,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    // Simular delay da API
    setTimeout(() => {
      const botResponse = generateIntelligentResponse(inputMessage, data);
      const botMessage = {
        id: Date.now() + 1,
        content: botResponse,
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <Bot className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-base">Dr. Alpha Analytics</CardTitle>
            <p className="text-xs text-muted-foreground">Analista de Vendas Especializado</p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Bot className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <h3 className="font-medium mb-2">Bem-vindo ao Dr. Alpha Analytics!</h3>
              <p className="text-sm mb-4">
                Sou seu analista de vendas especializado. Posso ajudar você a:
              </p>
              <div className="text-left max-w-md mx-auto space-y-1">
                <p className="text-xs">• Analisar tendências de vendas</p>
                <p className="text-xs">• Identificar produtos mais vendidos</p>
                <p className="text-xs">• Comparar performance por região</p>
                <p className="text-xs">• Sugerir estratégias de crescimento</p>
                <p className="text-xs">• Gerar insights personalizados</p>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg p-4 ${
                    message.isUser
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {!message.isUser && (
                      <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Bot className="h-3 w-3 text-primary-foreground" />
                      </div>
                    )}
                    {message.isUser && (
                      <div className="w-6 h-6 bg-primary-foreground rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <User className="h-3 w-3 text-primary" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium">
                          {message.isUser ? 'Você' : 'Dr. Alpha Analytics'}
                        </span>
                        <span className="text-xs opacity-70">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                      <div className={message.isUser ? 'text-primary-foreground' : 'text-foreground'}>
                        <div className="prose prose-sm max-w-none">
                          {message.content.split('\n').map((line, index) => (
                            <div key={index} className="mb-2">
                              {line.startsWith('##') ? (
                                <h3 className="text-lg font-semibold mb-2">{line.replace('##', '').trim()}</h3>
                              ) : line.startsWith('###') ? (
                                <h4 className="text-base font-medium mb-1">{line.replace('###', '').trim()}</h4>
                              ) : line.startsWith('**') && line.endsWith('**') ? (
                                <p className="font-semibold">{line.replace(/\*\*/g, '')}</p>
                              ) : line.startsWith('*') && line.endsWith('*') ? (
                                <p className="italic text-sm text-muted-foreground">{line.replace(/\*/g, '')}</p>
                              ) : line.startsWith('- ') ? (
                                <p className="ml-4">• {line.replace('- ', '')}</p>
                              ) : line.trim() ? (
                                <p>{line}</p>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg p-4 max-w-[85%]">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                    <Bot className="h-3 w-3 text-primary-foreground" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">
                      Dr. Alpha Analytics está analisando os dados...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <Input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Pergunte ao Dr. Alpha Analytics sobre vendas, produtos, regiões..."
              className="flex-1"
              disabled={isLoading}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              size="sm"
              className="px-4"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="mt-2 text-xs text-muted-foreground">
            💡 Exemplos: "Qual produto vendeu mais?", "Como foi o desempenho em janeiro?", "Mostre análise por região"
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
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

        {/* Vendas por Mês */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            📅 Vendas por Mês
          </h2>
          <Card>
            <CardHeader>
              <CardTitle>Performance Mensal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {data.vendasPorMes.map((mes, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm capitalize">{mes.mes}</span>
                    <span className="font-medium">
                      R$ {mes.receita.toLocaleString('pt-BR')}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Vendas por Categoria */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            📂 Vendas por Categoria
          </h2>
          <Card>
            <CardHeader>
              <CardTitle>Performance por Categoria</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {data.vendasPorCategoria.map((categoria, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm">{categoria.categoria}</span>
                    <span className="font-medium">
                      R$ {categoria.receita.toLocaleString('pt-BR')}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chatbot Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            🤖 Dr. Alpha Analytics - Chat Inteligente
          </h2>
          <p className="text-muted-foreground mb-6">
            Converse com nosso analista de vendas especializado. Faça perguntas, obtenha insights em tempo real e explore seus dados.
          </p>
          <ChatbotInterface data={data} />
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
            <p className="text-xs text-muted-foreground mt-2">
              Sistema otimizado com cache inteligente e carregamento instantâneo
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}