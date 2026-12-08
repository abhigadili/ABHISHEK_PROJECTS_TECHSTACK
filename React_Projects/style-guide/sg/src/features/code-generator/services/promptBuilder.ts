import { SYSTEM_PROMPT } from '../constants/prompts';
import { Message } from '../types/conversation';

export class PromptBuilder {
  buildSystemPrompt(): string {
    return SYSTEM_PROMPT;
  }

  buildConversationContext(messages: Message[]): Array<{ role: string; content: string }> {
    // Filter out system messages and format for chat API
    return messages
      .filter(m => m.role !== 'system')
      .map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      }));
  }

  extractCodeFromResponse(response: string): string | null {
    // Extract code from markdown code blocks
    const codeBlockRegex = /```(?:tsx|typescript|jsx|javascript|ts|js)?\s*\n([\s\S]*?)\n```/;
    const match = response.match(codeBlockRegex);
    return match ? match[1].trim() : null;
  }

  hasCode(response: string): boolean {
    return /```(?:tsx|typescript|jsx|javascript|ts|js)?/.test(response);
  }
}

export const promptBuilder = new PromptBuilder();
