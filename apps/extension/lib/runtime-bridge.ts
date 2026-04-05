import type {
  CreateJobRequest,
  CreateJobResponse,
  ErrorResponse,
  HealthResponse,
} from '@pr-latex-diff-viewer/shared';

import { LocalhostApiError } from './localhost-client';

export type RuntimeBridgeRequest =
  | {
      type: 'localhost.checkHealth';
    }
  | {
      type: 'localhost.createJob';
      payload: CreateJobRequest;
    };

export type RuntimeBridgeResponse =
  | {
      ok: true;
      data: HealthResponse | CreateJobResponse;
    }
  | {
      ok: false;
      error: ErrorResponse['error'];
    };

export function isRuntimeBridgeRequest(message: unknown): message is RuntimeBridgeRequest {
  if (!message || typeof message !== 'object' || !('type' in message)) {
    return false;
  }

  const { type } = message;

  return type === 'localhost.checkHealth' || type === 'localhost.createJob';
}

export function createRuntimeBridge(
  sendMessage: (message: RuntimeBridgeRequest) => Promise<RuntimeBridgeResponse>,
) {
  async function send<T>(message: RuntimeBridgeRequest): Promise<T> {
    const response = await sendMessage(message);

    if (!response.ok) {
      throw new LocalhostApiError(
        response.error.code,
        response.error.message,
        response.error.action,
      );
    }

    return response.data as T;
  }

  return {
    checkHealth(): Promise<HealthResponse> {
      return send<HealthResponse>({
        type: 'localhost.checkHealth',
      });
    },

    createJob(payload: CreateJobRequest): Promise<CreateJobResponse> {
      return send<CreateJobResponse>({
        type: 'localhost.createJob',
        payload,
      });
    },
  };
}
