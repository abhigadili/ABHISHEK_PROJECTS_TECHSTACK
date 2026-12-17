import axios from "axios";

/** Turn any thrown value into a human readable message (backend errors look like {detail, code}). */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = (error.response?.data as { detail?: unknown } | undefined)?.detail;
    if (typeof detail === "string") return detail;
    if (!error.response) return "Cannot reach the server. Is the backend running?";
    return `Request failed (${error.response.status})`;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return "This week";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function groupByDate<T extends { updated_at: string }>(items: T[]): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = formatRelativeDate(item.updated_at);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
