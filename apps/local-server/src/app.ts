import Fastify, { type FastifyInstance } from 'fastify';
import { z } from 'zod';

import type {
  CreateJobRequest,
  CreateJobResponse,
  ErrorCode,
  ErrorResponse,
  HealthResponse,
  JobStatusResponse,
  MappingResponse,
} from '../../../packages/shared/src/index';

const createJobRequestSchema = z.object({
  provider: z.literal('github'),
  repository: z.object({
    owner: z.string().min(1),
    name: z.string().min(1),
    localPath: z.string().min(1),
  }),
  pullRequest: z.object({
    number: z.number().int().positive(),
    url: z.string().url(),
  }),
  base: z.object({
    ref: z.string().min(1),
    sha: z.string().min(1),
  }),
  head: z.object({
    ref: z.string().min(1),
    sha: z.string().min(1),
  }),
  options: z
    .object({
      forceRegenerate: z.boolean().optional(),
    })
    .optional(),
});

type JobRecord = {
  response: JobStatusResponse;
  mapping: MappingResponse;
};

class InMemoryJobStore {
  readonly #jobs = new Map<string, JobRecord>();

  create(request: CreateJobRequest): CreateJobResponse {
    const jobId = this.#createJobId();
    const cacheKey = this.#createCacheKey(request);

    const response: JobStatusResponse = {
      jobId,
      status: 'queued',
      progress: {
        stage: 'queued',
        message: 'Job accepted and waiting to start.',
      },
      artifacts: {
        pdfReady: false,
        mappingReady: false,
      },
      source: {
        owner: request.repository.owner,
        repo: request.repository.name,
        pullRequestNumber: request.pullRequest.number,
        baseSha: request.base.sha,
        headSha: request.head.sha,
      },
    };

    const mapping: MappingResponse = {
      jobId,
      version: 1,
      strategy: 'diff_hunk_based_best_effort',
      document: {
        pdfPageCount: 0,
      },
      anchors: [],
    };

    this.#jobs.set(jobId, { response, mapping });

    return {
      jobId,
      status: response.status,
      cacheKey,
    };
  }

  get(jobId: string): JobStatusResponse | undefined {
    return this.#jobs.get(jobId)?.response;
  }

  getMapping(jobId: string): MappingResponse | undefined {
    return this.#jobs.get(jobId)?.mapping;
  }

  #createCacheKey(request: CreateJobRequest): string {
    return `${request.repository.owner}/${request.repository.name}#${request.pullRequest.number}:${request.base.sha}:${request.head.sha}`;
  }

  #createJobId(): string {
    return `job_${crypto.randomUUID()}`;
  }
}

const healthResponse: HealthResponse = {
  status: 'ok',
  serverVersion: '0.1.0',
  dependencies: {
    latexdiff: false,
    latexPdfToolchain: false,
  },
};

function buildErrorResponse(code: ErrorCode, message: string, action: string): ErrorResponse {
  return {
    error: {
      code,
      message,
      action,
    },
  };
}

export function createServer(): FastifyInstance {
  const server = Fastify({
    logger: true,
  });
  const jobs = new InMemoryJobStore();

  server.get('/health', async () => {
    return healthResponse;
  });

  server.post('/jobs', async (request, reply) => {
    const parsedRequest = createJobRequestSchema.safeParse(request.body);

    if (!parsedRequest.success) {
      return reply
        .status(400)
        .send(
          buildErrorResponse(
            'UNSUPPORTED_PR_LAYOUT',
            'The job request payload is invalid.',
            'Check the request shape and resend the job creation request.',
          ),
        );
    }

    const response = jobs.create(parsedRequest.data);

    return reply.status(201).send(response);
  });

  server.get('/jobs/:jobId', async (request, reply) => {
    const paramsSchema = z.object({
      jobId: z.string().min(1),
    });
    const parsedParams = paramsSchema.safeParse(request.params);

    if (!parsedParams.success) {
      return reply
        .status(400)
        .send(
          buildErrorResponse(
            'JOB_NOT_FOUND',
            'A valid job id is required.',
            'Provide the job id returned from POST /jobs.',
          ),
        );
    }

    const job = jobs.get(parsedParams.data.jobId);

    if (!job) {
      return reply
        .status(404)
        .send(
          buildErrorResponse(
            'JOB_NOT_FOUND',
            `No job exists for id ${parsedParams.data.jobId}.`,
            'Create a new job with POST /jobs or verify the job id.',
          ),
        );
    }

    return reply.send(job);
  });

  server.get('/jobs/:jobId/pdf', async (request, reply) => {
    const paramsSchema = z.object({
      jobId: z.string().min(1),
    });
    const parsedParams = paramsSchema.safeParse(request.params);

    if (!parsedParams.success) {
      return reply
        .status(400)
        .send(
          buildErrorResponse(
            'JOB_NOT_FOUND',
            'A valid job id is required.',
            'Provide the job id returned from POST /jobs.',
          ),
        );
    }

    const job = jobs.get(parsedParams.data.jobId);

    if (!job) {
      return reply
        .status(404)
        .send(
          buildErrorResponse(
            'JOB_NOT_FOUND',
            `No job exists for id ${parsedParams.data.jobId}.`,
            'Create a new job with POST /jobs or verify the job id.',
          ),
        );
    }

    return reply
      .status(409)
      .send(
        buildErrorResponse(
          'ARTIFACT_NOT_READY',
          `The PDF artifact for job ${parsedParams.data.jobId} is not ready yet.`,
          'Poll GET /jobs/:jobId until pdfReady becomes true before requesting the PDF artifact.',
        ),
      );
  });

  server.get('/jobs/:jobId/mapping', async (request, reply) => {
    const paramsSchema = z.object({
      jobId: z.string().min(1),
    });
    const parsedParams = paramsSchema.safeParse(request.params);

    if (!parsedParams.success) {
      return reply
        .status(400)
        .send(
          buildErrorResponse(
            'JOB_NOT_FOUND',
            'A valid job id is required.',
            'Provide the job id returned from POST /jobs.',
          ),
        );
    }

    const job = jobs.get(parsedParams.data.jobId);

    if (!job) {
      return reply
        .status(404)
        .send(
          buildErrorResponse(
            'JOB_NOT_FOUND',
            `No job exists for id ${parsedParams.data.jobId}.`,
            'Create a new job with POST /jobs or verify the job id.',
          ),
        );
    }

    if (!job.artifacts.mappingReady) {
      return reply
        .status(409)
        .send(
          buildErrorResponse(
            'ARTIFACT_NOT_READY',
            `The mapping artifact for job ${parsedParams.data.jobId} is not ready yet.`,
            'Poll GET /jobs/:jobId until mappingReady becomes true before requesting the mapping artifact.',
          ),
        );
    }

    const mapping = jobs.getMapping(parsedParams.data.jobId);

    if (!mapping) {
      return reply
        .status(404)
        .send(
          buildErrorResponse(
            'JOB_NOT_FOUND',
            `No mapping exists for job ${parsedParams.data.jobId}.`,
            'Create a new job with POST /jobs or verify the job id.',
          ),
        );
    }

    return reply.send(mapping);
  });

  return server;
}
