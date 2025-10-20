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
  const files = fs.readdirSync(dataDir)
    .filter(file => file.startsWith('vendas_') && file.endsWith('.csv'))
    .sort(); // Ordena para garantir consistência
  
  // Processa arquivos em paralelo para melhor performance
  const filePromises = files.map(async (file) => {
    const filePath = path.join(dataDir, file);
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    return parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      cast: (value, context) => {
        if (context.column === 'Quantidade' || context.column === 'Preço Unitário' || context.column === 'Receita Total') {
          return parseFloat(value);
        }
        return value;
      }
    });
  });
  
  const allRecords = await Promise.all(filePromises);
  const allData = allRecords.flat();
  
  return allData;
}

export function calculateDashboardStats(data: VendaData[]): DashboardStats {
  // Processa todos os dados em uma única passada para melhor performance
  let receitaTotal = 0;
  const produtosReceita = new Map<string, number>();
  const vendasPorRegiao = new Map<string, number>();
  const vendasPorMes = new Map<string, number>();
  const vendasPorCategoria = new Map<string, number>();
  
  const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 
               'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  for (const venda of data) {
    const receita = venda['Receita Total'];
    receitaTotal += receita;
    
    // Produtos
    produtosReceita.set(venda.Produto, (produtosReceita.get(venda.Produto) || 0) + receita);
    
    // Regiões
    vendasPorRegiao.set(venda.Região, (vendasPorRegiao.get(venda.Região) || 0) + receita);
    
    // Meses
    const dataObj = new Date(venda.Data.split('/').reverse().join('-'));
    const mes = dataObj.toLocaleDateString('pt-BR', { month: 'long' });
    vendasPorMes.set(mes, (vendasPorMes.get(mes) || 0) + receita);
    
    // Categorias
    vendasPorCategoria.set(venda.Categoria, (vendasPorCategoria.get(venda.Categoria) || 0) + receita);
  }

  const totalVendas = data.length;
  const mediaPorVenda = receitaTotal / totalVendas;

  // Converte Maps para arrays ordenados
  const topProdutos = Array.from(produtosReceita.entries())
    .map(([produto, receita]) => ({ produto, receita }))
    .sort((a, b) => b.receita - a.receita)
    .slice(0, 5);

  const vendasPorRegiaoArray = Array.from(vendasPorRegiao.entries())
    .map(([regiao, receita]) => ({ regiao, receita }))
    .sort((a, b) => b.receita - a.receita);

  const vendasPorMesArray = Array.from(vendasPorMes.entries())
    .map(([mes, receita]) => ({ mes, receita }))
    .sort((a, b) => meses.indexOf(a.mes) - meses.indexOf(b.mes));

  const vendasPorCategoriaArray = Array.from(vendasPorCategoria.entries())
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
