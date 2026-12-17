# Frontend – Detailed Documentation

## How React talks to FastAPI
1. `VITE_API_BASE_URL` (default `http://localhost:8000/api`) is read in `utils/constants.ts`.
2. JSON calls go through the axios instance in `services/api.ts`; a request interceptor adds `Authorization: Bearer <token>` from `localStorage`, a response interceptor emits `chatbot:auth-expired` on a 401.
3. Streaming chat calls use `fetch` in `services/chatService.ts` (`streamRequest`) and parse Server-Sent Events by hand.
4. The browser enforces CORS; the backend’s `CORS_ORIGINS` must include the page origin (`http://localhost:5173`).
5. No secret is present in the frontend; only `VITE_*` variables are bundled.

## Entry & configuration
| File | Purpose |
|---|---|
| `index.html` | Mount point; inline script applies the saved theme before first paint (no flash). |
| `src/main.tsx` | Imports global CSS and the highlight.js theme, renders `<App/>` in `StrictMode`. |
| `src/App.tsx` | Provider tree: `ThemeProvider > ToastProvider > AuthProvider > BrowserRouter > AppRoutes` + `<Toaster/>`. |
| `vite.config.ts` | React + Tailwind (v4 Vite plugin) plugins, dev port 5173. |
| `tsconfig.json` | strict mode, `noUnusedLocals/Parameters`. |
| `styles/index.css` | Tailwind import, typography plugin, dark-mode variant (`.dark` class), code-block and animation styles. |

## Routing – `routes/AppRoutes.tsx`
`/login`, `/register` inside `PublicOnlyRoute`; `/chat`, `/chat/:conversationId` inside `ProtectedRoute`; everything else redirects to `/chat`. `ChatPage` is `React.lazy`-loaded with a `Suspense` spinner.

## State management (Context API)
| Context | State | Actions |
|---|---|---|
| `AuthContext` | `user`, `loading` (validating stored token) | `login`, `register`, `logout`; listens for the auth-expired event |
| `ThemeContext` | `theme` (`light`/`dark`, persisted) | `toggleTheme` (toggles `dark` class on `<html>`) |
| `ToastContext` | `toasts[]` | `notify(kind, msg)`, `dismiss` (auto-dismiss timers) |
| `ChatContext` | conversations, messages, `isStreaming`, model catalog, settings, `selectedModel` | `sendMessage`, `regenerate`, `stopStreaming`, `openConversation`, `startNewChat`, `renameConversation`, `deleteConversation`, `clearConversation`, `updateSettings` |

Context values are `useMemo`’d and callbacks `useCallback`’d to avoid needless renders. Hooks `useAuth` / `useChat` throw a clear error when used outside their provider.

### ChatContext internals
- **Bootstrap**: loads conversation list and model catalog.
- **Open conversation**: effect on `activeId` (from the URL) aborts any in-flight stream and loads messages. A `skipLoadFor` ref avoids overwriting the optimistic state right after a conversation was created on first send.
- **`runStream`** is shared by send & regenerate: adds an empty streaming assistant bubble, then handles events: `start` (replace temp user message with the saved one), `delta` (append), `done` (replace placeholder with saved message, move the conversation to the top of the list with its new title, notify if truncated), `error` (toast). On failure or user stop it re-fetches messages so the UI matches the DB (the server keeps partial answers).
- **Settings**: `model | null` (null = follow conversation/default), `temperature`, `maxOutputTokens`; persisted in `localStorage` (`chatbot.settings`). Temperature is only sent when the selected model supports it.

## Services (`src/services`)
`api.ts` (axios + interceptors), `authService` (register/login/me/logout), `conversationService` (list/create/get/rename/remove), `chatService` (models, messages, clear, `stream`, `regenerate`). `streamRequest` details: POST via `fetch` with an `AbortSignal`; non-2xx responses are JSON `{detail}` and are thrown as `Error`; a 2xx body is piped through `TextDecoderStream`, buffered, split on blank lines, and each `data: {json}` frame is passed to the callback.

## Types (`src/types`)
`auth.ts` (User, TokenResponse, payloads), `conversation.ts`, `chat.ts` (`ApiMessage`, `ChatMessage` for the UI, `ModelCatalog`, `ChatSettings`, discriminated union `StreamEvent`).

## Utils
`constants.ts` (API URL, storage keys, defaults), `helpers.ts` (`getErrorMessage` – extracts backend `detail`, `groupByDate`, `clamp`).

## Components
| Component | Props / state | What it does |
|---|---|---|
| `common/Spinner`, `FullPageSpinner` | `className` | loading indicators |
| `common/CopyButton` | `text`, `label?` / `copied` state | Clipboard API with `execCommand` fallback for non-HTTPS origins |
| `common/ConfirmDialog` | `open,title,message,confirmLabel,onConfirm,onCancel` | modal; Escape and backdrop cancel; used for delete and clear |
| `common/Toaster` | – (reads `ToastContext`) | stacked error/success/info notifications, `aria-live` |
| `auth/ProtectedRoute` (+ `PublicOnlyRoute`) | uses `useAuth` | route guards; remember origin in `location.state` so login returns there |
| `auth/AuthCard`, `Field` | title/subtitle/children | shared layout and labelled input for login/register |
| `layout/ChatLayout` | `children` / drawer & settings open state | responsive shell, header with title + selected model badge + settings button |
| `layout/Sidebar` | `onNavigate?` | New chat button, conversation list, user footer, theme toggle, logout |
| `conversations/ConversationList` | `onNavigate?` / `pendingDelete` | groups by date (Today/Yesterday/This week/date), delete confirmation |
| `conversations/ConversationItem` | conversation, active, callbacks / editing state | open, inline rename (Enter/Esc), delete |
| `chat/ChatInput` | local `text` | auto-growing textarea; **Enter sends, Shift+Enter newline** (IME-safe); Stop button while streaming; 32000-char cap |
| `chat/MessageList` | reads context / scroll refs | auto-scroll only if the user is near the bottom |
| `chat/MessageBubble` (memo) | `message, canRegenerate, onRegenerate` | user vs assistant styles, typing dots while waiting, blinking cursor while streaming, Copy/Regenerate actions |
| `chat/MarkdownRenderer` (memo) | `content` | react-markdown + GFM + highlight.js; custom `pre` → `CodeBlock` with language label + copy; links open in a new tab; HTML in answers is not rendered |
| `chat/TypingIndicator` | – | three bouncing dots |
| `chat/EmptyState` | – | greeting + three clickable suggestions |
| `chat/SettingsPanel` | `onClose` | model select, temperature slider (disabled for unsupported models), max tokens, clear conversation |

## Pages
`pages/Login/LoginPage.tsx`, `pages/Register/RegisterPage.tsx` – controlled forms, inline error from backend, submit spinner, client-side checks (password confirmation, min length). `pages/Chat/ChatPage.tsx` – parses `:conversationId` into `activeId`, mounts `ChatProvider`, shows `EmptyState` or `MessageList`, plus `ChatInput`.

## Authentication handling
Token in `localStorage`; `AuthContext` validates it via `/auth/me` on load; 401 anywhere → session cleared → `ProtectedRoute` redirects to `/login`.

## UI implementation notes
Tailwind utility classes; dark mode via `dark:` variants keyed on `html.dark`; Markdown typography via `@tailwindcss/typography` (`prose`); code blocks are always dark. Mobile: sidebar is a drawer (`md:hidden` overlay); settings panel overlays the right edge.
