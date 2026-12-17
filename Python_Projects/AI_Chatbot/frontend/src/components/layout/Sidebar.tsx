import { LogOut, Moon, Plus, Sun } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { useChat } from "../../hooks/useChat";
import { useTheme } from "../../context/ThemeContext";
import { ConversationList } from "../conversations/ConversationList";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const { startNewChat } = useChat();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex h-full flex-col bg-slate-50 dark:bg-slate-900">
      <div className="p-3">
        <button
          onClick={() => { startNewChat(); onNavigate?.(); }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" /> New chat
        </button>
      </div>

      <ConversationList onNavigate={onNavigate} />

      <div className="flex items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-800">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold uppercase text-white">
          {user?.username.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{user?.username}</p>
          <p className="truncate text-xs text-slate-500">{user?.email}</p>
        </div>
        <button onClick={toggleTheme} title="Toggle theme" aria-label="Toggle theme" className="rounded-md p-2 hover:bg-slate-200 dark:hover:bg-slate-800">
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button onClick={() => void logout()} title="Log out" aria-label="Log out" className="rounded-md p-2 hover:bg-slate-200 dark:hover:bg-slate-800">
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
