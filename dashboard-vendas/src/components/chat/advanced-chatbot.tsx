'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Send, Bot, User, Loader2, RefreshCw, Database } from 'lucide-react';
import { MarkdownRenderer } from './markdown-renderer';
import { ChatStorage, ChatMessage, ChatSession } from '@/lib/chat-storage';

interface AdvancedChatbotProps {
  sessionId: string | null;
  onSessionChange: (sessionId: string) => void;
}

export function AdvancedChatbot({ sessionId, onSessionChange }: AdvancedChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const botName = "Dr. Alpha Analytics";
  const botDescription = "Analista de Vendas Especializado";

  useEffect(() => {
    if (sessionId) {
      loadMessages();
    } else {
      setMessages([]);
    }
  }, [sessionId]);

  const loadMessages = () => {
    if (!sessionId) return;
    
    const loadedMessages = ChatStorage.getMessages(sessionId);
    setMessages(loadedMessages);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading || !sessionId) return;

    const userMessage: Omit<ChatMessage, 'id' | 'sessionId'> = {
      content: inputMessage,
      isUser: true,
      timestamp: new Date()
    };

    const savedUserMessage = ChatStorage.addMessage(sessionId, userMessage);
    setMessages(prev => [...prev, savedUserMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message: inputMessage,
          sessionId: sessionId 
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao enviar mensagem');
      }

      const data = await response.json();
      
      const botMessage: Omit<ChatMessage, 'id' | 'sessionId'> = {
        content: data.response,
        isUser: false,
        timestamp: new Date()
      };

      const savedBotMessage = ChatStorage.addMessage(sessionId, botMessage);
      setMessages(prev => [...prev, savedBotMessage]);
    } catch (error) {
      console.error('Erro:', error);
      const errorMessage: Omit<ChatMessage, 'id' | 'sessionId'> = {
        content: `**Erro de Conexão**\n\nDesculpe, ocorreu um erro ao processar sua mensagem. Verifique sua conexão e tente novamente.\n\n*Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}*`,
        isUser: false,
        timestamp: new Date()
      };
      const savedErrorMessage = ChatStorage.addMessage(sessionId, errorMessage);
      setMessages(prev => [...prev, savedErrorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefreshData = async () => {
    setIsRefreshing(true);
    try {
      // Simular refresh dos dados
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Aqui você pode adicionar lógica para atualizar dados em tempo real
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <Bot className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <CardTitle className="text-base">{botName}</CardTitle>
              <p className="text-xs text-muted-foreground">{botDescription}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleRefreshData}
              size="sm"
              variant="outline"
              disabled={isRefreshing}
              className="h-8"
            >
              <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
            <Badge variant="outline" className="text-xs">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              Dados em Tempo Real
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Database className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <h3 className="font-medium mb-2">Bem-vindo ao {botName}!</h3>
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
                          {message.isUser ? 'Você' : botName}
                        </span>
                        <span className="text-xs opacity-70">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                      <div className={message.isUser ? 'text-primary-foreground' : 'text-foreground'}>
                        <MarkdownRenderer content={message.content} />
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
                      {botName} está analisando os dados...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <Input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`Pergunte ao ${botName} sobre vendas, produtos, regiões...`}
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
            💡 Exemplos: "Qual produto vendeu mais?", "Como foi o desempenho em janeiro?", "Mostre gráficos de vendas por região"
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
