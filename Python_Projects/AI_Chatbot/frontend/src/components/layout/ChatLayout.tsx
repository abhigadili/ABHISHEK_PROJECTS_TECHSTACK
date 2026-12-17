import { Menu, Settings2 } from "lucide-react";
import { useState, type ReactNode } from "react";

import { useChat } from "../../hooks/useChat";
import { SettingsPanel } from "../chat/SettingsPanel";
import { Sidebar } from "./Sidebar";

/** Responsive shell: fixed sidebar on >= md, slide-over drawer on mobile; settings panel overlays the right side. */
export function ChatLayout({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { activeConversation, selectedModel } = useChat();

  return (
    <div className="flex h-full overflow-hidden">
      <aside className="hidden w-72 shrink-0 border-r border-slate-200 dark:border-slate-800 md:block">
        <Sidebar />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 shadow-xl">
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <button className="md:hidden" onClick={() => setDrawerOpen(true)} aria-label="Open sidebar"><Menu className="h-5 w-5" /></button>
          <h1 className="min-w-0 flex-1 truncate text-sm font-semibold">{activeConversation?.title ?? "New chat"}</h1>
          {selectedModel && (
            <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300 sm:inline" title="Selected model">
              {selectedModel.id}
            </span>
          )}
          <button onClick={() => setSettingsOpen((o) => !o)} aria-label="Chat settings" title="Chat settings" className="rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
            <Settings2 className="h-4 w-4" />
          </button>
        </header>
        {children}
        {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
      </main>
    </div>
  );
}
