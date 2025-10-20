import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

export interface VendaData {
  Data: string;
  ID_Transacao: string;
  Produto: string;
  Categoria: string;
  Região: string;
  Quantidade: number;
  'Preço Unitário': number;
  'Receita Total': number;
}

export interface DashboardStats {
  receitaTotal: number;
  totalVendas: number;
  mediaPorVenda: number;
  topProdutos: Array<{ produto: string; receita: number }>;
  vendasPorRegiao: Array<{ regiao: string; receita: number }>;
  vendasPorMes: Array<{ mes: string; receita: number }>;
  vendasPorCategoria: Array<{ categoria: string; receita: number }>;
}

export async function loadVendasData(): Promise<VendaData[]> {
  const dataDir = path.join(process.cwd(), 'public');
  const files = fs.readdirSync(dataDir).filter(file => file.startsWith('vendas_') && file.endsWith('.csv'));
  
  let allData: VendaData[] = [];
  
  for (const file of files) {
    const filePath = path.join(dataDir, file);
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      cast: (value, context) => {
        if (context.column === 'Quantidade' || context.column === 'Preço Unitário' || context.column === 'Receita Total') {
          return parseFloat(value);
        }
        return value;
      }
    });
    
    allData = allData.concat(records);
  }
  
  return allData;
}

export function calculateDashboardStats(data: VendaData[]): DashboardStats {
  const receitaTotal = data.reduce((sum, venda) => sum + venda['Receita Total'], 0);
  const totalVendas = data.length;
  const mediaPorVenda = receitaTotal / totalVendas;

  // Top produtos por receita
  const produtosReceita = data.reduce((acc, venda) => {
    acc[venda.Produto] = (acc[venda.Produto] || 0) + venda['Receita Total'];
    return acc;
  }, {} as Record<string, number>);

  const topProdutos = Object.entries(produtosReceita)
    .map(([produto, receita]) => ({ produto, receita }))
    .sort((a, b) => b.receita - a.receita)
    .slice(0, 5);

  // Vendas por região
  const vendasPorRegiao = data.reduce((acc, venda) => {
    acc[venda.Região] = (acc[venda.Região] || 0) + venda['Receita Total'];
    return acc;
  }, {} as Record<string, number>);

  const vendasPorRegiaoArray = Object.entries(vendasPorRegiao)
    .map(([regiao, receita]) => ({ regiao, receita }))
    .sort((a, b) => b.receita - a.receita);

  // Vendas por mês
  const vendasPorMes = data.reduce((acc, venda) => {
    const dataObj = new Date(venda.Data.split('/').reverse().join('-'));
    const mes = dataObj.toLocaleDateString('pt-BR', { month: 'long' });
    acc[mes] = (acc[mes] || 0) + venda['Receita Total'];
    return acc;
  }, {} as Record<string, number>);

  const vendasPorMesArray = Object.entries(vendasPorMes)
    .map(([mes, receita]) => ({ mes, receita }))
    .sort((a, b) => {
      const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 
                   'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
      return meses.indexOf(a.mes) - meses.indexOf(b.mes);
    });

  // Vendas por categoria
  const vendasPorCategoria = data.reduce((acc, venda) => {
    acc[venda.Categoria] = (acc[venda.Categoria] || 0) + venda['Receita Total'];
    return acc;
  }, {} as Record<string, number>);

  const vendasPorCategoriaArray = Object.entries(vendasPorCategoria)
    .map(([categoria, receita]) => ({ categoria, receita }))
    .sort((a, b) => b.receita - a.receita);

  return {
    receitaTotal,
    totalVendas,
    mediaPorVenda,
    topProdutos,
    vendasPorRegiao: vendasPorRegiaoArray,
    vendasPorMes: vendasPorMesArray,
    vendasPorCategoria: vendasPorCategoriaArray
  };
}
