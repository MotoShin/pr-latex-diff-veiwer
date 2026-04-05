import { describe, expect, it } from 'vitest';

import { parseGitHubPullRequestContext } from './github-pr-context';

describe('parseGitHubPullRequestContext', () => {
  it('parses owner, repo, and pull request number from a PR URL', () => {
    const result = parseGitHubPullRequestContext(
      new URL('https://github.com/example-org/paper-repo/pull/123/files'),
    );

    expect(result).toEqual({
      owner: 'example-org',
      repo: 'paper-repo',
      pullRequestNumber: 123,
      pullRequestUrl: 'https://github.com/example-org/paper-repo/pull/123/files',
    });
  });

  it('returns null for non-PR GitHub URLs', () => {
    const result = parseGitHubPullRequestContext(
      new URL('https://github.com/example-org/paper-repo/issues/123'),
    );

    expect(result).toBeNull();
  });
});
