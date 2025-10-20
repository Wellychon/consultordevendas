export interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date | string;
  sessionId: string;
}

export interface ChatSession {
  id: string;
  name: string;
  createdAt: Date | string;
  lastMessageAt: Date | string;
  messageCount: number;
}

const STORAGE_KEY = 'alpha-insights-chat-history';
const SESSION_KEY = 'alpha-insights-current-session';

export class ChatStorage {
  static getSessions(): ChatSession[] {
    if (typeof window === 'undefined') return [];
    
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static saveSessions(sessions: ChatSession[]): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error('Erro ao salvar sessões:', error);
    }
  }

  static getMessages(sessionId: string): ChatMessage[] {
    if (typeof window === 'undefined') return [];
    
    try {
      const data = localStorage.getItem(`chat-messages-${sessionId}`);
      const messages = data ? JSON.parse(data) : [];
      return messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
    } catch {
      return [];
    }
  }

  static saveMessages(sessionId: string, messages: ChatMessage[]): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(`chat-messages-${sessionId}`, JSON.stringify(messages));
    } catch (error) {
      console.error('Erro ao salvar mensagens:', error);
    }
  }

  static getCurrentSessionId(): string | null {
    if (typeof window === 'undefined') return null;
    
    try {
      return localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  }

  static setCurrentSessionId(sessionId: string): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(SESSION_KEY, sessionId);
    } catch (error) {
      console.error('Erro ao salvar sessão atual:', error);
    }
  }

  static createNewSession(name?: string): ChatSession {
    const session: ChatSession = {
      id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name || `Conversa ${new Date().toLocaleDateString('pt-BR')}`,
      createdAt: new Date(),
      lastMessageAt: new Date(),
      messageCount: 0
    };

    const sessions = this.getSessions();
    sessions.unshift(session);
    this.saveSessions(sessions);
    this.setCurrentSessionId(session.id);

    return session;
  }

  static addMessage(sessionId: string, message: Omit<ChatMessage, 'id' | 'sessionId'>): ChatMessage {
    const newMessage: ChatMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      sessionId
    };

    const messages = this.getMessages(sessionId);
    messages.push(newMessage);
    this.saveMessages(sessionId, messages);

    // Atualizar sessão
    const sessions = this.getSessions();
    const sessionIndex = sessions.findIndex(s => s.id === sessionId);
    if (sessionIndex !== -1) {
      sessions[sessionIndex].lastMessageAt = new Date();
      sessions[sessionIndex].messageCount = messages.length;
      this.saveSessions(sessions);
    }

    return newMessage;
  }

  static deleteSession(sessionId: string): void {
    const sessions = this.getSessions();
    const filteredSessions = sessions.filter(s => s.id !== sessionId);
    this.saveSessions(filteredSessions);

    // Remover mensagens da sessão
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(`chat-messages-${sessionId}`);
      } catch (error) {
        console.error('Erro ao remover mensagens:', error);
      }
    }

    // Se for a sessão atual, criar uma nova
    if (this.getCurrentSessionId() === sessionId) {
      this.createNewSession();
    }
  }

  static renameSession(sessionId: string, newName: string): void {
    const sessions = this.getSessions();
    const sessionIndex = sessions.findIndex(s => s.id === sessionId);
    if (sessionIndex !== -1) {
      sessions[sessionIndex].name = newName;
      this.saveSessions(sessions);
    }
  }
}
