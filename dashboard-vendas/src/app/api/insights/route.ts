import { NextRequest, NextResponse } from 'next/server';
import { loadVendasData, calculateDashboardStats, DashboardStats } from '@/lib/data-analysis';
import { DataCache, CACHE_KEY } from '@/lib/cache';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";

type InsightItem = {
  title: string;
  summary: string;
  impact: 'alta' | 'média' | 'baixa';
  metric: string;
  confidence: number; // 0-1
  recommendations: string[];
};

function generateLocalInsights(stats: DashboardStats): InsightItem[] {
  const topProduto = stats.topProdutos[0];
  const topRegiao = stats.vendasPorRegiao[0];
  const melhorMes = stats.vendasPorMes.reduce((a, b) => (a.receita >= b.receita ? a : b));
  const piorMes = stats.vendasPorMes.reduce((a, b) => (a.receita <= b.receita ? a : b));

  return [
    {
      title: `Produto destaque: ${topProduto.produto}`,
      summary: `${topProduto.produto} concentra a maior receita em 2025, sugerindo forte aceitação do mercado.`,
      impact: 'alta',
      metric: `Receita do produto: R$ ${topProduto.receita.toLocaleString('pt-BR')}`,
      confidence: 0.9,
      recommendations: [
        `Aumentar estoque e campanhas para ${topProduto.produto}.`,
        'Avaliar cross-sell com categorias correlatas.'
      ]
    },
    {
      title: `Região líder: ${topRegiao.regiao}`,
      summary: `${topRegiao.regiao} apresenta a maior receita acumulada no ano, servindo como benchmark regional.`,
      impact: 'média',
      metric: `Receita na região: R$ ${topRegiao.receita.toLocaleString('pt-BR')}`,
      confidence: 0.85,
      recommendations: [
        `Replicar estratégias da região ${topRegiao.regiao} em regiões com menor desempenho.`,
        'Investigar canais e mix de produtos regionais.'
      ]
    },
    {
      title: `Sazonalidade mensal (${melhorMes.mes} vs ${piorMes.mes})`,
      summary: `${melhorMes.mes} foi o melhor mês e ${piorMes.mes} o pior em receita, indicando oportunidade de nivelamento de demanda.`,
      impact: 'média',
      metric: `Melhor: R$ ${melhorMes.receita.toLocaleString('pt-BR')} | Pior: R$ ${piorMes.receita.toLocaleString('pt-BR')}`,
      confidence: 0.8,
      recommendations: [
        `Planejar campanhas para elevar ${piorMes.mes}.`,
        `Reforçar alocação de mídia em ${melhorMes.mes}.`
      ]
    }
  ];
}

export async function GET(request: NextRequest) {
  try {
    // Reaproveita stats do cache quando possível
    let stats: DashboardStats | null = DataCache.get(CACHE_KEY);

    if (!stats) {
      const data = await loadVendasData();
      stats = calculateDashboardStats(data);
      DataCache.set(CACHE_KEY, stats);
    }

    // Prepara resumo para contexto
    const resumoDados = `\nDADOS DE VENDAS 2025\n- Receita Total: R$ ${stats!.receitaTotal.toLocaleString('pt-BR')}\n- Total de Vendas: ${stats!.totalVendas.toLocaleString()}\n- Ticket Médio: R$ ${stats!.mediaPorVenda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n- Top Produtos: ${stats!.topProdutos.map(p => `${p.produto} (R$ ${p.receita.toLocaleString('pt-BR')})`).join(', ')}\n- Regiões: ${stats!.vendasPorRegiao.map(r => `${r.regiao} (R$ ${r.receita.toLocaleString('pt-BR')})`).join(', ')}\n- Meses: ${stats!.vendasPorMes.map(m => `${m.mes} (R$ ${m.receita.toLocaleString('pt-BR')})`).join(', ')}\n- Categorias: ${stats!.vendasPorCategoria.map(c => `${c.categoria} (R$ ${c.receita.toLocaleString('pt-BR')})`).join(', ')}\n`;

    // Prompt com instrução de JSON estrito
    const contexto = {
      role: 'user',
      content: `Você é o Dr. Alpha Analytics. Gere insights executivos sobre as vendas de 2025 APENAS em JSON válido segundo o schema abaixo (sem texto extra, sem markdown).\n\nSchema (TypeScript):\ninterface InsightItem {\n  title: string;            // título curto do insight\n  summary: string;          // resumo de 1-2 frases\n  impact: 'alta' | 'média' | 'baixa';\n  metric: string;           // métrica principal "R$ ..." ou similar\n  confidence: number;       // 0..1\n  recommendations: string[];// 1-3 recomendações práticas\n}\ninterface InsightsResponse {\n  insights: InsightItem[];\n}\n\nRegras:\n- Responda SOMENTE JSON compatível com InsightsResponse.\n- Linguagem: português (Brasil).\n- Baseie-se estritamente nos dados fornecidos.\n\nDados:\n${resumoDados}`
    } as const;

    // Tenta consultar OpenRouter
    if (OPENROUTER_API_KEY) {
      try {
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
            messages: [contexto]
          })
        });

        if (orResponse.ok) {
          const json = await orResponse.json();
          const content = json?.choices?.[0]?.message?.content;
          if (typeof content === 'string') {
            try {
              const parsed = JSON.parse(content);
              if (parsed && Array.isArray(parsed.insights)) {
                return NextResponse.json({
                  insights: parsed.insights,
                  provider: 'openrouter',
                  timestamp: new Date().toISOString()
                });
              }
            } catch (e) {
              // Continua para fallback
              console.warn('Falha ao parsear JSON da IA, usando fallback local.');
            }
          }
        } else {
          console.warn('OpenRouter respondeu com erro:', await orResponse.text());
        }
      } catch (err) {
        console.warn('Erro ao consultar OpenRouter:', err);
      }
    }

    // Fallback local
    const local = generateLocalInsights(stats!);
    return NextResponse.json({
      insights: local,
      provider: 'local',
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Erro em /api/insights:', error);
    return NextResponse.json(
      { error: error?.message || 'Erro interno' },
      { status: 500 }
    );
  }
}


