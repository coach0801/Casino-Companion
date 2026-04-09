export interface SiteInfo {
  domain: string;
  name: string;
}

export const KNOWN_SITES: SiteInfo[] = [
  { domain: 'stake.com', name: 'Stake' },
  { domain: 'bitstarz.com', name: 'BitStarz' },
  { domain: 'roobet.com', name: 'Roobet' },
  { domain: 'bcgame.io', name: 'BC.Game' },
  { domain: 'bitcasino.io', name: 'Bitcasino' },
  { domain: 'cloudbet.com', name: 'Cloudbet' },
  { domain: 'duelbits.com', name: 'Duelbits' },
  { domain: 'rollbit.com', name: 'Rollbit' }
];

export function detectSite(host: string): SiteInfo | null {
  const h = host.toLowerCase().replace(/^www\./, '');
  return KNOWN_SITES.find(s => h === s.domain || h.endsWith('.' + s.domain)) ?? null;
}
