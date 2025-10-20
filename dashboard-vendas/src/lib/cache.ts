interface CacheData {
  data: any;
  timestamp: number;
  expiresAt: number;
}

const CACHE_DURATION = 12 * 60 * 60 * 1000; // 12 horas em millisegundos
const CACHE_KEY = 'alpha-insights-dashboard-cache';

// Cache server-side em memória
const serverCache = new Map<string, CacheData>();

export class DataCache {
  static set(key: string, data: any): void {
    const cacheData: CacheData = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + CACHE_DURATION
    };
    
    // Server-side cache
    serverCache.set(key, cacheData);
    
    // Client-side cache (se disponível)
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(key, JSON.stringify(cacheData));
      } catch (error) {
        console.warn('Erro ao salvar cache no localStorage:', error);
      }
    }
  }

  static get(key: string): any | null {
    // Primeiro tenta server-side cache
    const serverCached = serverCache.get(key);
    if (serverCached && Date.now() <= serverCached.expiresAt) {
      return serverCached.data;
    }
    
    // Se server cache expirou, remove
    if (serverCached) {
      serverCache.delete(key);
    }
    
    // Tenta client-side cache (se disponível)
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem(key);
        if (!cached) return null;
        
        const cacheData: CacheData = JSON.parse(cached);
        
        // Verifica se o cache expirou
        if (Date.now() > cacheData.expiresAt) {
          localStorage.removeItem(key);
          return null;
        }
        
        // Atualiza server cache com dados do client
        serverCache.set(key, cacheData);
        return cacheData.data;
      } catch (error) {
        console.warn('Erro ao ler cache do localStorage:', error);
        return null;
      }
    }
    
    return null;
  }

  static clear(key: string): void {
    serverCache.delete(key);
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key);
    }
  }

  static isExpired(key: string): boolean {
    const serverCached = serverCache.get(key);
    if (serverCached) {
      return Date.now() > serverCached.expiresAt;
    }
    
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem(key);
        if (!cached) return true;
        
        const cacheData: CacheData = JSON.parse(cached);
        return Date.now() > cacheData.expiresAt;
      } catch {
        return true;
      }
    }
    
    return true;
  }

  static getTimeUntilExpiry(key: string): number {
    const serverCached = serverCache.get(key);
    if (serverCached) {
      return Math.max(0, serverCached.expiresAt - Date.now());
    }
    
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem(key);
        if (!cached) return 0;
        
        const cacheData: CacheData = JSON.parse(cached);
        return Math.max(0, cacheData.expiresAt - Date.now());
      } catch {
        return 0;
      }
    }
    
    return 0;
  }
}

export { CACHE_KEY };
