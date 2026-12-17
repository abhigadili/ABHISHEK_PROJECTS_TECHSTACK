import { Check, MessageSquare, Pencil, Trash2, X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

import type { Conversation } from "../../types/conversation";

interface Props {
  conversation: Conversation;
  active: boolean;
  onOpen: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}

export function ConversationItem({ conversation, active, onOpen, onRename, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(conversation.title);

  const save = () => {
    const next = title.trim();
    if (next && next !== conversation.title) onRename(next);
    setEditing(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1 rounded-lg bg-slate-200 p-1.5 dark:bg-slate-800">
        <input
          autoFocus value={title} maxLength={255}
          onChange={(e) => setTitle(e.target.value)} onKeyDown={onKey}
          aria-label="Conversation title"
          className="min-w-0 flex-1 rounded bg-white px-2 py-1 text-sm outline-none dark:bg-slate-900"
        />
        <button onClick={save} aria-label="Save title"><Check className="h-4 w-4 text-emerald-600" /></button>
        <button onClick={() => setEditing(false)} aria-label="Cancel rename"><X className="h-4 w-4" /></button>
      </div>
    );
  }

  return (
    <div
      className={`group flex items-center gap-2 rounded-lg px-2 py-2 text-sm ${
        active ? "bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-100" : "hover:bg-slate-200 dark:hover:bg-slate-800"
      }`}
    >
      <button onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2 text-left" title={conversation.title}>
        <MessageSquare className="h-4 w-4 shrink-0 opacity-60" />
        <span className="truncate">{conversation.title}</span>
      </button>
      <div className="flex shrink-0 gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100">
        <button onClick={() => { setTitle(conversation.title); setEditing(true); }} aria-label="Rename conversation" title="Rename">
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button onClick={onDelete} aria-label="Delete conversation" title="Delete">
          <Trash2 className="h-3.5 w-3.5 text-red-500" />
        </button>
      </div>
    </div>
  );
}
