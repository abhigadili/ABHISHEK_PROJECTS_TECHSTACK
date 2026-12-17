import { useMemo, useState } from "react";

import { useChat } from "../../hooks/useChat";
import type { Conversation } from "../../types/conversation";
import { groupByDate } from "../../utils/helpers";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { Spinner } from "../common/Spinner";
import { ConversationItem } from "./ConversationItem";

export function ConversationList({ onNavigate }: { onNavigate?: () => void }) {
  const { conversations, activeId, loadingConversations, openConversation, renameConversation, deleteConversation } = useChat();
  const [pendingDelete, setPendingDelete] = useState<Conversation | null>(null);
  const groups = useMemo(() => groupByDate(conversations), [conversations]);

  if (loadingConversations) {
    return <div className="flex justify-center py-6 text-indigo-600"><Spinner /></div>;
  }
  if (conversations.length === 0) {
    return <p className="px-3 py-6 text-center text-sm text-slate-500">No conversations yet. Start a new chat!</p>;
  }

  return (
    <>
      <nav className="scroll-thin flex-1 space-y-4 overflow-y-auto px-2 pb-2" aria-label="Conversations">
        {groups.map(([label, items]) => (
          <div key={label}>
            <h3 className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</h3>
            <div className="space-y-0.5">
              {items.map((c) => (
                <ConversationItem
                  key={c.id}
                  conversation={c}
                  active={c.id === activeId}
                  onOpen={() => { openConversation(c.id); onNavigate?.(); }}
                  onRename={(t) => void renameConversation(c.id, t)}
                  onDelete={() => setPendingDelete(c)}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete conversation?"
        message={`"${pendingDelete?.title ?? ""}" and all its messages will be permanently deleted.`}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => { if (pendingDelete) void deleteConversation(pendingDelete.id); setPendingDelete(null); }}
      />
    </>
  );
}
