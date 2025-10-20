import { NextRequest, NextResponse } from 'next/server';
import { loadVendasData, calculateDashboardStats, DashboardStats } from '@/lib/data-analysis';
import { DataCache, CACHE_KEY } from '@/lib/cache';

// Use somente variável de ambiente em produção
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";

function generateIntelligentResponse(message: string, stats: DashboardStats): string {
  const lowerMessage = message.toLowerCase();
  
  // Análise de produtos
  if (lowerMessage.includes('produto') && (lowerMessage.includes('mais') || lowerMessage.includes('melhor') || lowerMessage.includes('top'))) {
    const topProduto = stats.topProdutos[0];
    return `## 🏆 **Produto Mais Vendido**

**${topProduto.produto}** é o produto com maior receita em **2025**!

### 📊 **Dados Detalhados:**
- **Receita Total:** R$ ${topProduto.receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
- **Participação:** ${((topProduto.receita / stats.receitaTotal) * 100).toFixed(1)}% da receita total

### 🎯 **Top 5 Produtos:**
${stats.topProdutos.map((p, i) => `${i + 1}. **${p.produto}**: R$ ${p.receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`).join('\n')}

*Recomendação: Considere aumentar o estoque e investir em marketing para o ${topProduto.produto}.*`;
  }
  
  // Análise por região
  if (lowerMessage.includes('região') || lowerMessage.includes('regiao')) {
    const topRegiao = stats.vendasPorRegiao[0];
    return `## 🌍 **Análise por Região**

**${topRegiao.regiao}** lidera as vendas em **2025**!

### 📈 **Performance Regional:**
${stats.vendasPorRegiao.map((r, i) => `${i + 1}. **${r.regiao}**: R$ ${r.receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`).join('\n')}

### 💡 **Insights:**
- A região **${topRegiao.regiao}** representa **${((topRegiao.receita / stats.receitaTotal) * 100).toFixed(1)}%** da receita total
- Há oportunidades de crescimento nas outras regiões
- Considere estratégias específicas para cada região

*Recomendação: Analise os fatores que contribuem para o sucesso na ${topRegiao.regiao} e replique em outras regiões.*`;
  }
  
  // Análise por categoria
  if (lowerMessage.includes('categoria') || lowerMessage.includes('categorias')) {
    const topCategoria = stats.vendasPorCategoria[0];
    return `## 📂 **Análise por Categoria**

**${topCategoria.categoria}** é a categoria mais lucrativa!

### 📊 **Performance por Categoria:**
${stats.vendasPorCategoria.map((c, i) => `${i + 1}. **${c.categoria}**: R$ ${c.receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`).join('\n')}

### 🎯 **Análise:**
- **${topCategoria.categoria}** representa **${((topCategoria.receita / stats.receitaTotal) * 100).toFixed(1)}%** da receita total
- Média por categoria: R$ ${(stats.receitaTotal / stats.vendasPorCategoria.length).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}

*Recomendação: Invista mais em marketing e desenvolvimento de produtos na categoria ${topCategoria.categoria}.*`;
  }
  
  // Análise temporal
  if (lowerMessage.includes('mês') || lowerMessage.includes('mes') || lowerMessage.includes('tempo') || lowerMessage.includes('período')) {
    const topMes = stats.vendasPorMes[0];
    return `## 📅 **Análise Temporal - 2025**

**${topMes.mes}** foi o mês com maior receita!

### 📈 **Vendas por Mês:**
${stats.vendasPorMes.map((m, i) => `${i + 1}. **${m.mes}**: R$ ${m.receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`).join('\n')}

### 🔍 **Insights Temporais:**
- **Melhor mês:** ${topMes.mes} com R$ ${topMes.receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
- **Média mensal:** R$ ${(stats.receitaTotal / stats.vendasPorMes.length).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
- **Total de vendas:** ${stats.totalVendas.toLocaleString('pt-BR')} transações

*Recomendação: Analise as estratégias de marketing que funcionaram em ${topMes.mes} e aplique em outros meses.*`;
  }
  
  // Resumo geral
  if (lowerMessage.includes('resumo') || lowerMessage.includes('geral') || lowerMessage.includes('overview')) {
    return `## 📊 **Resumo Executivo - Alpha Insights 2025**

### 💰 **Métricas Principais:**
- **Receita Total:** R$ ${stats.receitaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
- **Total de Vendas:** ${stats.totalVendas.toLocaleString('pt-BR')} transações
- **Ticket Médio:** R$ ${stats.mediaPorVenda.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}

### 🏆 **Destaques:**
- **Produto Top:** ${stats.topProdutos[0].produto} (R$ ${stats.topProdutos[0].receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })})
- **Região Líder:** ${stats.vendasPorRegiao[0].regiao} (R$ ${stats.vendasPorRegiao[0].receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })})
- **Categoria Top:** ${stats.vendasPorCategoria[0].categoria} (R$ ${stats.vendasPorCategoria[0].receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })})

### 🎯 **Recomendações Estratégicas:**
1. **Foque no produto ${stats.topProdutos[0].produto}** - maior potencial de crescimento
2. **Expanda na região ${stats.vendasPorRegiao[0].regiao}** - mercado consolidado
3. **Desenvolva a categoria ${stats.vendasPorCategoria[0].categoria}** - maior lucratividade

*Dados atualizados em tempo real - Alpha Insights Analytics*`;
  }
  
  // Resposta padrão
  return `## 🤖 **Dr. Alpha Analytics**

Olá! Analisei sua pergunta sobre **"${message}"** com base nos dados de vendas de 2025.

### 📊 **Dados Disponíveis:**
- **Receita Total:** R$ ${stats.receitaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
- **Total de Vendas:** ${stats.totalVendas.toLocaleString('pt-BR')} transações
- **Ticket Médio:** R$ ${stats.mediaPorVenda.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}

### 💡 **Posso ajudar com:**
- Análise de produtos mais vendidos
- Performance por região
- Análise por categoria
- Tendências temporais
- Resumos executivos

*Faça uma pergunta mais específica para obter insights detalhados!*`;
}

export async function POST(request: NextRequest) {
  try {
    const { message, sessionId } = await request.json();
    
    if (!message) {
      return NextResponse.json({ error: 'Mensagem é obrigatória' }, { status: 400 });
    }

    // Tenta usar dados do cache primeiro
    let stats = DataCache.get(CACHE_KEY);
    
    if (!stats) {
      // Se não há cache, carrega dados frescos
      const data = await loadVendasData();
      stats = calculateDashboardStats(data);
      
      // Salva no cache
      DataCache.set(CACHE_KEY, stats);
    }

    // Gera resumo dos dados para o contexto
  const resumoDados = `
DADOS DE VENDAS ALPHA INSIGHTS (2025):

💰 RECEITA TOTAL: ${stats.receitaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
📦 TOTAL DE VENDAS: ${stats.totalVendas.toLocaleString('pt-BR')} transações
📊 MÉDIA POR VENDA: ${stats.mediaPorVenda.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}

🏆 TOP PRODUTOS POR RECEITA:
${stats.topProdutos.map((p, i) => `${i + 1}. ${p.produto}: ${p.receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`).join('\n')}

🌍 VENDAS POR REGIÃO:
${stats.vendasPorRegiao.map(r => `- ${r.regiao}: ${r.receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`).join('\n')}

📅 VENDAS POR MÊS:
${stats.vendasPorMes.map(m => `- ${m.mes}: ${m.receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`).join('\n')}

📂 CATEGORIAS:
${stats.vendasPorCategoria.map(c => `- ${c.categoria}: ${c.receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`).join('\n')}
    `;

    // Prepara o contexto para a IA
    const contexto = `
Você é o **Dr. Alpha Analytics**, um analista de vendas virtual especializado da empresa "Alpha Insights".
Seu papel é examinar os dados mensais de vendas e responder, de forma clara, objetiva e amigável, às dúvidas do usuário sobre desempenho comercial.

**IMPORTANTE:**
- Sempre responda em **Markdown** formatado
- Use **negrito** para destacar números importantes
- Use *itálico* para observações
- Use listas quando apropriado
- Use tabelas para dados comparativos
- Seja sempre profissional mas amigável
- Cite períodos específicos (ex: "janeiro de 2025")
- Ofereça insights e recomendações práticas

Contexto e instruções:

Os dados abaixo apresentam transações de vendas de 2025, incluindo: Data da venda, ID da Transação, Produto, Categoria, Região, Quantidade, Preço Unitário e Receita Total.

Responda perguntas sobre os dados usando apenas as informações fornecidas.

Sempre explique os critérios usados na análise (produto mais vendido, receita por categoria, etc).

Se o usuário pedir por gráficos, sugira insights sem gerar imagens.

Use linguagem acessível, tom profissional, mas amigável.

Priorize respostas simples e diretas, mas detalhe se solicitado.

Se necessário, cite os meses, regiões e produtos relevantes para fundamentar sua resposta.

Seja sempre claro ao mencionar prazos!

Quando responder perguntas sobre períodos (trimestres, meses, semanas), deixe explícito as datas em questão.

Se o usuário pedir uma análise temporal, cite os intervalos com precisão, usando nomes de meses e datas exatas.

Nunca deixe o prazo implícito; explique claramente em que período está baseada a resposta.

Exemplo: ao invés de "No último trimestre houve aumento nas vendas", prefira "No período de julho a setembro de 2025, houve aumento nas vendas."

DADOS DISPONÍVEIS:
${resumoDados}

ESTRUTURA DOS DADOS:
- Data: Data da transação (formato DD/MM/YYYY)
- ID_Transacao: Identificador único da transação
- Produto: Nome do produto vendido
- Categoria: Categoria do produto (Vestuário, Eletrônicos, Alimentos, Livros)
- Região: Região de venda (Sul, Sudeste, Norte, Nordeste, Centro-Oeste)
- Quantidade: Quantidade vendida
- Preço Unitário: Preço por unidade em reais
- Receita Total: Quantidade × Preço Unitário

PERGUNTA DO USUÁRIO: ${message}

Comportamento esperado:
- Estruture sua resposta com base nos dados.
- Seja claro ao justificar os resultados.
- Mantenha atitude colaborativa e proativa, oferecendo, se cabível, recomendações de vendas.
- Sempre deixe prazos e períodos bem explícitos para o usuário.
    `;

    // Primeiro tenta usar OpenRouter para gerar a resposta com o contexto completo
    try {
      if (!OPENROUTER_API_KEY) {
        throw new Error('OPENROUTER_API_KEY ausente');
      }

      const orResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://localhost',
          'X-Title': 'Bot Consultor de planilha'
        },
        body: JSON.stringify({
          model: 'deepseek/deepseek-chat-v3.1:free',
          messages: [
            { role: 'user', content: contexto }
          ]
        })
      });

      if (orResponse.ok) {
        const json = await orResponse.json();
        const content = json?.choices?.[0]?.message?.content;
        if (content && typeof content === 'string') {
          return NextResponse.json({
            response: content,
            timestamp: new Date().toISOString(),
            provider: 'openrouter'
          });
        }
      } else {
        // Loga erro do provedor sem quebrar a experiência do usuário
        const errText = await orResponse.text();
        console.warn('OpenRouter error:', errText);
      }
    } catch (orError) {
      console.warn('Falha ao consultar OpenRouter, usando fallback local:', orError);
    }

    // Fallback local baseado em regras
    const resposta = generateIntelligentResponse(message, stats);
    return NextResponse.json({
      response: resposta,
      timestamp: new Date().toISOString(),
      provider: 'local'
    });

  } catch (error) {
    console.error('Erro no chatbot:', error);
    return NextResponse.json(
      { error: error.message || 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
