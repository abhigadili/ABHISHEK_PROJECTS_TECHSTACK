import type { Conversation, ConversationList } from "../types/conversation";
import { api } from "./api";

export const conversationService = {
  list: (skip = 0, limit = 100) =>
    api.get<ConversationList>("/conversations", { params: { skip, limit } }).then((r) => r.data),
  create: (model_name?: string | null) =>
    api.post<Conversation>("/conversations", { model_name: model_name ?? undefined }).then((r) => r.data),
  get: (id: number) => api.get<Conversation>(`/conversations/${id}`).then((r) => r.data),
  rename: (id: number, title: string) => api.put<Conversation>(`/conversations/${id}`, { title }).then((r) => r.data),
  remove: (id: number) => api.delete(`/conversations/${id}`).then(() => undefined),
};
