import { SendHorizontal, Square } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { useChat } from "../../hooks/useChat";

const MAX_LENGTH = 32000; // keep in sync with SendMessageRequest.content max_length on the backend

export function ChatInput() {
  const { sendMessage, isStreaming, stopStreaming, activeId } = useChat();
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  // Auto-grow up to ~8 lines.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [text]);

  useEffect(() => ref.current?.focus(), [activeId]);

  const submit = () => {
    if (!text.trim() || isStreaming) return;
    const value = text;
    setText("");
    void sendMessage(value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends, Shift+Enter inserts a new line. Ignore Enter while an IME is composing.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-slate-300 bg-white p-2 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-900">
        <textarea
          ref={ref}
          value={text}
          maxLength={MAX_LENGTH}
          rows={1}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Message the assistant…  (Enter to send, Shift+Enter for new line)"
          className="max-h-[200px] flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-slate-400"
          aria-label="Message"
        />
        {isStreaming ? (
          <button onClick={stopStreaming} title="Stop generating" className="rounded-xl bg-slate-800 p-2.5 text-white hover:bg-slate-700 dark:bg-slate-200 dark:text-slate-900">
            <Square className="h-4 w-4 fill-current" />
          </button>
        ) : (
          <button onClick={submit} disabled={!text.trim()} title="Send" className="rounded-xl bg-indigo-600 p-2.5 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40">
            <SendHorizontal className="h-4 w-4" />
          </button>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-slate-400">AI can make mistakes. Check important information.</p>
    </div>
  );
}
