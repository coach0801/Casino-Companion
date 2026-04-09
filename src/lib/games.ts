export type Volatility = 'Low' | 'Medium' | 'High';

export interface GameInfo {
  name: string;
  provider: string;
  rtp: number;
  volatility: Volatility;
  maxWin: number;
}

export const GAMES: GameInfo[] = [
  { name: 'Sweet Bonanza', provider: 'Pragmatic Play', rtp: 96.51, volatility: 'High', maxWin: 21100 },
  { name: 'Gates of Olympus', provider: 'Pragmatic Play', rtp: 96.50, volatility: 'High', maxWin: 5000 },
  { name: 'Sugar Rush', provider: 'Pragmatic Play', rtp: 96.50, volatility: 'High', maxWin: 5000 },
  { name: 'Book of Dead', provider: "Play'n GO", rtp: 96.21, volatility: 'High', maxWin: 5000 },
  { name: 'Reactoonz', provider: "Play'n GO", rtp: 96.51, volatility: 'High', maxWin: 4570 },
  { name: 'Starburst', provider: 'NetEnt', rtp: 96.09, volatility: 'Low', maxWin: 500 },
  { name: "Gonzo's Quest", provider: 'NetEnt', rtp: 95.97, volatility: 'Medium', maxWin: 2500 },
  { name: 'Money Train 3', provider: 'Relax Gaming', rtp: 96.10, volatility: 'High', maxWin: 100000 },
  { name: 'Wanted Dead or a Wild', provider: 'Hacksaw Gaming', rtp: 96.38, volatility: 'High', maxWin: 12500 },
  { name: 'San Quentin xWays', provider: 'Nolimit City', rtp: 96.03, volatility: 'High', maxWin: 150000 },
  { name: 'Le Bandit', provider: 'Hacksaw Gaming', rtp: 96.27, volatility: 'High', maxWin: 25000 },
  { name: 'Big Bass Bonanza', provider: 'Pragmatic Play', rtp: 96.71, volatility: 'High', maxWin: 2100 }
];
