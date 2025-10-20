# 🤖 Bot Consultor de Planilha - Alpha Insights

Um dashboard inteligente de vendas com chatbot especializado em análise de dados, construído com Next.js, TypeScript e Shadcn/UI.

## 🚀 Funcionalidades

### 📊 Dashboard Interativo
- **Indicadores Principais**: Receita total, total de vendas, média por venda
- **Gráficos Dinâmicos**: Vendas por mês, região, categoria e top produtos
- **Visualizações Responsivas**: Gráficos de barras, pizza e linhas
- **Cache Inteligente**: Atualização automática a cada 12 horas

### 🤖 Dr. Alpha Analytics - Chat Inteligente
- **Análise em Tempo Real**: Consulta dados atualizados das planilhas
- **Respostas em Markdown**: Formatação rica para melhor legibilidade
- **Histórico de Conversas**: Organize e gerencie suas consultas
- **Insights Personalizados**: Recomendações baseadas nos dados

### ⚡ Sistema de Cache Avançado
- **Economia de Tokens**: Reduz drasticamente o uso da API
- **Atualização Automática**: Dados frescos a cada 12 horas
- **Botão Manual**: Force atualização quando necessário
- **Status Visual**: Indicadores de cache e próximas atualizações

## 🛠️ Tecnologias

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **UI Components**: Shadcn/UI
- **Gráficos**: Recharts
- **IA**: OpenRouter API (DeepSeek)
- **Cache**: LocalStorage com expiração automática
- **Markdown**: React Markdown com syntax highlighting

## 📁 Estrutura do Projeto

```
dashboard-vendas/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── dashboard/     # API de dados do dashboard
│   │   │   └── chat/          # API do chatbot
│   │   ├── globals.css
│   │   └── page.tsx           # Página principal
│   ├── components/
│   │   ├── chat/              # Componentes do chatbot
│   │   ├── dashboard/         # Componentes do dashboard
│   │   └── ui/                # Componentes Shadcn/UI
│   ├── hooks/
│   │   └── useDashboardData.ts # Hook personalizado para dados
│   └── lib/
│       ├── cache.ts           # Sistema de cache
│       ├── chat-storage.ts    # Gerenciamento de conversas
│       └── data-analysis.ts   # Análise de dados CSV
├── data/                      # Arquivos CSV de vendas
└── public/
```

## 🚀 Como Executar

### Pré-requisitos
- Node.js 18+ 
- npm ou yarn
- Chave da API OpenRouter

### Instalação

1. **Clone o repositório**
```bash
git clone https://github.com/Wellychon/consultordevendas.git
cd consultordevendas
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure a API**
- Obtenha uma chave em [OpenRouter](https://openrouter.ai/)
- Atualize a chave em `src/app/api/chat/route.ts`

4. **Adicione os dados**
- Coloque seus arquivos CSV na pasta `data/`
- Formato esperado: `vendas_MM_YYYY.csv`

5. **Execute o projeto**
```bash
npm run dev
```

6. **Acesse**
- Abra [http://localhost:3000](http://localhost:3000)

## 📊 Formato dos Dados

Os arquivos CSV devem ter as seguintes colunas:
- `Data`: Data da transação (DD/MM/YYYY)
- `ID_Transacao`: Identificador único
- `Produto`: Nome do produto
- `Categoria`: Categoria do produto
- `Região`: Região de venda
- `Quantidade`: Quantidade vendida
- `Preço Unitário`: Preço por unidade
- `Receita Total`: Quantidade × Preço Unitário

## 🎯 Funcionalidades do Chatbot

### Perguntas Suportadas
- "Qual produto vendeu mais?"
- "Mostre as vendas por região"
- "Como está o desempenho mensal?"
- "Quais são os insights para melhorar as vendas?"

### Recursos Avançados
- **Análise Temporal**: Comparações entre períodos
- **Recomendações**: Sugestões baseadas nos dados
- **Tabelas Formatadas**: Dados organizados em Markdown
- **Gráficos Sugeridos**: Ideias de visualizações

## ⚙️ Configuração Avançada

### Personalização do Cache
```typescript
// src/lib/cache.ts
const CACHE_DURATION = 12 * 60 * 60 * 1000; // 12 horas
```

### Personalização da IA
```typescript
// src/app/api/chat/route.ts
const OPENROUTER_API_KEY = "sua-chave-aqui";
```

## 🔧 Scripts Disponíveis

- `npm run dev` - Executa em modo desenvolvimento
- `npm run build` - Cria build de produção
- `npm run start` - Executa build de produção
- `npm run lint` - Executa linter

## 📈 Performance

- **Cache de 12h**: Reduz 90% das chamadas à API
- **Carregamento Instantâneo**: Dados em cache carregam imediatamente
- **Otimização de Tokens**: Chat usa dados em cache
- **Interface Responsiva**: Funciona em desktop e mobile

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👨‍💻 Autor

**Welly Felix**
- GitHub: [@Wellychon](https://github.com/Wellychon)
- Projeto: [consultordevendas](https://github.com/Wellychon/consultordevendas)

## 🙏 Agradecimentos

- [Next.js](https://nextjs.org/) - Framework React
- [Shadcn/UI](https://ui.shadcn.com/) - Componentes UI
- [OpenRouter](https://openrouter.ai/) - API de IA
- [Recharts](https://recharts.org/) - Biblioteca de gráficos

---

⭐ **Se este projeto te ajudou, considere dar uma estrela!** ⭐