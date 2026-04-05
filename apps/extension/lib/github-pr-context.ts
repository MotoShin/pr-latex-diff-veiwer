export type GitHubPullRequestContext = {
  owner: string;
  repo: string;
  pullRequestNumber: number;
  pullRequestUrl: string;
};

const pullRequestPathPattern = /^\/([^/]+)\/([^/]+)\/pull\/(\d+)(?:\/.*)?$/;

export function parseGitHubPullRequestContext(url: URL): GitHubPullRequestContext | null {
  const match = pullRequestPathPattern.exec(url.pathname);

  if (!match) {
    return null;
  }

  const [, owner, repo, pullRequestNumber] = match;

  if (!owner || !repo || !pullRequestNumber) {
    return null;
  }

  return {
    owner,
    repo,
    pullRequestNumber: Number(pullRequestNumber),
    pullRequestUrl: url.toString(),
  };
}
