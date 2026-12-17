export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://localhost:8000/api";

export const STORAGE_KEYS = {
  token: "chatbot.token",
  theme: "chatbot.theme",
  settings: "chatbot.settings",
} as const;

export const DEFAULT_SETTINGS = { model: null, temperature: 0.7, maxOutputTokens: 2048 } as const;
export const AUTH_EXPIRED_EVENT = "chatbot:auth-expired";
