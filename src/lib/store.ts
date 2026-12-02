/**
 * On-device storage only. Nothing in this file talks to a network.
 * Logs never contain free text describing a trigger — only taps.
 */
import Storage from 'expo-sqlite/kv-store';

export type Setting = 'quiet' | 'noisy' | 'stuck' | 'mobile' | 'one' | 'crowd';

export type LogEntry = {
  id: string;
  at: number; // epoch ms
  kind: 'moment' | 'left-room';
  intensity?: 1 | 2 | 3 | 4 | 5;
  settings: Setting[];
};

const LOGS_KEY = 'logs.v1';
const CARDS_KEY = 'customCards.v1';

export function getLogs(): LogEntry[] {
  const raw = Storage.getItemSync(LOGS_KEY);
  return raw ? (JSON.parse(raw) as LogEntry[]) : [];
}

export function saveLogs(logs: LogEntry[]) {
  Storage.setItemSync(LOGS_KEY, JSON.stringify(logs));
}

export function addLog(entry: Omit<LogEntry, 'id' | 'at'>): LogEntry {
  const full: LogEntry = { ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: Date.now() };
  saveLogs([full, ...getLogs()]);
  return full;
}

export function updateLog(id: string, patch: Partial<LogEntry>) {
  saveLogs(getLogs().map((l) => (l.id === id ? { ...l, ...patch } : l)));
}

export function deleteLog(id: string) {
  saveLogs(getLogs().filter((l) => l.id !== id));
}

export function getCustomCards(): string[] {
  const raw = Storage.getItemSync(CARDS_KEY);
  return raw ? (JSON.parse(raw) as string[]) : [];
}

export function saveCustomCards(cards: string[]) {
  Storage.setItemSync(CARDS_KEY, JSON.stringify(cards));
}

const DUMP_KEY = 'brainDump.v1';

export type DumpItem = { id: string; text: string; at: number };

export function getDump(): DumpItem[] {
  const raw = Storage.getItemSync(DUMP_KEY);
  return raw ? (JSON.parse(raw) as DumpItem[]) : [];
}

export function saveDump(items: DumpItem[]) {
  Storage.setItemSync(DUMP_KEY, JSON.stringify(items));
}
