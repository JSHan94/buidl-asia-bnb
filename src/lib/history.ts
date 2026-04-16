import type { HistoryEntry } from '../types/flow';

const HISTORY_KEY = 'bnb_intent_history';

export function readHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed as HistoryEntry[] : [];
  } catch {
    return [];
  }
}

export function writeHistory(entry: HistoryEntry) {
  if (typeof window === 'undefined') return;
  const current = readHistory();
  current.unshift(entry);
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(current.slice(0, 50)));
}
