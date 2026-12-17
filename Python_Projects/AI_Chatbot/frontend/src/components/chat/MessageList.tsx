import { useCallback, useEffect, useRef } from "react";

import { useChat } from "../../hooks/useChat";
import { Spinner } from "../common/Spinner";
import { MessageBubble } from "./MessageBubble";

export function MessageList() {
  const { messages, loadingMessages, isStreaming, regenerate } = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);

  // Only auto-scroll while the user is already near the bottom, so they can scroll up during streaming.
  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (el) stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    stickToBottom.current = true; // a new message from the user always jumps to the bottom
  }, [messages.length]);

  if (loadingMessages) {
    return (
      <div className="flex flex-1 items-center justify-center text-indigo-600">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }

  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  return (
    <div ref={scrollRef} onScroll={onScroll} className="scroll-thin flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} canRegenerate={!isStreaming && m.id === lastAssistantId} onRegenerate={regenerate} />
        ))}
      </div>
    </div>
  );
}
