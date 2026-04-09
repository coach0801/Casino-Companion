import { ActiveSession, Currency } from './types';

export type Message =
  | { type: 'GET_ACTIVE' }
  | {
      type: 'START_SESSION';
      payload: { site: string; game?: string; buyIn: number; currency: Currency };
    }
  | { type: 'END_SESSION'; payload: { cashOut: number } }
  | { type: 'CANCEL_SESSION' };

export type Response<T = unknown> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

export function send<T = unknown>(msg: Message): Promise<Response<T>> {
  return chrome.runtime.sendMessage(msg) as Promise<Response<T>>;
}

export type ActiveResponse = Response<ActiveSession | null>;
