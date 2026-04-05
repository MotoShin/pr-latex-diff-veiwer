import type {
  CreateJobRequest,
  CreateJobResponse,
  HealthResponse,
} from '@pr-latex-diff-viewer/shared';
import { type CSSProperties, useMemo, useState } from 'react';

import { createBrowserRuntimeBridge } from '../lib/browser-runtime-bridge';
import type { GitHubPullRequestContext } from '../lib/github-pr-context';
import { LocalhostApiError } from '../lib/localhost-client';

type LocalhostPanelProps = {
  pullRequest: GitHubPullRequestContext;
};

export function LocalhostPanel({ pullRequest }: LocalhostPanelProps) {
  const bridge = useMemo(() => createBrowserRuntimeBridge(), []);
  const [localPath, setLocalPath] = useState('');
  const [baseRef, setBaseRef] = useState('main');
  const [baseSha, setBaseSha] = useState('unknown-base');
  const [headRef, setHeadRef] = useState('pull-request-head');
  const [headSha, setHeadSha] = useState('unknown-head');
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [job, setJob] = useState<CreateJobResponse | null>(null);
  const [statusMessage, setStatusMessage] = useState('Ready to connect to localhost server.');
  const [isCheckingHealth, setIsCheckingHealth] = useState(false);
  const [isCreatingJob, setIsCreatingJob] = useState(false);

  async function handleCheckHealth() {
    setIsCheckingHealth(true);
    setStatusMessage('Checking localhost server health...');

    try {
      const nextHealth = await bridge.checkHealth();

      setHealth(nextHealth);
      setStatusMessage('Localhost server is reachable.');
    } catch (error: unknown) {
      if (error instanceof LocalhostApiError) {
        setStatusMessage(`${error.message} ${error.action}`);
      } else {
        setStatusMessage('Failed to reach the localhost server.');
      }
    } finally {
      setIsCheckingHealth(false);
    }
  }

  async function handleCreateJob() {
    if (!localPath.trim()) {
      setStatusMessage('Provide a local repository path before creating a job.');
      return;
    }

    setIsCreatingJob(true);
    setStatusMessage('Creating localhost job...');

    const request: CreateJobRequest = {
      provider: 'github',
      repository: {
        owner: pullRequest.owner,
        name: pullRequest.repo,
        localPath,
      },
      pullRequest: {
        number: pullRequest.pullRequestNumber,
        url: pullRequest.pullRequestUrl,
      },
      base: {
        ref: baseRef,
        sha: baseSha,
      },
      head: {
        ref: headRef,
        sha: headSha,
      },
      options: {
        forceRegenerate: false,
      },
    };

    try {
      const createdJob = await bridge.createJob(request);

      setJob(createdJob);
      setStatusMessage(`Created job ${createdJob.jobId}.`);
    } catch (error: unknown) {
      if (error instanceof LocalhostApiError) {
        setStatusMessage(`${error.message} ${error.action}`);
      } else {
        setStatusMessage('Failed to create a localhost job.');
      }
    } finally {
      setIsCreatingJob(false);
    }
  }

  return (
    <aside style={panelStyle}>
      <div style={eyebrowStyle}>PR LaTeX Diff Viewer</div>
      <h1 style={titleStyle}>Localhost bridge</h1>
      <p style={copyStyle}>
        Connect this PR page to the local companion server, then create a placeholder job.
      </p>

      <div style={metaGridStyle}>
        <MetaRow label="Repository" value={`${pullRequest.owner}/${pullRequest.repo}`} />
        <MetaRow label="PR" value={`#${pullRequest.pullRequestNumber}`} />
      </div>

      <label style={labelStyle}>
        Local repository path
        <input
          style={inputStyle}
          value={localPath}
          onChange={(event) => setLocalPath(event.target.value)}
          placeholder="/Users/you/src/paper-repo"
        />
      </label>

      <div style={fieldGridStyle}>
        <label style={labelStyle}>
          Base ref
          <input
            style={inputStyle}
            value={baseRef}
            onChange={(event) => setBaseRef(event.target.value)}
          />
        </label>
        <label style={labelStyle}>
          Base sha
          <input
            style={inputStyle}
            value={baseSha}
            onChange={(event) => setBaseSha(event.target.value)}
          />
        </label>
        <label style={labelStyle}>
          Head ref
          <input
            style={inputStyle}
            value={headRef}
            onChange={(event) => setHeadRef(event.target.value)}
          />
        </label>
        <label style={labelStyle}>
          Head sha
          <input
            style={inputStyle}
            value={headSha}
            onChange={(event) => setHeadSha(event.target.value)}
          />
        </label>
      </div>

      <div style={buttonRowStyle}>
        <button
          type="button"
          style={secondaryButtonStyle}
          onClick={() => void handleCheckHealth()}
          disabled={isCheckingHealth}
        >
          {isCheckingHealth ? 'Checking...' : 'Check localhost'}
        </button>
        <button
          type="button"
          style={primaryButtonStyle}
          onClick={() => void handleCreateJob()}
          disabled={isCreatingJob}
        >
          {isCreatingJob ? 'Creating...' : 'Create job'}
        </button>
      </div>

      <div style={statusCardStyle}>
        <div style={statusLabelStyle}>Status</div>
        <div style={statusMessageStyle}>{statusMessage}</div>
      </div>

      {health ? (
        <div style={artifactCardStyle}>
          <div style={statusLabelStyle}>Health</div>
          <div style={artifactTextStyle}>Server {health.serverVersion}</div>
          <div style={artifactTextStyle}>latexdiff: {String(health.dependencies.latexdiff)}</div>
          <div style={artifactTextStyle}>
            LaTeX toolchain: {String(health.dependencies.latexPdfToolchain)}
          </div>
        </div>
      ) : null}

      {job ? (
        <div style={artifactCardStyle}>
          <div style={statusLabelStyle}>Created job</div>
          <div style={artifactTextStyle}>jobId: {job.jobId}</div>
          <div style={artifactTextStyle}>status: {job.status}</div>
          <div style={artifactTextStyle}>cache: {job.cacheKey}</div>
        </div>
      ) : null}
    </aside>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={metaRowStyle}>
      <span style={metaLabelStyle}>{label}</span>
      <span style={metaValueStyle}>{value}</span>
    </div>
  );
}

