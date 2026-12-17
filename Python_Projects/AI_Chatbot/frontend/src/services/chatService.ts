import type { ApiMessage, ChatSettings, ModelCatalog, StreamEvent } from "../types/chat";
import { API_BASE_URL, AUTH_EXPIRED_EVENT, STORAGE_KEYS } from "../utils/constants";
import { api } from "./api";

/** Convert UI settings into the request body the backend validates. */
function toApiSettings(s: ChatSettings, supportsTemperature: boolean) {
  return {
    model: s.model ?? undefined,
    // Reasoning models reject `temperature`, so it is only sent when the selected model supports it.
    temperature: supportsTemperature ? s.temperature : undefined,
    max_output_tokens: s.maxOutputTokens,
  };
}

/**
 * POST + read a Server-Sent-Events response. axios cannot expose a streaming body in the browser,
 * and EventSource only supports GET (and cannot send an Authorization header), so we use fetch().
 */
async function streamRequest(
  path: string,
  body: unknown,
  onEvent: (event: StreamEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      Authorization: `Bearer ${localStorage.getItem(STORAGE_KEYS.token) ?? ""}`,
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok || !response.body) {
    // Errors detected before streaming starts are plain JSON {detail, code}.
    let detail = `Request failed (${response.status})`;
    try {
      detail = (await response.json()).detail ?? detail;
    } catch {
      /* body was not JSON */
    }
    if (response.status === 401) window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    // A frame ends with a blank line; keep any incomplete tail for the next chunk.
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";
    for (const frame of frames) {
      const line = frame.split("\n").find((l) => l.startsWith("data: "));
      if (line) onEvent(JSON.parse(line.slice(6)) as StreamEvent);
    }
  }
}

export const chatService = {
  models: () => api.get<ModelCatalog>("/chat/models").then((r) => r.data),

  messages: (conversationId: number) =>
    api
      .get<{ items: ApiMessage[] }>(`/chat/${conversationId}/messages`, { params: { limit: 1000 } })
      .then((r) => r.data.items),

  clear: (conversationId: number) => api.delete(`/chat/${conversationId}/messages`).then(() => undefined),

  stream: (
    conversationId: number,
    content: string,
    settings: ChatSettings,
    supportsTemperature: boolean,
    onEvent: (e: StreamEvent) => void,
    signal: AbortSignal,
  ) =>
    streamRequest(
      `/chat/${conversationId}/stream`,
      { content, settings: toApiSettings(settings, supportsTemperature) },
      onEvent,
      signal,
    ),

  regenerate: (
    conversationId: number,
    settings: ChatSettings,
    supportsTemperature: boolean,
    onEvent: (e: StreamEvent) => void,
    signal: AbortSignal,
  ) =>
    streamRequest(
      `/chat/${conversationId}/regenerate`,
      { settings: toApiSettings(settings, supportsTemperature) },
      onEvent,
      signal,
    ),
};
