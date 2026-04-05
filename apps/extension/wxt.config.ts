import { defineConfig } from 'wxt';
import react from '@wxt-dev/module-react';

export default defineConfig({
  modules: [react()],
  srcDir: '.',
  manifest: {
    name: 'PR LaTeX Diff Viewer',
    description: 'Review GitHub PR diffs beside a latexdiff PDF.',
    permissions: ['storage'],
    host_permissions: ['https://github.com/*'],
  },
});
