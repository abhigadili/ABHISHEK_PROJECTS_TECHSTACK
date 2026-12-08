import { LLMConfig, GenerateCodeRequest, StreamChunk } from '../types/api';
import { promptBuilder } from './promptBuilder';

/**
 * OpenWebUI Service
 *
 * Connects to OpenWebUI instance using OpenAI-compatible API format.
 *
 * Model format: AWS Bedrock-style model names
 * Example: "anthropic.claude-3-5-sonnet-20241022-v2:0"
 *
 * To get your API key: Settings > Account > API Keys in OpenWebUI
 * To see available models: GET /api/models endpoint
 */

const OPENWEBUI_BASE_URL = 'https://openwebui.devops.lmvi.net';
// OpenWebUI uses OpenAI-compatible API
const CHAT_COMPLETIONS_ENDPOINT = `${OPENWEBUI_BASE_URL}/api/chat/completions`;
const DEFAULT_MODEL = 'anthropic/claude-haiku-4.5';

class OpenWebUIService {
  private config: LLMConfig | null = null;

  initialize(config: LLMConfig): void {
    this.config = config;
  }

  isInitialized(): boolean {
    return this.config !== null;
  }

  async validateApiKey(apiKey: string, model?: string): Promise<boolean> {
    try {
      // Make a minimal API call to validate
      const requestBody = {
        model: model || DEFAULT_MODEL,
        messages: [{ role: 'user', content: 'Hi' }],
      };

      console.log('Validating API key with request:', { endpoint: CHAT_COMPLETIONS_ENDPOINT, body: requestBody });

      const response = await fetch(CHAT_COMPLETIONS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Validation failed:', response.status, errorText);
      }

      return response.ok;
    } catch (error) {
      console.error('API key validation failed:', error);
      return false;
    }
  }

  async generateCode(request: GenerateCodeRequest): Promise<string> {
    if (!this.config) {
      throw new Error('OpenWebUI service not initialized');
    }

    const systemPrompt = promptBuilder.buildSystemPrompt();
    const conversationHistory = request.conversationHistory
      ? promptBuilder.buildConversationContext(request.conversationHistory)
      : [];

    const messages = [
      {
        role: 'system',
        content: systemPrompt,
      },
      ...conversationHistory,
      {
        role: 'user',
        content: request.prompt,
      },
    ];

    const requestBody: Record<string, unknown> = {
      model: this.config.model || DEFAULT_MODEL,
      messages,
      temperature: this.config.temperature || 0.7,
      stream: false,
    };

    // Only include max_tokens if explicitly set
    if (this.config.maxTokens) {
      requestBody.max_tokens = this.config.maxTokens;
    }

    console.log('Sending request to OpenWebUI:', {
      endpoint: CHAT_COMPLETIONS_ENDPOINT,
      model: requestBody.model,
      messageCount: messages.length,
    });

    try {
      const response = await fetch(CHAT_COMPLETIONS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('OpenWebUI API Error Response:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }
        throw new Error(`API Error (${response.status}): ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || '';
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`API Error: ${error.message}`);
      }
      throw error;
    }
  }

  async *generateCodeStream(
    request: GenerateCodeRequest
  ): AsyncGenerator<StreamChunk, void, unknown> {
    if (!this.config) {
      throw new Error('OpenWebUI service not initialized');
    }

    const systemPrompt = promptBuilder.buildSystemPrompt();
    const conversationHistory = request.conversationHistory
      ? promptBuilder.buildConversationContext(request.conversationHistory)
      : [];

    const messages = [
      {
        role: 'system',
        content: systemPrompt,
      },
      ...conversationHistory,
      {
        role: 'user',
        content: request.prompt,
      },
    ];

    const requestBody: Record<string, unknown> = {
      model: this.config.model || DEFAULT_MODEL,
      messages,
      temperature: this.config.temperature || 0.7,
      stream: true,
    };

    // Only include max_tokens if explicitly set
    if (this.config.maxTokens) {
      requestBody.max_tokens = this.config.maxTokens;
    }

    try {
      const response = await fetch(CHAT_COMPLETIONS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('OpenWebUI API Error Response:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }
        throw new Error(`API Error (${response.status}): ${JSON.stringify(errorData)}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body is not readable');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          yield {
            delta: '',
            isComplete: true,
          };
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine || trimmedLine === 'data: [DONE]') {
            continue;
          }

          if (trimmedLine.startsWith('data: ')) {
            try {
              const jsonStr = trimmedLine.slice(6);
              const data = JSON.parse(jsonStr);
              const content = data.choices[0]?.delta?.content;

              if (content) {
                yield {
                  delta: content,
                  isComplete: false,
                };
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e);
            }
          }
        }
      }
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`API Error: ${error.message}`);
      }
      throw error;
    }
  }
}

export const openwebuiService = new OpenWebUIService();
