interface CacheData {
  data: any;
  timestamp: number;
  expiresAt: number;
}

const CACHE_DURATION = 12 * 60 * 60 * 1000; // 12 horas em millisegundos
const CACHE_KEY = 'alpha-insights-dashboard-cache';

export class DataCache {
  static set(key: string, data: any): void {
    if (typeof window === 'undefined') return;
    
    const cacheData: CacheData = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + CACHE_DURATION
    };
    
    try {
      localStorage.setItem(key, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Erro ao salvar cache:', error);
    }
  }

  static get(key: string): any | null {
    if (typeof window === 'undefined') return null;
    
    try {
      const cached = localStorage.getItem(key);
      if (!cached) return null;
      
      const cacheData: CacheData = JSON.parse(cached);
      
      // Verifica se o cache expirou
      if (Date.now() > cacheData.expiresAt) {
        localStorage.removeItem(key);
        return null;
      }
      
      return cacheData.data;
    } catch (error) {
      console.warn('Erro ao ler cache:', error);
      return null;
    }
  }

  static clear(key: string): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  }

  static isExpired(key: string): boolean {
    if (typeof window === 'undefined') return true;
    
    try {
      const cached = localStorage.getItem(key);
      if (!cached) return true;
      
      const cacheData: CacheData = JSON.parse(cached);
      return Date.now() > cacheData.expiresAt;
    } catch {
      return true;
    }
  }

  static getTimeUntilExpiry(key: string): number {
    if (typeof window === 'undefined') return 0;
    
    try {
      const cached = localStorage.getItem(key);
      if (!cached) return 0;
      
      const cacheData: CacheData = JSON.parse(cached);
      return Math.max(0, cacheData.expiresAt - Date.now());
    } catch {
      return 0;
    }
  }
}

export { CACHE_KEY };
