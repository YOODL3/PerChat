export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  tokenUsage?: {
    promptTokens: number;
    responseTokens: number;
    totalTokens: number;
  };
}

export interface Note {
  id: string;
  content: string;
  timestamp: number;
}

export interface AuthState {
  isAuthenticated: boolean;
}
