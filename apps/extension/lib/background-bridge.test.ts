import { describe, expect, it, vi } from 'vitest';

import { handleRuntimeBridgeMessage } from './background-bridge';
import { LocalhostApiError } from './localhost-client';

describe('handleRuntimeBridgeMessage', () => {
  it('returns health responses from the localhost client', async () => {
    const client = {
      checkHealth: vi.fn().mockResolvedValue({
        status: 'ok',
        serverVersion: '0.1.0',
        dependencies: {
          latexdiff: false,
          latexPdfToolchain: false,
        },
      }),
      createJob: vi.fn(),
    };

    await expect(
      handleRuntimeBridgeMessage(client, {
        type: 'localhost.checkHealth',
      }),
    ).resolves.toEqual({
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
  });

  it('returns job creation responses from the localhost client', async () => {
    const client = {
      checkHealth: vi.fn(),
      createJob: vi.fn().mockResolvedValue({
        jobId: 'job_123',
        status: 'queued',
        cacheKey: 'example-org/paper-repo#123:abc:def',
      }),
    };

    await expect(
      handleRuntimeBridgeMessage(client, {
        type: 'localhost.createJob',
        payload: {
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
        },
      }),
    ).resolves.toEqual({
      ok: true,
      data: {
        jobId: 'job_123',
        status: 'queued',
        cacheKey: 'example-org/paper-repo#123:abc:def',
      },
    });
  });

  it('converts localhost API errors into structured runtime errors', async () => {
    const client = {
      checkHealth: vi
        .fn()
        .mockRejectedValue(
          new LocalhostApiError(
            'LOCAL_REPOSITORY_NOT_FOUND',
            'The selected repository path does not exist.',
            'Choose a different local repository path and retry.',
          ),
        ),
      createJob: vi.fn(),
    };

    await expect(
      handleRuntimeBridgeMessage(client, {
        type: 'localhost.checkHealth',
      }),
    ).resolves.toEqual({
      ok: false,
      error: {
        code: 'LOCAL_REPOSITORY_NOT_FOUND',
        message: 'The selected repository path does not exist.',
        action: 'Choose a different local repository path and retry.',
      },
    });
  });
});
