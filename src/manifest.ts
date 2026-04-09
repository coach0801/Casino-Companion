import { defineManifest } from '@crxjs/vite-plugin';
import pkg from '../package.json';
import { KNOWN_SITES } from './lib/sites';

const matches = KNOWN_SITES.flatMap(s => [
  `https://${s.domain}/*`,
  `https://*.${s.domain}/*`
]);

export default defineManifest({
  manifest_version: 3,
  name: 'Casino Companion',
  version: pkg.version,
  description: pkg.description,
  action: {
    default_popup: 'src/popup/index.html',
    default_title: 'Casino Companion'
  },
  options_page: 'src/options/index.html',
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module'
  },
  content_scripts: [
    {
      matches,
      js: ['src/content/index.tsx'],
      run_at: 'document_idle'
    }
  ],
  permissions: ['storage']
});
