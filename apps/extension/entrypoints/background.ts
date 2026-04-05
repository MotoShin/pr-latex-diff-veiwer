import { browser } from 'wxt/browser';
import { defineBackground } from 'wxt/sandbox';

import { handleRuntimeBridgeMessage } from '../lib/background-bridge';
import { createLocalhostClient } from '../lib/localhost-client';
import { isRuntimeBridgeRequest } from '../lib/runtime-bridge';

export default defineBackground(() => {
  console.log('PR LaTeX Diff Viewer background loaded.');

  browser.runtime.onMessage.addListener((message: unknown) => {
    if (!isRuntimeBridgeRequest(message)) {
      return undefined;
    }

    return handleRuntimeBridgeMessage(createLocalhostClient(), message);
  });
});
