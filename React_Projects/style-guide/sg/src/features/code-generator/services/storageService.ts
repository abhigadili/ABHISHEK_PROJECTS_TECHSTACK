import { Base64 } from 'js-base64';
import { Conversation } from '../types/conversation';

const STORAGE_KEYS = {
  API_KEY: 'rcx_code_gen_api_key',
  CONVERSATIONS: 'rcx_code_gen_conversations',
  SETTINGS: 'rcx_code_gen_settings',
} as const;

export interface StorageSettings {
  encryptApiKey: boolean;
  rememberApiKey: boolean;
  defaultModel: string;
}

class StorageService {
  // API Key Management
  saveApiKey(key: string, encrypt = true): void {
    try {
      const stored = encrypt ? Base64.encode(key) : key;
      localStorage.setItem(STORAGE_KEYS.API_KEY, stored);
    } catch (error) {
      console.error('Failed to save API key:', error);
      throw new Error('Could not save API key');
    }
  }

  getApiKey(encrypted = true): string | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.API_KEY);
      if (!stored) return null;
      return encrypted ? Base64.decode(stored) : stored;
    } catch (error) {
      console.error('Failed to retrieve API key:', error);
      return null;
    }
  }

  clearApiKey(): void {
    localStorage.removeItem(STORAGE_KEYS.API_KEY);
  }

  // Conversation Management
  saveConversation(conversation: Conversation): void {
    try {
      const conversations = this.getAllConversations();
      const index = conversations.findIndex(c => c.id === conversation.id);

      if (index >= 0) {
        conversations[index] = conversation;
      } else {
        conversations.push(conversation);
      }

      localStorage.setItem(
        STORAGE_KEYS.CONVERSATIONS,
        JSON.stringify(conversations)
      );
    } catch (error) {
      console.error('Failed to save conversation:', error);
    }
  }

  getAllConversations(): Conversation[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load conversations:', error);
      return [];
    }
  }

  deleteConversation(id: string): void {
    const conversations = this.getAllConversations()
      .filter(c => c.id !== id);
    localStorage.setItem(
      STORAGE_KEYS.CONVERSATIONS,
      JSON.stringify(conversations)
    );
  }

  // Settings Management
  saveSettings(settings: Partial<StorageSettings>): void {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  }

  getSettings(): StorageSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      const settings = stored ? JSON.parse(stored) : this.getDefaultSettings();

      // Migrate old model names to new format
      if (settings.defaultModel === 'llama3.1:latest' ||
          settings.defaultModel === 'claude-2.1' ||
          settings.defaultModel === 'anthropic.claude-3-5-sonnet-20241022-v2:0') {
        settings.defaultModel = 'anthropic/claude-haiku-4.5';
        this.saveSettings(settings);
      }

      return settings;
    } catch (error) {
      return this.getDefaultSettings();
    }
  }

  private getDefaultSettings(): StorageSettings {
    return {
      encryptApiKey: true,
      rememberApiKey: true,
      defaultModel: 'anthropic/claude-haiku-4.5',
    };
  }
}

export const storageService = new StorageService();
