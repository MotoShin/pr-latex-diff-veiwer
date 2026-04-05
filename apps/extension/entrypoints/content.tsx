import React from 'react';
import { createRoot } from 'react-dom/client';
import { defineContentScript } from 'wxt/sandbox';

import { LocalhostPanel } from '../components/localhost-panel';
import { parseGitHubPullRequestContext } from '../lib/github-pr-context';
import './content.css';

export default defineContentScript({
  matches: ['https://github.com/*/*/pull/*'],
  main() {
    const pullRequest = parseGitHubPullRequestContext(new URL(window.location.href));

    if (!pullRequest) {
      return;
    }

    const existingRoot = document.getElementById('pr-latex-diff-viewer-root');

    if (existingRoot) {
      return;
    }

    const rootElement = document.createElement('div');

    rootElement.id = 'pr-latex-diff-viewer-root';
    document.body.append(rootElement);

    createRoot(rootElement).render(
      <React.StrictMode>
        <LocalhostPanel pullRequest={pullRequest} />
      </React.StrictMode>,
    );
  },
});
