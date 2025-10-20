'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  RefreshCw, 
  Clock, 
  Database, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface CacheStatusProps {
  isCached: boolean;
  lastUpdated?: string;
  nextUpdate?: string;
  timeUntilNextUpdate: number;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function CacheStatus({ 
  isCached, 
  lastUpdated, 
  nextUpdate, 
  timeUntilNextUpdate, 
  onRefresh, 
  isRefreshing 
}: CacheStatusProps) {
  const [timeDisplay, setTimeDisplay] = useState('');

  useEffect(() => {
    const formatTime = (milliseconds: number) => {
      const hours = Math.floor(milliseconds / (1000 * 60 * 60));
      const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
      
      if (hours > 0) {
        return `${hours}h ${minutes}m`;
      } else {
        return `${minutes}m`;
      }
    };

    setTimeDisplay(formatTime(timeUntilNextUpdate));

    const interval = setInterval(() => {
      setTimeDisplay(formatTime(timeUntilNextUpdate));
    }, 60000); // Atualiza a cada minuto

    return () => clearInterval(interval);
  }, [timeUntilNextUpdate]);

  const formatLastUpdated = (dateString?: string) => {
    if (!dateString) return 'Nunca';
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="mb-6">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {isCached ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : (
                <AlertCircle className="h-4 w-4 text-orange-500" />
              )}
              <span className="text-sm font-medium">
                {isCached ? 'Dados em Cache' : 'Dados Atualizados'}
              </span>
              <Badge variant={isCached ? 'secondary' : 'default'}>
                {isCached ? 'Cache' : 'Fresco'}
              </Badge>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>
                {isCached ? `Próxima atualização em ${timeDisplay}` : 'Atualizado agora'}
              </span>
            </div>

            {lastUpdated && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Database className="h-4 w-4" />
                <span>Última atualização: {formatLastUpdated(lastUpdated)}</span>
              </div>
            )}
          </div>

          <Button
            onClick={onRefresh}
            disabled={isRefreshing}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Atualizando...' : 'Atualizar Agora'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
