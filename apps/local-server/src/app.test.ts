import { describe, expect, it } from 'vitest';

import { createServer } from './app';

describe('localhost server', () => {
  it('returns health information', async () => {
    const server = createServer();

    const response = await server.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: 'ok',
      serverVersion: '0.1.0',
      dependencies: {
        latexdiff: false,
        latexPdfToolchain: false,
      },
    });

    await server.close();
  });

  it('creates and fetches a job', async () => {
    const server = createServer();

    const createResponse = await server.inject({
      method: 'POST',
      url: '/jobs',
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
          sha: 'abc123',
        },
        head: {
          ref: 'feature/intro-fix',
          sha: 'def456',
        },
        options: {
          forceRegenerate: false,
        },
      },
    });

    expect(createResponse.statusCode).toBe(201);

    const createdJob = createResponse.json();

    expect(createdJob).toMatchObject({
      status: 'queued',
      cacheKey: 'example-org/paper-repo#123:abc123:def456',
    });
    expect(createdJob.jobId).toMatch(/^job_/);

    const getResponse = await server.inject({
      method: 'GET',
      url: `/jobs/${createdJob.jobId}`,
    });

    expect(getResponse.statusCode).toBe(200);
    expect(getResponse.json()).toEqual({
      jobId: createdJob.jobId,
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
        owner: 'example-org',
        repo: 'paper-repo',
        pullRequestNumber: 123,
        baseSha: 'abc123',
        headSha: 'def456',
      },
    });

    await server.close();
  });

  it('returns a structured error when the job id is unknown', async () => {
    const server = createServer();

    const response = await server.inject({
      method: 'GET',
      url: '/jobs/job_missing',
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'No job exists for id job_missing.',
        action: 'Create a new job with POST /jobs or verify the job id.',
      },
    });

    await server.close();
  });

  it('returns ARTIFACT_NOT_READY for a PDF artifact before generation completes', async () => {
    const server = createServer();

    const createResponse = await server.inject({
      method: 'POST',
      url: '/jobs',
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
          sha: 'abc123',
        },
        head: {
          ref: 'feature/intro-fix',
          sha: 'def456',
        },
      },
    });

    const createdJob = createResponse.json();
    const response = await server.inject({
      method: 'GET',
      url: `/jobs/${createdJob.jobId}/pdf`,
    });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({
      error: {
        code: 'ARTIFACT_NOT_READY',
        message: `The PDF artifact for job ${createdJob.jobId} is not ready yet.`,
        action:
          'Poll GET /jobs/:jobId until pdfReady becomes true before requesting the PDF artifact.',
      },
    });

    await server.close();
  });

  it('returns ARTIFACT_NOT_READY for a mapping artifact before generation completes', async () => {
    const server = createServer();

    const createResponse = await server.inject({
      method: 'POST',
      url: '/jobs',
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
          sha: 'abc123',
        },
        head: {
          ref: 'feature/intro-fix',
          sha: 'def456',
        },
      },
    });

    const createdJob = createResponse.json();
    const response = await server.inject({
      method: 'GET',
      url: `/jobs/${createdJob.jobId}/mapping`,
    });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({
      error: {
        code: 'ARTIFACT_NOT_READY',
        message: `The mapping artifact for job ${createdJob.jobId} is not ready yet.`,
        action:
          'Poll GET /jobs/:jobId until mappingReady becomes true before requesting the mapping artifact.',
      },
    });

    await server.close();
  });
});
