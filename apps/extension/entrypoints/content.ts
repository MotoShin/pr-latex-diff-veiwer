import { defineContentScript } from 'wxt/sandbox';

export default defineContentScript({
  matches: ['https://github.com/*/*/pull/*'],
  main() {
    console.log('PR LaTeX Diff Viewer content script loaded.');
  },
});
