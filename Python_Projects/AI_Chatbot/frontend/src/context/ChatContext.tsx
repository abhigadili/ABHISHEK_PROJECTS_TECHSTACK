import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import { chatService } from "../services/chatService";
import { conversationService } from "../services/conversationService";
import type { ApiMessage, ChatMessage, ChatSettings, ModelCatalog, ModelInfo, StreamEvent } from "../types/chat";
import type { Conversation } from "../types/conversation";
import { DEFAULT_SETTINGS, STORAGE_KEYS } from "../utils/constants";
import { getErrorMessage } from "../utils/helpers";
import { useToast } from "./ToastContext";

export interface ChatContextValue {
  conversations: Conversation[];
  activeId: number | null;
  activeConversation: Conversation | null;
  messages: ChatMessage[];
  loadingConversations: boolean;
  loadingMessages: boolean;
  isStreaming: boolean;
  catalog: ModelCatalog | null;
  settings: ChatSettings;
  selectedModel: ModelInfo | null;
  updateSettings: (patch: Partial<ChatSettings>) => void;
  openConversation: (id: number | null) => void;
  startNewChat: () => void;
  sendMessage: (text: string) => Promise<void>;
  regenerate: () => Promise<void>;
  stopStreaming: () => void;
  renameConversation: (id: number, title: string) => Promise<void>;
  deleteConversation: (id: number) => Promise<void>;
  clearConversation: () => Promise<void>;
}

export const ChatContext = createContext<ChatContextValue | null>(null);

function loadSettings(): ChatSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (raw) return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<ChatSettings>) };
  } catch {
    /* corrupted value: fall back to defaults */
  }
  return { ...DEFAULT_SETTINGS };
}

const toUi = (m: ApiMessage): ChatMessage => ({ id: m.id, role: m.role, content: m.content, created_at: m.created_at });
let tempCounter = 0;
const tempId = (prefix: string) => `${prefix}-${++tempCounter}`;

/**
 * Holds everything about the chat session: conversation list, the open conversation's messages,
 * model settings and the streaming state machine. Components only call the actions exposed here.
 */
