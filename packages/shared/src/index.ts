export type HealthResponse = {
  status: 'ok' | 'degraded';
  serverVersion: string;
  dependencies: {
    latexdiff: boolean;
    latexPdfToolchain: boolean;
  };
};

export type ErrorCode =
  | 'ARTIFACT_NOT_READY'
  | 'BASE_HEAD_RESOLUTION_FAILED'
  | 'JOB_NOT_FOUND'
  | 'LATEXDIFF_NOT_FOUND'
  | 'LOCAL_REPOSITORY_NOT_FOUND'
  | 'MAPPING_GENERATION_FAILED'
  | 'PDF_BUILD_FAILED'
  | 'SERVER_UNAVAILABLE'
  | 'UNSUPPORTED_PR_LAYOUT';

export type ErrorResponse = {
  error: {
    code: ErrorCode;
    message: string;
    action: string;
  };
};

export type JobStatus = 'queued' | 'running' | 'succeeded' | 'failed';

export type JobStage =
  | 'queued'
  | 'resolving_revisions'
  | 'preparing_repository'
  | 'running_latexdiff'
  | 'building_pdf'
  | 'generating_mapping'
  | 'completed';

export type CreateJobRequest = {
  provider: 'github';
  repository: {
    owner: string;
    name: string;
    localPath: string;
  };
  pullRequest: {
    number: number;
    url: string;
  };
  base: {
    ref: string;
    sha: string;
  };
  head: {
    ref: string;
    sha: string;
  };
  options?:
    | {
        forceRegenerate?: boolean | undefined;
      }
    | undefined;
};

export type CreateJobResponse = {
  jobId: string;
  status: JobStatus;
  cacheKey: string;
};

export type JobStatusResponse = {
  jobId: string;
  status: JobStatus;
  progress: {
    stage: JobStage;
    message: string;
  };
  artifacts: {
    pdfReady: boolean;
    mappingReady: boolean;
  };
  source: {
    owner: string;
    repo: string;
    pullRequestNumber: number;
    baseSha: string;
    headSha: string;
  };
  error?: ErrorResponse['error'];
};

export type MappingTarget = {
  filePath: string;
  startLine: number;
  endLine: number;
  lineSide: 'new';
  ordinalHint?: number | undefined;
  approximate: boolean;
  reason?: string | undefined;
};

export type MappingRegion = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type MappingAnchor = {
  anchorId: string;
  page: number;
  region: MappingRegion;
  target: MappingTarget;
};

export type MappingResponse = {
  jobId: string;
  version: number;
  strategy: 'diff_hunk_based_best_effort';
  document: {
    pdfPageCount: number;
  };
  anchors: Array<MappingAnchor>;
};
