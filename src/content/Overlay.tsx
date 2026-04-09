import { useEffect, useState } from 'react';
import { SiteInfo } from '../lib/sites';
import { ActiveSession } from '../lib/types';
import { ActiveResponse, send } from '../lib/messaging';

interface Props {
  site: SiteInfo;
}

function formatDuration(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export function Overlay({ site }: Props) {
  const [active, setActive] = useState<ActiveSession | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  async function refresh(): Promise<void> {
    const r: ActiveResponse = await send({ type: 'GET_ACTIVE' });
    if (r.ok) setActive(r.data ?? null);
  }

  useEffect(() => {
    void refresh();
    const i = window.setInterval(refresh, 5000);
    return () => window.clearInterval(i);
  }, []);

  useEffect(() => {
    if (!active) {
      setElapsed(0);
      return;
    }
    const tick = () => setElapsed(Date.now() - active.startedAt);
    tick();
    const i = window.setInterval(tick, 1000);
    return () => window.clearInterval(i);
  }, [active]);

  async function start(): Promise<void> {
    const buyInStr = window.prompt(`Buy-in amount for ${site.name}?`, '50');
    if (buyInStr === null) return;
    const buyIn = parseFloat(buyInStr);
    if (!isFinite(buyIn) || buyIn < 0) return;
    await send({
      type: 'START_SESSION',
      payload: { site: site.name, buyIn, currency: 'USD' }
    });
    await refresh();
  }

  async function end(): Promise<void> {
    const cashStr = window.prompt('Cash-out amount?', '0');
    if (cashStr === null) return;
    const cashOut = parseFloat(cashStr);
    if (!isFinite(cashOut) || cashOut < 0) return;
    await send({ type: 'END_SESSION', payload: { cashOut } });
    await refresh();
  }

  if (collapsed) {
    return (
      <button className="cc-pill" onClick={() => setCollapsed(false)}>
        CC {active ? '●' : '○'}
      </button>
    );
  }

  return (
    <div className="cc-card">
      <div className="cc-header">
        <span className="cc-title">Casino Companion</span>
        <button className="cc-x" onClick={() => setCollapsed(true)} title="Collapse">
          —
        </button>
      </div>
      <div className="cc-site">{site.name}</div>
      {active ? (
        <>
          <div className="cc-row">
            <span>Buy-in</span>
            <strong>
              {active.buyIn.toFixed(2)} {active.currency}
            </strong>
          </div>
          <div className="cc-row">
            <span>Elapsed</span>
            <strong>{formatDuration(elapsed)}</strong>
          </div>
          <button className="cc-btn cc-btn-end" onClick={end}>
            End session
          </button>
        </>
      ) : (
        <button className="cc-btn" onClick={start}>
          Start session
        </button>
      )}
    </div>
  );
}
