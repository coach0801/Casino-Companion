import { useEffect, useMemo, useState } from 'react';
import { BankrollChart } from '../components/BankrollChart';
import { GAMES } from '../lib/games';
import { send } from '../lib/messaging';
import {
  deleteSession,
  getActiveSession,
  getSessions,
  getSettings,
  onChanged
} from '../lib/storage';
import { ActiveSession, Session, Settings } from '../lib/types';

type Tab = 'dashboard' | 'sessions' | 'games';

export function Popup() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [active, setActive] = useState<ActiveSession | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);

  async function load(): Promise<void> {
    const [s, a, st] = await Promise.all([
      getSessions(),
      getActiveSession(),
      getSettings()
    ]);
    setSessions(s);
    setActive(a);
    setSettings(st);
  }

  useEffect(() => {
    void load();
    return onChanged(() => {
      void load();
    });
  }, []);

  if (!settings) return <div className="loading">Loading…</div>;

  return (
    <div className="popup">
      <header className="topbar">
        <div className="brand">
          <span className="dot" />
          Casino Companion
        </div>
        <button
          className="icon-btn"
          onClick={() => chrome.runtime.openOptionsPage()}
          title="Settings"
        >
          ⚙
        </button>
      </header>

      {active && <ActiveBanner active={active} />}

      <nav className="tabs">
        <button
          className={tab === 'dashboard' ? 'active' : ''}
          onClick={() => setTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={tab === 'sessions' ? 'active' : ''}
          onClick={() => setTab('sessions')}
        >
          Sessions
        </button>
        <button
          className={tab === 'games' ? 'active' : ''}
          onClick={() => setTab('games')}
        >
          Games
        </button>
      </nav>

      <div className="content">
        {tab === 'dashboard' && (
          <Dashboard sessions={sessions} settings={settings} />
        )}
        {tab === 'sessions' && (
          <SessionList
            sessions={sessions}
            onDelete={async id => {
              await deleteSession(id);
            }}
          />
        )}
        {tab === 'games' && <GameList />}
      </div>

      <footer className="footer">
        Local-only · v{chrome.runtime.getManifest().version}
      </footer>
    </div>
  );
}

function ActiveBanner({ active }: { active: ActiveSession }) {
  async function end(): Promise<void> {
    const v = window.prompt('Cash-out amount?', '0');
    if (v === null) return;
    const n = parseFloat(v);
    if (!isFinite(n) || n < 0) return;
    await send({ type: 'END_SESSION', payload: { cashOut: n } });
  }
  async function cancel(): Promise<void> {
    if (!window.confirm('Cancel without recording this session?')) return;
    await send({ type: 'CANCEL_SESSION' });
  }
  return (
    <div className="active-banner">
      <div>
        <div className="label">Active session</div>
        <div className="value">
          {active.site} · {active.buyIn.toFixed(2)} {active.currency}
        </div>
      </div>
      <div className="banner-actions">
        <button className="ghost" onClick={cancel}>
          Cancel
        </button>
        <button onClick={end}>End</button>
      </div>
    </div>
  );
}

function Dashboard({
  sessions,
  settings
}: {
  sessions: Session[];
  settings: Settings;
}) {
  const stats = useMemo(() => {
    const total = sessions.reduce((a, s) => a + (s.cashOut - s.buyIn), 0);
    const wins = sessions.filter(s => s.cashOut > s.buyIn).length;
    const winRate = sessions.length ? (wins / sessions.length) * 100 : 0;
    const dayAgo = Date.now() - 24 * 3600 * 1000;
    const today = sessions
      .filter(s => s.endedAt >= dayAgo)
      .reduce((a, s) => a + (s.cashOut - s.buyIn), 0);
    return { total, winRate, today, count: sessions.length };
  }, [sessions]);

  const fmt = (n: number): string => {
    const sign = n >= 0 ? '+' : '';
    return `${sign}${n.toFixed(2)} ${settings.currency}`;
  };

  return (
    <div className="dashboard">
      <div className="stat-grid">
        <Stat
          label="Net P/L"
          value={fmt(stats.total)}
          tone={stats.total >= 0 ? 'pos' : 'neg'}
        />
        <Stat
          label="Today"
          value={fmt(stats.today)}
          tone={stats.today >= 0 ? 'pos' : 'neg'}
        />
        <Stat label="Win rate" value={`${stats.winRate.toFixed(0)}%`} />
        <Stat label="Sessions" value={String(stats.count)} />
      </div>
      <div className="chart-wrap">
        <BankrollChart sessions={sessions} />
      </div>
      {stats.today <= -settings.dailyLossLimit && settings.dailyLossLimit > 0 && (
        <div className="warning">
          ⚠ Daily loss limit ({settings.dailyLossLimit} {settings.currency})
          reached. Consider taking a break.
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  tone
}: {
  label: string;
  value: string;
  tone?: 'pos' | 'neg';
}) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className={`stat-value ${tone ?? ''}`}>{value}</div>
    </div>
  );
}

function SessionList({
  sessions,
  onDelete
}: {
  sessions: Session[];
  onDelete: (id: string) => void;
}) {
  if (!sessions.length) {
    return <div className="empty">No sessions logged yet.</div>;
  }
  const sorted = [...sessions].sort((a, b) => b.endedAt - a.endedAt);
  return (
    <ul className="session-list">
      {sorted.map(s => {
        const pl = s.cashOut - s.buyIn;
        return (
          <li key={s.id}>
            <div className="session-main">
              <div className="session-site">
                {s.site}
                {s.game ? ` · ${s.game}` : ''}
              </div>
              <div className="session-meta">
                {new Date(s.endedAt).toLocaleString()}
              </div>
            </div>
            <div className={`session-pl ${pl >= 0 ? 'pos' : 'neg'}`}>
              {pl >= 0 ? '+' : ''}
              {pl.toFixed(2)} {s.currency}
            </div>
            <button
              className="del"
              onClick={() => onDelete(s.id)}
              title="Delete"
            >
              ×
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function GameList() {
  const [q, setQ] = useState('');
  const filtered = GAMES.filter(
    g =>
      g.name.toLowerCase().includes(q.toLowerCase()) ||
      g.provider.toLowerCase().includes(q.toLowerCase())
  );
  return (
    <div className="game-list">
      <input
        className="search"
        placeholder="Search games or providers…"
        value={q}
        onChange={e => setQ(e.target.value)}
      />
      {filtered.length === 0 ? (
        <div className="empty">No matches.</div>
      ) : (
        <ul>
          {filtered.map(g => (
            <li key={g.name}>
              <div>
                <div className="game-name">{g.name}</div>
                <div className="game-provider">{g.provider}</div>
              </div>
              <div className="game-stats">
                <span className="rtp">{g.rtp.toFixed(2)}% RTP</span>
                <span className={`vol vol-${g.volatility.toLowerCase()}`}>
                  {g.volatility}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
