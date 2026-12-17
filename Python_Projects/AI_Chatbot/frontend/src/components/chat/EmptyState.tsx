import { Code2, Lightbulb, MessageSquare, PenLine } from "lucide-react";

import { useChat } from "../../hooks/useChat";

const SUGGESTIONS = [
  { icon: Code2, text: "Write a Python function that validates an email address" },
  { icon: Lightbulb, text: "Explain how JWT authentication works in simple terms" },
  { icon: PenLine, text: "Help me draft a polite follow-up email" },
];

export function EmptyState() {
  const { sendMessage, isStreaming } = useChat();
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
        <MessageSquare className="h-7 w-7" />
      </div>
      <h2 className="text-2xl font-semibold">How can I help you today?</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Ask anything, or try one of these:</p>
      <div className="mt-6 grid w-full max-w-2xl gap-3 sm:grid-cols-3">
        {SUGGESTIONS.map(({ icon: Icon, text }) => (
          <button
            key={text}
            disabled={isStreaming}
            onClick={() => sendMessage(text)}
            className="rounded-xl border border-slate-200 p-4 text-left text-sm transition hover:border-indigo-400 hover:bg-indigo-50 disabled:opacity-50 dark:border-slate-800 dark:hover:bg-slate-900"
          >
            <Icon className="mb-2 h-4 w-4 text-indigo-600" />
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
