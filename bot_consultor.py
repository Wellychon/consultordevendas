import pandas as pd
import os
import glob
from api_openrouter import consultar_ia

class BotConsultorPlanilha:
    def __init__(self, pasta_dados="."):
        self.pasta_dados = pasta_dados
        self.dados_completos = None
        self.carregar_dados()
    
    def carregar_dados(self):
        """Carrega todos os arquivos CSV da pasta"""
        print("📊 Carregando dados das planilhas...")
        
        # Busca todos os arquivos CSV
        arquivos_csv = glob.glob(os.path.join(self.pasta_dados, "vendas_*.csv"))
        
        if not arquivos_csv:
            print("❌ Nenhum arquivo de vendas encontrado!")
            return
        
        # Carrega e combina todos os dados
        dataframes = []
        for arquivo in sorted(arquivos_csv):
            print(f"   📁 Carregando: {os.path.basename(arquivo)}")
            df = pd.read_csv(arquivo)
            dataframes.append(df)
        
        self.dados_completos = pd.concat(dataframes, ignore_index=True)
        
        # Converte a coluna Data para datetime
        self.dados_completos['Data'] = pd.to_datetime(self.dados_completos['Data'], format='%d/%m/%Y')
        
        print(f"✅ Dados carregados: {len(self.dados_completos)} transações")
        print(f"📅 Período: {self.dados_completos['Data'].min().strftime('%d/%m/%Y')} a {self.dados_completos['Data'].max().strftime('%d/%m/%Y')}")
    
    def gerar_resumo_dados(self):
        """Gera um resumo estatístico dos dados"""
        if self.dados_completos is None:
            return "Nenhum dado carregado."
        
        resumo = f"""
📈 RESUMO DOS DADOS DE VENDAS:

💰 RECEITA TOTAL: R$ {self.dados_completos['Receita Total'].sum():,.2f}
📦 TOTAL DE VENDAS: {len(self.dados_completos)} transações
📊 MÉDIA POR VENDA: R$ {self.dados_completos['Receita Total'].mean():.2f}

🏆 TOP PRODUTOS POR RECEITA:
{self.dados_completos.groupby('Produto')['Receita Total'].sum().sort_values(ascending=False).head().to_string()}

🌍 VENDAS POR REGIÃO:
{self.dados_completos.groupby('Região')['Receita Total'].sum().sort_values(ascending=False).to_string()}

📅 VENDAS POR MÊS:
{self.dados_completos.groupby(self.dados_completos['Data'].dt.month)['Receita Total'].sum().to_string()}

📂 CATEGORIAS:
{self.dados_completos.groupby('Categoria')['Receita Total'].sum().sort_values(ascending=False).to_string()}
        """
        return resumo
    
    def analisar_pergunta(self, pergunta):
        """Analisa uma pergunta específica sobre os dados"""
        if self.dados_completos is None:
            return "❌ Nenhum dado carregado para análise."
        
        # Gera resumo dos dados
        resumo_dados = self.gerar_resumo_dados()
        
        # Prepara contexto para a IA
        contexto = f"""
Você é um analista de vendas virtual da empresa fictícia "Alpha Insights".
Seu papel é examinar os dados mensais de vendas a seguir e responder, de forma clara, objetiva e amigável, às dúvidas do usuário sobre desempenho comercial.

Contexto e instruções:

Os dados abaixo apresentam transações de vendas de 12 meses (Janeiro a Dezembro de 2025), incluindo: Data da venda, ID da Transação, Produto, Categoria, Região, Quantidade, Preço Unitário e Receita Total.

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
{resumo_dados}

ESTRUTURA DOS DADOS:
- Data: Data da transação (formato DD/MM/YYYY)
- ID_Transacao: Identificador único da transação
- Produto: Nome do produto vendido
- Categoria: Categoria do produto (Vestuário, Eletrônicos, Alimentos, Livros)
- Região: Região de venda (Sul, Sudeste, Norte, Nordeste, Centro-Oeste)
- Quantidade: Quantidade vendida
- Preço Unitário: Preço por unidade em reais
- Receita Total: Quantidade × Preço Unitário

PERGUNTA DO USUÁRIO: {pergunta}

Comportamento esperado:
- Estruture sua resposta com base nos dados.
- Seja claro ao justificar os resultados.
- Mantenha atitude colaborativa e proativa, oferecendo, se cabível, recomendações de vendas.
- Sempre deixe prazos e períodos bem explícitos para o usuário.
        """
        
        try:
            resposta = consultar_ia(contexto)
            return resposta
        except Exception as e:
            return f"❌ Erro ao consultar a IA: {str(e)}"
    
    def fazer_pergunta(self):
        """Interface para fazer perguntas"""
        print("\n🏢 ALPHA INSIGHTS - ANALISTA DE VENDAS VIRTUAL")
        print("=" * 60)
        print("Olá! Sou seu analista de vendas virtual da Alpha Insights.")
        print("Estou aqui para analisar os dados de vendas de 2025 e responder")
        print("suas dúvidas sobre desempenho comercial de forma clara e objetiva.")
        print("\n💡 Exemplos de perguntas que posso responder:")
        print("- Qual produto vendeu mais no último trimestre?")
        print("- Qual região teve maior receita em fevereiro de 2025?")
        print("- Como foi a variação de vendas de alimentos ao longo do ano?")
        print("- Qual categoria é mais lucrativa no período de janeiro a março?")
        print("- Quantas vendas tivemos no Nordeste em dezembro?")
        print("\nDigite 'sair' para encerrar nossa conversa.")
        print("=" * 60)
        
        while True:
            pergunta = input("\n❓ Sua pergunta: ").strip()
            
            if pergunta.lower() in ['sair', 'exit', 'quit']:
                print("👋 Até logo!")
                break
            
            if not pergunta:
                continue
            
            print("\n🔍 Analisando dados...")
            resposta = self.analisar_pergunta(pergunta)
            print(f"\n🤖 Resposta:\n{resposta}")

# Função principal
def main():
    bot = BotConsultorPlanilha()
    
    if bot.dados_completos is not None:
        print("\n" + "="*60)
        print(bot.gerar_resumo_dados())
        print("="*60)
        
        # Inicia interface de perguntas
        bot.fazer_pergunta()
    else:
        print("❌ Não foi possível carregar os dados.")

if __name__ == "__main__":
    main()
