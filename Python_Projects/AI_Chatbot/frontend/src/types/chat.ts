export type Role = "user" | "assistant";

/** Message as returned by the API. */
export interface ApiMessage {
  id: number;
  conversation_id: number;
  role: Role;
  content: string;
  token_usage: number | null;
  created_at: string;
}

/** Message as rendered in the UI (may be a not-yet-saved optimistic/streaming one). */
export interface ChatMessage {
  id: number | string;
  role: Role;
  content: string;
  streaming?: boolean;
  created_at?: string;
}

export interface ModelInfo {
  id: string;
  supports_temperature: boolean;
  is_default: boolean;
}

export interface ModelCatalog {
  models: ModelInfo[];
  default_model: string;
  max_output_tokens_limit: number;
  openai_configured: boolean;
}

/** Model parameters the user can tweak (persisted in localStorage). */
export interface ChatSettings {
  model: string | null;
  temperature: number;
  maxOutputTokens: number;
}

/** Server-Sent-Event frames emitted by /chat/{id}/stream and /chat/{id}/regenerate. */
export type StreamEvent =
  | { type: "start"; user_message: ApiMessage | null }
  | { type: "delta"; content: string }
  | { type: "done"; message: ApiMessage; conversation: import("./conversation").Conversation | null; truncated: boolean }
  | { type: "error"; detail: string; code: string; partial_saved?: boolean };
