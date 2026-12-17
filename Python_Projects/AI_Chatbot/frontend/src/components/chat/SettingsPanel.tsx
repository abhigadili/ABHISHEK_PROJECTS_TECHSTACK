import { Settings2, Trash2, X } from "lucide-react";
import { useState } from "react";

import { useChat } from "../../hooks/useChat";
import { clamp } from "../../utils/helpers";
import { ConfirmDialog } from "../common/ConfirmDialog";

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { catalog, settings, selectedModel, updateSettings, clearConversation, activeId, messages } = useChat();
  const [confirmClear, setConfirmClear] = useState(false);
  const limit = catalog?.max_output_tokens_limit ?? 8192;

  return (
    <aside className="absolute right-0 top-0 z-30 flex h-full w-full max-w-xs flex-col border-l border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
        <h2 className="flex items-center gap-2 font-semibold"><Settings2 className="h-4 w-4" /> Chat settings</h2>
        <button onClick={onClose} aria-label="Close settings"><X className="h-4 w-4" /></button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-4 text-sm">
        <div>
          <label htmlFor="model" className="mb-1 block font-medium">Model</label>
          <select
            id="model"
            value={selectedModel?.id ?? ""}
            onChange={(e) => updateSettings({ model: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
          >
            {catalog?.models.map((m) => <option key={m.id} value={m.id}>{m.id}</option>)}
          </select>
          {!catalog?.openai_configured && catalog && (
            <p className="mt-2 text-xs text-amber-600">The server has no OPENAI_API_KEY configured, so replies will fail.</p>
          )}
        </div>

        <div>
          <label htmlFor="temp" className="mb-1 flex justify-between font-medium">
            <span>Temperature</span>
            <span className="text-slate-500">{selectedModel?.supports_temperature ? settings.temperature.toFixed(1) : "n/a"}</span>
          </label>
          <input
            id="temp" type="range" min={0} max={2} step={0.1}
            value={settings.temperature}
            disabled={!selectedModel?.supports_temperature}
            onChange={(e) => updateSettings({ temperature: Number(e.target.value) })}
            className="w-full accent-indigo-600 disabled:opacity-40"
          />
          <p className="mt-1 text-xs text-slate-500">
            {selectedModel?.supports_temperature ? "Lower = focused, higher = creative." : "This model does not support temperature."}
          </p>
        </div>

        <div>
          <label htmlFor="tokens" className="mb-1 block font-medium">Max output tokens</label>
          <input
            id="tokens" type="number" min={16} max={limit} step={64}
            value={settings.maxOutputTokens}
            onChange={(e) => updateSettings({ maxOutputTokens: clamp(Number(e.target.value) || 16, 16, limit) })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
          />
          <p className="mt-1 text-xs text-slate-500">16 – {limit}. Settings are saved in this browser.</p>
        </div>

        <button
          disabled={activeId === null || messages.length === 0}
          onClick={() => setConfirmClear(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-300 px-3 py-2 text-red-600 hover:bg-red-50 disabled:opacity-40 dark:border-red-900 dark:hover:bg-red-950"
        >
          <Trash2 className="h-4 w-4" /> Clear conversation
        </button>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear this conversation?"
        message="All messages in this conversation will be permanently deleted. The conversation itself is kept."
        confirmLabel="Clear"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => { setConfirmClear(false); void clearConversation(); }}
      />
    </aside>
  );
}
