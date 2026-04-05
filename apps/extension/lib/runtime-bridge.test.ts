import { describe, expect, it, vi } from 'vitest';

import { LocalhostApiError } from './localhost-client';
import { createRuntimeBridge } from './runtime-bridge';

describe('createRuntimeBridge', () => {
  it('sends runtime messages for health checks', async () => {
    const sendMessage = vi.fn().mockResolvedValue({
      ok: true,
      data: {
        status: 'ok',
        serverVersion: '0.1.0',
        dependencies: {
          latexdiff: false,
          latexPdfToolchain: false,
        },
      },
    });

    const bridge = createRuntimeBridge(sendMessage);

    await expect(bridge.checkHealth()).resolves.toEqual({
      status: 'ok',
      serverVersion: '0.1.0',
      dependencies: {
        latexdiff: false,
        latexPdfToolchain: false,
      },
    });
    expect(sendMessage).toHaveBeenCalledWith({
      type: 'localhost.checkHealth',
    });
  });

  it('sends runtime messages for job creation', async () => {
    const sendMessage = vi.fn().mockResolvedValue({
      ok: true,
      data: {
        jobId: 'job_123',
        status: 'queued',
        cacheKey: 'example-org/paper-repo#123:abc:def',
      },
    });

    const bridge = createRuntimeBridge(sendMessage);

    await expect(
      bridge.createJob({
        provider: 'github',
        repository: {
          owner: 'example-org',
          name: 'paper-repo',
          localPath: '/Users/example/src/paper-repo',
        },
        pullRequest: {
          number: 123,
          url: 'https://github.com/example-org/paper-repo/pull/123',
        },
        base: {
          ref: 'main',
          sha: 'abc',
        },
        head: {
          ref: 'feature',
          sha: 'def',
        },
      }),
    ).resolves.toEqual({
      jobId: 'job_123',
      status: 'queued',
      cacheKey: 'example-org/paper-repo#123:abc:def',
    });
  });

  it('throws localhost API errors from failed runtime responses', async () => {
    const sendMessage = vi.fn().mockResolvedValue({
      ok: false,
      error: {
        code: 'SERVER_UNAVAILABLE',
        message: 'The localhost server is unavailable.',
        action: 'Start the localhost server and retry.',
      },
    });

    const bridge = createRuntimeBridge(sendMessage);

    await expect(bridge.checkHealth()).rejects.toBeInstanceOf(LocalhostApiError);
    await expect(bridge.checkHealth()).rejects.toMatchObject({
      code: 'SERVER_UNAVAILABLE',
      message: 'The localhost server is unavailable.',
      action: 'Start the localhost server and retry.',
    });
  });
});
