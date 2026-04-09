import { ActiveSession, DEFAULT_SETTINGS, Session, Settings } from './types';

const KEYS = {
  sessions: 'sessions',
  active: 'activeSession',
  settings: 'settings'
} as const;

export async function getSessions(): Promise<Session[]> {
  const r = await chrome.storage.local.get(KEYS.sessions);
  return (r[KEYS.sessions] as Session[] | undefined) ?? [];
}

export async function addSession(s: Session): Promise<void> {
  const all = await getSessions();
  all.push(s);
  await chrome.storage.local.set({ [KEYS.sessions]: all });
}

export async function deleteSession(id: string): Promise<void> {
  const all = await getSessions();
  await chrome.storage.local.set({
    [KEYS.sessions]: all.filter(s => s.id !== id)
  });
}

export async function getActiveSession(): Promise<ActiveSession | null> {
  const r = await chrome.storage.local.get(KEYS.active);
  return (r[KEYS.active] as ActiveSession | undefined) ?? null;
}

export async function setActiveSession(s: ActiveSession | null): Promise<void> {
  if (s) {
    await chrome.storage.local.set({ [KEYS.active]: s });
  } else {
    await chrome.storage.local.remove(KEYS.active);
  }
}

export async function getSettings(): Promise<Settings> {
  const r = await chrome.storage.local.get(KEYS.settings);
  const stored = (r[KEYS.settings] as Partial<Settings> | undefined) ?? {};
  return { ...DEFAULT_SETTINGS, ...stored };
}

export async function saveSettings(s: Settings): Promise<void> {
  await chrome.storage.local.set({ [KEYS.settings]: s });
}

export function onChanged(cb: () => void): () => void {
  const handler = (_changes: Record<string, chrome.storage.StorageChange>, area: string) => {
    if (area === 'local') cb();
  };
  chrome.storage.onChanged.addListener(handler);
  return () => chrome.storage.onChanged.removeListener(handler);
}
