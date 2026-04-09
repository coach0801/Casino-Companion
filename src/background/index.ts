import { Message, Response } from '../lib/messaging';
import {
  addSession,
  getActiveSession,
  getSessions,
  getSettings,
  setActiveSession
} from '../lib/storage';
import { ActiveSession, Session } from '../lib/types';

const uid = (): string =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

async function updateBadge(): Promise<void> {
  const active = await getActiveSession();
  if (active) {
    await chrome.action.setBadgeText({ text: 'LIVE' });
    await chrome.action.setBadgeBackgroundColor({ color: '#16a34a' });
  } else {
    await chrome.action.setBadgeText({ text: '' });
  }
}

async function checkLossLimits(): Promise<void> {
  const settings = await getSettings();
  const sessions = await getSessions();
  const now = Date.now();
  const dayAgo = now - 24 * 3600 * 1000;
  const weekAgo = now - 7 * 24 * 3600 * 1000;

  const dayPL = sessions
    .filter(s => s.endedAt >= dayAgo)
    .reduce((a, s) => a + (s.cashOut - s.buyIn), 0);
  const weekPL = sessions
    .filter(s => s.endedAt >= weekAgo)
    .reduce((a, s) => a + (s.cashOut - s.buyIn), 0);

  const dailyHit = dayPL <= -settings.dailyLossLimit;
  const weeklyHit = weekPL <= -settings.weeklyLossLimit;

  if (dailyHit || weeklyHit) {
    await chrome.action.setBadgeText({ text: '!' });
    await chrome.action.setBadgeBackgroundColor({ color: '#dc2626' });
    console.warn(
      '[Casino Companion] Loss limit reached',
      { dayPL, weekPL, settings }
    );
  }
}

async function handle(msg: Message): Promise<Response> {
  switch (msg.type) {
    case 'GET_ACTIVE': {
      const active = await getActiveSession();
      return { ok: true, data: active };
    }
    case 'START_SESSION': {
      const existing = await getActiveSession();
      if (existing) {
        return { ok: false, error: 'A session is already in progress' };
      }
      const active: ActiveSession = {
        id: uid(),
        startedAt: Date.now(),
        site: msg.payload.site,
        game: msg.payload.game,
        buyIn: msg.payload.buyIn,
        currency: msg.payload.currency
      };
      await setActiveSession(active);
      await updateBadge();
      return { ok: true, data: active };
    }
    case 'END_SESSION': {
      const active = await getActiveSession();
      if (!active) return { ok: false, error: 'No active session' };
      const session: Session = {
        id: active.id,
        site: active.site,
        game: active.game,
        buyIn: active.buyIn,
        cashOut: msg.payload.cashOut,
        currency: active.currency,
        startedAt: active.startedAt,
        endedAt: Date.now()
      };
      await addSession(session);
      await setActiveSession(null);
      await updateBadge();
      await checkLossLimits();
      return { ok: true, data: session };
    }
    case 'CANCEL_SESSION': {
      await setActiveSession(null);
      await updateBadge();
      return { ok: true };
    }
  }
}

chrome.runtime.onMessage.addListener((msg: Message, _sender, sendResponse) => {
  handle(msg)
    .then(sendResponse)
    .catch((e: unknown) =>
      sendResponse({
        ok: false,
        error: e instanceof Error ? e.message : String(e)
      })
    );
  return true;
});

chrome.runtime.onInstalled.addListener(() => {
  void updateBadge();
});

chrome.runtime.onStartup.addListener(() => {
  void updateBadge();
});
