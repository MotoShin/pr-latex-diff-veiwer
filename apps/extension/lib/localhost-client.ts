import type {
  CreateJobRequest,
  CreateJobResponse,
  ErrorCode,
  ErrorResponse,
  HealthResponse,
} from '@pr-latex-diff-viewer/shared';

const defaultServerUrl = 'http://127.0.0.1:43110';

export class LocalhostApiError extends Error {
  readonly code: ErrorCode;
  readonly action: string;

  constructor(code: ErrorCode, message: string, action: string) {
    super(message);
    this.name = 'LocalhostApiError';
    this.code = code;
    this.action = action;
  }
}

export type LocalhostClientOptions = {
  baseUrl?: string;
  fetchFn?: typeof fetch;
};

export function createLocalhostClient(options: LocalhostClientOptions = {}) {
  const baseUrl = options.baseUrl ?? defaultServerUrl;
  const fetchFn = options.fetchFn ?? fetch;

  async function readJson<T>(response: Response): Promise<T> {
    return (await response.json()) as T;
  }

  async function readError(response: Response): Promise<never> {
    let errorResponse: ErrorResponse | null = null;

    try {
      errorResponse = await readJson<ErrorResponse>(response);
    } catch {
      throw new LocalhostApiError(
        'SERVER_UNAVAILABLE',
        `The localhost server returned HTTP ${response.status}.`,
        'Check the localhost server logs and retry the request.',
      );
    }

    throw new LocalhostApiError(
      errorResponse.error.code,
      errorResponse.error.message,
      errorResponse.error.action,
    );
  }

  return {
    async checkHealth(): Promise<HealthResponse> {
      const response = await fetchFn(`${baseUrl}/health`);

      if (!response.ok) {
        return readError(response);
      }

      return readJson<HealthResponse>(response);
    },

    async createJob(request: CreateJobRequest): Promise<CreateJobResponse> {
      const response = await fetchFn(`${baseUrl}/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        return readError(response);
      }

      return readJson<CreateJobResponse>(response);
    },
  };
}