const panelStyle: CSSProperties = {
  position: 'fixed',
  top: '88px',
  right: '20px',
  zIndex: 2147483647,
  width: '360px',
  maxHeight: 'calc(100vh - 108px)',
  overflowY: 'auto',
  padding: '18px',
  borderRadius: '18px',
  border: '1px solid rgba(17, 24, 39, 0.12)',
  background:
    'linear-gradient(180deg, rgba(255, 250, 240, 0.98) 0%, rgba(250, 245, 235, 0.98) 100%)',
  boxShadow: '0 18px 40px rgba(15, 23, 42, 0.18)',
  color: '#1f2937',
  fontFamily: 'SF Pro Text, Segoe UI, Helvetica Neue, sans-serif',
};

const eyebrowStyle: CSSProperties = {
  marginBottom: '6px',
  color: '#9a3412',
  fontSize: '11px',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const titleStyle: CSSProperties = {
  margin: '0 0 8px',
  fontSize: '22px',
  lineHeight: 1.1,
};

const copyStyle: CSSProperties = {
  margin: '0 0 14px',
  color: '#4b5563',
  fontSize: '13px',
  lineHeight: 1.5,
};

const metaGridStyle: CSSProperties = {
  display: 'grid',
  gap: '8px',
  marginBottom: '14px',
};

const metaRowStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '12px',
  padding: '8px 10px',
  borderRadius: '12px',
  backgroundColor: 'rgba(255, 255, 255, 0.7)',
};

const metaLabelStyle: CSSProperties = {
  color: '#92400e',
  fontSize: '12px',
  fontWeight: 600,
};

const metaValueStyle: CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
};

const fieldGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '10px',
};

const labelStyle: CSSProperties = {
  display: 'grid',
  gap: '6px',
  marginBottom: '12px',
  color: '#374151',
  fontSize: '12px',
  fontWeight: 600,
};

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '9px 11px',
  borderRadius: '10px',
  border: '1px solid rgba(148, 163, 184, 0.6)',
  backgroundColor: 'rgba(255, 255, 255, 0.9)',
  color: '#111827',
  fontSize: '13px',
  boxSizing: 'border-box',
};

const buttonRowStyle: CSSProperties = {
  display: 'flex',
  gap: '10px',
  margin: '6px 0 14px',
};

const sharedButtonStyle: CSSProperties = {
  flex: 1,
  padding: '10px 12px',
  borderRadius: '999px',
  border: 'none',
  fontSize: '13px',
  fontWeight: 700,
  cursor: 'pointer',
};

const primaryButtonStyle: CSSProperties = {
  ...sharedButtonStyle,
  background: 'linear-gradient(135deg, #c2410c 0%, #ea580c 100%)',
  color: '#fff7ed',
};

const secondaryButtonStyle: CSSProperties = {
  ...sharedButtonStyle,
  backgroundColor: '#fff7ed',
  color: '#9a3412',
  border: '1px solid rgba(194, 65, 12, 0.22)',
};

const statusCardStyle: CSSProperties = {
  marginBottom: '12px',
  padding: '12px',
  borderRadius: '14px',
  backgroundColor: 'rgba(255, 255, 255, 0.72)',
};

const artifactCardStyle: CSSProperties = {
  marginBottom: '12px',
  padding: '12px',
  borderRadius: '14px',
  backgroundColor: 'rgba(255, 255, 255, 0.82)',
  border: '1px solid rgba(148, 163, 184, 0.16)',
};

const statusLabelStyle: CSSProperties = {
  marginBottom: '6px',
  color: '#9a3412',
  fontSize: '11px',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const statusMessageStyle: CSSProperties = {
  fontSize: '13px',
  lineHeight: 1.5,
};

const artifactTextStyle: CSSProperties = {
  fontSize: '12px',
  lineHeight: 1.5,
  wordBreak: 'break-word',
};
