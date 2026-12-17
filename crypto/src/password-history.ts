/** Previous passwords of a login (newest first, at most 10), kept INSIDE the encrypted item. */
export interface HistoryEntry { password: string; at: string }
export const HISTORY_MAX = 10;

/** `history` for a login whose password goes from `prev` to `next`; unchanged when it did not change or there was no old one. */
export function pushHistory(prev: { password?: string; history?: HistoryEntry[] } | undefined, next: { password?: string; history?: HistoryEntry[] }, now = new Date()): HistoryEntry[] | undefined {
  const old = prev?.history ?? next.history;
  if (!prev?.password || prev.password === (next.password ?? "")) return old;
  return [{ password: prev.password, at: now.toISOString() }, ...(old ?? [])].slice(0, HISTORY_MAX);
}
