import type {
  CreateJobRequest,
  CreateJobResponse,
  HealthResponse,
} from '@pr-latex-diff-viewer/shared';

import type { LocalhostApiError } from './localhost-client';
import type { RuntimeBridgeRequest, RuntimeBridgeResponse } from './runtime-bridge';

export type LocalhostBackgroundClient = {
  checkHealth(): Promise<HealthResponse>;
  createJob(request: CreateJobRequest): Promise<CreateJobResponse>;
};

function isLocalhostApiError(error: unknown): error is LocalhostApiError {
  return (
    error instanceof Error &&
    error.name === 'LocalhostApiError' &&
    'code' in error &&
    'action' in error
  );
}

export async function handleRuntimeBridgeMessage(
  client: LocalhostBackgroundClient,
  message: RuntimeBridgeRequest,
): Promise<RuntimeBridgeResponse> {
  try {
    switch (message.type) {
      case 'localhost.checkHealth': {
        const health = await client.checkHealth();

        return {
          ok: true,
          data: health,
        };
      }

      case 'localhost.createJob': {
        const job = await client.createJob(message.payload);

        return {
          ok: true,
          data: job,
        };
      }
    }
  } catch (error: unknown) {
    if (isLocalhostApiError(error)) {
      return {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
          action: error.action,
        },
      };
    }

    return {
      ok: false,
      error: {
        code: 'SERVER_UNAVAILABLE',
        message: 'The background worker failed to reach the localhost server.',
        action: 'Check the localhost server logs and retry the request.',
      },
    };
  }
}
