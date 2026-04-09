import { useEffect, useState } from 'react';
import { KNOWN_SITES } from '../lib/sites';
import {
  getSessions,
  getSettings,
  saveSettings
} from '../lib/storage';
import { Currency, DEFAULT_SETTINGS, Settings } from '../lib/types';

export function Options() {
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    void getSettings().then(setS);
    void getSessions().then(arr => setSessionCount(arr.length));
  }, []);

  async function save(): Promise<void> {
    await saveSettings(s);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  }

  function update<K extends keyof Settings>(k: K, v: Settings[K]): void {
    setS(prev => ({ ...prev, [k]: v }));
  }

  async function exportData(): Promise<void> {
    const sessions = await getSessions();
    const blob = new Blob([JSON.stringify(sessions, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `casino-companion-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function clearAll(): Promise<void> {
    if (
      !window.confirm(
        'Delete all sessions and reset settings? This cannot be undone.'
      )
    )
      return;
    await chrome.storage.local.clear();
    setS(DEFAULT_SETTINGS);
    setSessionCount(0);
  }

  return (
    <div className="opt-page">
      <header className="opt-header">
        <h1>
          <span className="brand-dot" />
          Casino Companion
        </h1>
        <p className="subtitle">Settings &amp; data</p>
      </header>

      <section>
        <h2>Preferences</h2>
        <label>
          <span>Default currency</span>
          <select
            value={s.currency}
            onChange={e => update('currency', e.target.value as Currency)}
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="BTC">BTC</option>
          </select>
        </label>
        <label>
          <span>Theme</span>
          <select
            value={s.theme}
            onChange={e =>
              update('theme', e.target.value as 'light' | 'dark')
            }
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={s.showOverlay}
            onChange={e => update('showOverlay', e.target.checked)}
          />
          <span>Show floating overlay on supported casino sites</span>
        </label>
      </section>

      <section>
        <h2>Responsible play</h2>
        <p className="hint">
          Set loss limits to receive a warning when you cross them. Limits are
          stored locally and are intended as a personal nudge — they do not
          replace operator-level self-exclusion tools.
        </p>
        <label>
          <span>Daily loss limit ({s.currency})</span>
          <input
            type="number"
            min={0}
            value={s.dailyLossLimit}
            onChange={e =>
              update('dailyLossLimit', Number(e.target.value) || 0)
            }
          />
        </label>
        <label>
          <span>Weekly loss limit ({s.currency})</span>
          <input
            type="number"
            min={0}
            value={s.weeklyLossLimit}
            onChange={e =>
              update('weeklyLossLimit', Number(e.target.value) || 0)
            }
          />
        </label>
      </section>

      <section>
        <h2>Supported sites</h2>
        <p className="hint">
          The overlay automatically appears on these domains. The extension
          requests no host-permissions beyond this list.
        </p>
        <ul className="sites">
          {KNOWN_SITES.map(site => (
            <li key={site.domain}>
              <strong>{site.name}</strong>
              <span>{site.domain}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Data</h2>
        <p className="hint">
          {sessionCount} session{sessionCount === 1 ? '' : 's'} stored locally.
          Nothing is sent to any server.
        </p>
        <div className="row">
          <button onClick={exportData}>Export JSON</button>
          <button className="danger" onClick={clearAll}>
            Clear all data
          </button>
        </div>
      </section>

      <div className="actions">
        <button className="primary" onClick={save}>
          Save settings
        </button>
        {saved && <span className="saved">Saved ✓</span>}
      </div>
    </div>
  );
}
