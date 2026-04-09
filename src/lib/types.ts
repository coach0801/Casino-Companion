export type Currency = 'USD' | 'EUR' | 'GBP' | 'BTC';

export interface Session {
  id: string;
  site: string;
  game?: string;
  buyIn: number;
  cashOut: number;
  currency: Currency;
  startedAt: number;
  endedAt: number;
  notes?: string;
}

export interface ActiveSession {
  id: string;
  site: string;
  game?: string;
  buyIn: number;
  currency: Currency;
  startedAt: number;
}

export interface Settings {
  currency: Currency;
  dailyLossLimit: number;
  weeklyLossLimit: number;
  showOverlay: boolean;
  theme: 'light' | 'dark';
}

export const DEFAULT_SETTINGS: Settings = {
  currency: 'USD',
  dailyLossLimit: 200,
  weeklyLossLimit: 1000,
  showOverlay: true,
  theme: 'dark'
};
