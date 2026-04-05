export type HealthResponse = {
  status: 'ok' | 'degraded';
  serverVersion: string;
  dependencies: {
    latexdiff: boolean;
    latexPdfToolchain: boolean;
  };
};