export function ChatProvider({ activeId, children }: { activeId: number | null; children: ReactNode }) {
  const navigate = useNavigate();
  const { notify } = useToast();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [catalog, setCatalog] = useState<ModelCatalog | null>(null);
  const [settings, setSettings] = useState<ChatSettings>(loadSettings);

  const abortRef = useRef<AbortController | null>(null);
  /** Conversation id whose messages we already hold locally (skip re-fetching right after creating it). */
  const skipLoadFor = useRef<number | null>(null);

  // ----------------------------------------------------------------- bootstrap
  useEffect(() => {
    conversationService
      .list()
      .then((r) => setConversations(r.items))
      .catch((e) => notify("error", getErrorMessage(e)))
      .finally(() => setLoadingConversations(false));
    chatService
      .models()
      .then(setCatalog)
      .catch((e) => notify("error", getErrorMessage(e)));
  }, [notify]);

  const loadMessages = useCallback(
    async (id: number) => {
      try {
        setMessages((await chatService.messages(id)).map(toUi));
      } catch (e) {
        notify("error", getErrorMessage(e));
      }
    },
    [notify],
  );

  // Load messages whenever the URL points to a different conversation.
  useEffect(() => {
    abortRef.current?.abort();
    if (activeId === null) {
      setMessages([]);
      return;
    }
    if (skipLoadFor.current === activeId) {
      skipLoadFor.current = null;
      return;
    }
    setLoadingMessages(true);
    chatService
      .messages(activeId)
      .then((m) => setMessages(m.map(toUi)))
      .catch((e) => {
        notify("error", getErrorMessage(e));
        navigate("/chat", { replace: true });
      })
      .finally(() => setLoadingMessages(false));
  }, [activeId, navigate, notify]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // ------------------------------------------------------------------ settings
  const selectedModel = useMemo<ModelInfo | null>(() => {
    if (!catalog) return null;
    const wanted = settings.model ?? activeConversationModel(conversations, activeId) ?? catalog.default_model;
    return catalog.models.find((m) => m.id === wanted) ?? catalog.models.find((m) => m.is_default) ?? catalog.models[0] ?? null;
  }, [catalog, settings.model, conversations, activeId]);

  const updateSettings = useCallback((patch: Partial<ChatSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(next));
      return next;
    });
  }, []);

  // ----------------------------------------------------------------- streaming
  const upsertConversation = useCallback((conv: Conversation) => {
    setConversations((prev) => [conv, ...prev.filter((c) => c.id !== conv.id)]);
  }, []);

  /** Shared consumer of SSE frames for both "send" and "regenerate". */
  const runStream = useCallback(
    async (start: (onEvent: (e: StreamEvent) => void, signal: AbortSignal) => Promise<void>, conversationId: number) => {
      const controller = new AbortController();
      abortRef.current = controller;
      setIsStreaming(true);
      const assistantTemp = tempId("assistant");
      setMessages((prev) => [...prev, { id: assistantTemp, role: "assistant", content: "", streaming: true }]);

      let failed = false;
      const onEvent = (event: StreamEvent) => {
        switch (event.type) {
          case "start":
            if (event.user_message) {
              const saved = toUi(event.user_message);
              setMessages((prev) => prev.map((m) => (typeof m.id === "string" && m.id.startsWith("user-") ? saved : m)));
            }
            break;
          case "delta":
            setMessages((prev) => prev.map((m) => (m.id === assistantTemp ? { ...m, content: m.content + event.content } : m)));
            break;
          case "done":
            setMessages((prev) => prev.map((m) => (m.id === assistantTemp ? toUi(event.message) : m)));
            if (event.conversation) upsertConversation(event.conversation);
            if (event.truncated) notify("info", "The answer hit the max output token limit and was cut off.");
            break;
          case "error":
            failed = true;
            notify("error", event.detail);
            break;
        }
      };

      try {
        await start(onEvent, controller.signal);
      } catch (e) {
        if (!controller.signal.aborted) {
          failed = true;
          notify("error", getErrorMessage(e));
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
        // On failure/stop the server may hold partial data: re-sync with the source of truth.
        if (failed || controller.signal.aborted) await loadMessages(conversationId);
      }
    },
    [loadMessages, notify, upsertConversation],
  );

  const supportsTemp = selectedModel?.supports_temperature ?? true;
  const effectiveSettings = useMemo<ChatSettings>(
    () => ({ ...settings, model: selectedModel?.id ?? settings.model }),
    [settings, selectedModel],
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || isStreaming) return;

      let conversationId = activeId;
      if (conversationId === null) {
        try {
          const conv = await conversationService.create(effectiveSettings.model);
          upsertConversation(conv);
          conversationId = conv.id;
          skipLoadFor.current = conv.id; // we already hold the (empty) message list
          navigate(`/chat/${conv.id}`);
        } catch (e) {
          notify("error", getErrorMessage(e));
          return;
        }
      }
      const id = conversationId;
      setMessages((prev) => [...prev, { id: tempId("user"), role: "user", content }]);
      await runStream((onEvent, signal) => chatService.stream(id, content, effectiveSettings, supportsTemp, onEvent, signal), id);
    },
    [activeId, isStreaming, effectiveSettings, supportsTemp, navigate, notify, runStream, upsertConversation],
  );

  const regenerate = useCallback(async () => {
    if (activeId === null || isStreaming) return;
    const id = activeId;
    setMessages((prev) => (prev.length && prev[prev.length - 1].role === "assistant" ? prev.slice(0, -1) : prev));
    await runStream((onEvent, signal) => chatService.regenerate(id, effectiveSettings, supportsTemp, onEvent, signal), id);
  }, [activeId, isStreaming, effectiveSettings, supportsTemp, runStream]);

  const stopStreaming = useCallback(() => abortRef.current?.abort(), []);

  // ------------------------------------------------------- conversation actions
  const openConversation = useCallback((id: number | null) => navigate(id === null ? "/chat" : `/chat/${id}`), [navigate]);
  const startNewChat = useCallback(() => navigate("/chat"), [navigate]);

  const renameConversation = useCallback(
    async (id: number, title: string) => {
      try {
        const updated = await conversationService.rename(id, title);
        setConversations((prev) => prev.map((c) => (c.id === id ? updated : c)));
      } catch (e) {
        notify("error", getErrorMessage(e));
      }
    },
    [notify],
  );

  const deleteConversation = useCallback(
    async (id: number) => {
      try {
        await conversationService.remove(id);
        setConversations((prev) => prev.filter((c) => c.id !== id));
        if (id === activeId) navigate("/chat", { replace: true });
        notify("success", "Conversation deleted");
      } catch (e) {
        notify("error", getErrorMessage(e));
      }
    },
    [activeId, navigate, notify],
  );

  const clearConversation = useCallback(async () => {
    if (activeId === null) return;
    try {
      await chatService.clear(activeId);
      setMessages([]);
    } catch (e) {
      notify("error", getErrorMessage(e));
    }
  }, [activeId, notify]);

  const activeConversation = useMemo(() => conversations.find((c) => c.id === activeId) ?? null, [conversations, activeId]);

  const value = useMemo<ChatContextValue>(
    () => ({
      conversations, activeId, activeConversation, messages, loadingConversations, loadingMessages, isStreaming,
      catalog, settings, selectedModel, updateSettings, openConversation, startNewChat, sendMessage, regenerate,
      stopStreaming, renameConversation, deleteConversation, clearConversation,
    }),
    [
      conversations, activeId, activeConversation, messages, loadingConversations, loadingMessages, isStreaming,
      catalog, settings, selectedModel, updateSettings, openConversation, startNewChat, sendMessage, regenerate,
      stopStreaming, renameConversation, deleteConversation, clearConversation,
    ],
  );
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

function activeConversationModel(conversations: Conversation[], activeId: number | null): string | null {
  return conversations.find((c) => c.id === activeId)?.model_name ?? null;
}
