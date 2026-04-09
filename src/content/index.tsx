import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Overlay } from './Overlay';
import { detectSite } from '../lib/sites';
import { getSettings } from '../lib/storage';
import overlayCss from './content.css?inline';

async function init(): Promise<void> {
  const site = detectSite(location.hostname);
  if (!site) return;

  const settings = await getSettings();
  if (!settings.showOverlay) return;

  if (document.getElementById('cc-overlay-host')) return;

  const host = document.createElement('div');
  host.id = 'cc-overlay-host';
  host.style.all = 'initial';
  document.documentElement.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = overlayCss;
  shadow.appendChild(style);

  const mount = document.createElement('div');
  shadow.appendChild(mount);

  createRoot(mount).render(
    <StrictMode>
      <Overlay site={site} />
    </StrictMode>
  );
}

void init();
