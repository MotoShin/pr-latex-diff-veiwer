import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  srcDir: '.',
  manifest: {
    name: 'PR LaTeX Diff Viewer',
    description: 'Review GitHub PR diffs beside a latexdiff PDF.',
    permissions: ['storage'],
    host_permissions: ['https://github.com/*'],
  },
});
