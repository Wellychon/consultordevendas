'use client';

import { useState, useEffect } from 'react';
import { ChatHistory } from './chat-history';
import { AdvancedChatbot } from './advanced-chatbot';
import { ChatStorage } from '@/lib/chat-storage';

export function ChatContainer() {
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Carregar sessão atual ou criar uma nova
    const savedSessionId = ChatStorage.getCurrentSessionId();
    
    if (savedSessionId) {
      // Verificar se a sessão ainda existe
      const sessions = ChatStorage.getSessions();
      const sessionExists = sessions.some(s => s.id === savedSessionId);
      
      if (sessionExists) {
        setCurrentSessionId(savedSessionId);
      } else {
        createNewSession();
      }
    } else {
      createNewSession();
    }
    
    setIsLoading(false);
  }, []);

  const createNewSession = () => {
    const newSession = ChatStorage.createNewSession();
    setCurrentSessionId(newSession.id);
  };

  const handleSessionChange = (sessionId: string) => {
    setCurrentSessionId(sessionId);
    ChatStorage.setCurrentSessionId(sessionId);
  };

  const handleNewSession = () => {
    createNewSession();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[600px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Carregando chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Chat History - Sidebar */}
      <div className="lg:col-span-1">
        <ChatHistory
          currentSessionId={currentSessionId}
          onSessionChange={handleSessionChange}
          onNewSession={handleNewSession}
        />
      </div>
      
      {/* Main Chat */}
      <div className="lg:col-span-3">
        <AdvancedChatbot
          sessionId={currentSessionId}
          onSessionChange={handleSessionChange}
        />
      </div>
    </div>
  );
}
