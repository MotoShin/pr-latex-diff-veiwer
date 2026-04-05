import { browser } from 'wxt/browser';

import { createRuntimeBridge } from './runtime-bridge';

export function createBrowserRuntimeBridge() {
  return createRuntimeBridge(browser.runtime.sendMessage);
}
