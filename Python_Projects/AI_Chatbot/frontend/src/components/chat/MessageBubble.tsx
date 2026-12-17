import { Bot, RefreshCw, User as UserIcon } from "lucide-react";
import { memo } from "react";

import type { ChatMessage } from "../../types/chat";
import { CopyButton } from "../common/CopyButton";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { TypingIndicator } from "./TypingIndicator";

interface Props {
  message: ChatMessage;
  canRegenerate: boolean;
  onRegenerate: () => void;
}

export const MessageBubble = memo(function MessageBubble({ message, canRegenerate, onRegenerate }: Props) {
  const isUser = message.role === "user";
  const waiting = message.streaming && message.content === "";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${isUser ? "bg-slate-700 text-white" : "bg-indigo-600 text-white"}`}>
        {isUser ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      <div className={`group min-w-0 max-w-[85%] ${isUser ? "" : "flex-1"}`}>
        {isUser ? (
          <div className="whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-indigo-600 px-4 py-2.5 text-sm text-white">
            {message.content}
          </div>
        ) : (
          <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-2 text-sm dark:bg-slate-800/80">
            {waiting ? (
              <TypingIndicator />
            ) : (
              <div className={message.streaming ? "cursor-blink" : ""}>
                <MarkdownRenderer content={message.content} />
              </div>
            )}
          </div>
        )}

        {!isUser && !message.streaming && (
          <div className="mt-1 flex gap-1 text-slate-500 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
            <CopyButton text={message.content} label="Copy" />
            {canRegenerate && (
              <button onClick={onRegenerate} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs hover:bg-slate-500/20">
                <RefreshCw className="h-3.5 w-3.5" /> Regenerate
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
