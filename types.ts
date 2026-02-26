
export interface BitState {
  value: number;
  weight: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface Example {
  binary: string;
  decimal: number;
  steps: string[];
}
