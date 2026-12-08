import { Message } from './conversation';

export interface LLMConfig {
  apiKey: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

// Keep for backwards compatibility
export type AnthropicConfig = LLMConfig;

export interface GenerateCodeRequest {
  prompt: string;
  conversationHistory?: Message[];
}

export interface GenerateCodeResponse {
  code: string;
  explanation: string;
  fullResponse: string;
}

export interface StreamChunk {
  delta: string;
  isComplete: boolean;
}
