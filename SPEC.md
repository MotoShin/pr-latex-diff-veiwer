# SPEC

## Status
- This file stores requirements that have been confirmed through discussion with the user.
- If an item is still tentative or exploratory, keep it in `PLAN.md` instead of here.

## Product Goal
- Build a tool that helps review pull requests in repositories where LaTeX files are the main content.
- The core value is reviewing GitHub PR diffs together with a `latexdiff`-generated PDF in one workflow.

## Initial Product Form
- The initial product should be a browser extension.
- The extension should be designed around the GitHub pull request review experience.
- The extension may assume the user is already viewing a GitHub PR in the browser.

## Initial Scope
- The initial release must provide a split UI that shows the PR diff and the generated PDF together.
- The initial release must support jumping from the PDF to the PR diff.
- The initial release must support automatic PDF generation rather than requiring the user to manually load a prepared PDF.
- Reverse navigation from diff to PDF is not yet a confirmed requirement.

## User Experience Requirements
- The screen should be split horizontally into two panes.
- One pane should show the GitHub PR diff.
- The other pane should show the `latexdiff` PDF.
- The user should be able to review both representations without leaving the PR workflow.
- The user should be able to double-click an arbitrary location in the PDF viewer.
- A PDF double-click should navigate the user to the corresponding location in the PR diff view.

## Navigation Requirements
- PDF-to-diff navigation is a required feature in the initial release.
- The initial navigation quality target is best-effort section mapping.
- The first implementation does not need exact click-position accuracy.
- The first implementation does not need strict line-level mapping if a nearby relevant diff location can be identified reliably.
- Navigation should prefer landing on the most relevant changed region rather than failing when exact correspondence is unavailable.

## GitHub Integration Requirements
- The tool should work against GitHub pull requests.
- Initial authentication and access should rely on the user's logged-in GitHub browser session.
- The first version should avoid requiring a separate personal access token if the browser session provides sufficient access.

## LaTeX Diff Generation Requirements
- `latexdiff` and PDF generation should run on the user's local machine in the initial version.
- The product should automate PDF generation as part of the review flow.
- The initial execution strategy should use a localhost HTTP server running on the user's machine.
- The localhost server should operate on a local repository clone selected by the user.
- The product must surface meaningful errors when local LaTeX diff generation fails.

## Non-Goals For Initial Version
- A standalone web app is not the initial target.
- A desktop app is not the initial target.
- Diff-to-PDF navigation is not currently required.
- Exact geometric click-to-source mapping is not currently required.

## Architecture Overview
- The initial implementation should use a browser extension plus a localhost HTTP server running on the user's machine.
- The browser extension should integrate with the GitHub pull request page and provide the review UI.
- The localhost HTTP server should handle local `latexdiff` execution, PDF generation, and mapping metadata generation.
- The architecture should keep UI concerns, local generation, and mapping logic separated.

## Initial Implementation Stack
- The project should use a `pnpm` workspace monorepo.
- The implementation language should be TypeScript across the browser extension, localhost server, and shared types.
- The browser extension should use `WXT` as the extension framework.
- The extension UI layer should use React.
- The localhost server should use Fastify.
- Shared cross-boundary payloads should live in a dedicated shared package.
- Linting and formatting should use Biome.
- Automated tests should use Vitest.

## System Components
- Browser extension
- Content script
- Background or service worker
- Localhost HTTP server
- PDF viewer layer
- Diff indexer, locator, navigator, and expander

## Responsibilities By Component

### Browser Extension
- Detect supported GitHub pull request pages.
- Coordinate generation requests with the localhost HTTP server.
- Render the split review UI.
- Display the generated PDF and handle user interaction.
- Resolve PDF interactions into navigation requests within the PR diff.

### Content Script
- Attach to the GitHub PR page.
- Enumerate changed-file containers from the PR diff DOM.
- Build a file-path-indexed view of visible diff content.
- Scroll to and highlight resolved diff blocks.
- Rebuild DOM-derived indexes when the GitHub diff view changes.

### Background Or Service Worker
- Manage extension state and communication flow.
- Send generation requests to the localhost HTTP server.
- Poll job status and retrieve artifacts.
- Coordinate retries and failure handling across the extension.

### Localhost HTTP Server
- Accept generation requests from the browser extension.
- Work against a local repository clone selected by the user.
- Resolve the relevant PR base and head revisions.
- Run local `latexdiff` and PDF generation.
- Generate mapping metadata for PDF-to-diff navigation.
- Return actionable errors when generation fails.

### PDF Viewer Layer
- Render the generated PDF in the extension UI.
- Detect double-click interactions inside the PDF.
- Resolve click locations to PDF anchors or mapped regions.
- Trigger diff navigation through the extension controller.

### Diff Indexer / Locator / Navigator / Expander
- Index GitHub diff content by file and hunk.
- Resolve mapping targets to the nearest relevant changed block.
- Expand collapsed diff sections when necessary.
- Scroll and temporarily highlight the resolved landing location.
- Re-index after diff expansion or DOM changes.

## Communication Model
- The extension should communicate with the local companion through a localhost HTTP server.
- The localhost HTTP server is the initial integration method and is preferred over native messaging for the first version.
- The initial protocol should be REST-based and polling-based.
- The communication model should support health checks, job creation, job status polling, and artifact retrieval.

## Initial Local API Shape
- `GET /health` for server and dependency availability checks.
- `POST /jobs` for generation requests.
- `GET /jobs/:jobId` for job status.
- `GET /jobs/:jobId/pdf` for the generated PDF.
- `GET /jobs/:jobId/mapping` for mapping metadata.

## Local API Contract
- The localhost API should use JSON for request and response bodies except when returning binary PDF data.
- The localhost API should be versionable without breaking the browser extension contract unexpectedly.
- The initial version may omit an explicit version prefix in the URL, but the response payloads should include enough structure to evolve safely.
- Every error response should include a machine-readable error code, a human-readable message, and an actionable recovery hint when possible.

## `GET /health`
- `GET /health` should be used by the extension to confirm that the localhost server is reachable before creating jobs.
- The response should report overall service availability and basic dependency readiness.
- The response should indicate whether `latexdiff` is available and whether PDF generation prerequisites appear to be installed.
- A healthy response should use HTTP `200`.
- An unhealthy but reachable response may still use HTTP `200` with structured readiness details so the extension can show actionable guidance.

### `GET /health` Response Shape
```json
{
  "status": "ok",
  "serverVersion": "0.1.0",
  "dependencies": {
    "latexdiff": true,
    "latexPdfToolchain": true
  }
}
```

## `POST /jobs`
- `POST /jobs` should create a generation job for a specific GitHub pull request and local repository selection.
- The request must include enough repository and pull request context for the localhost server to resolve the correct base and head revisions.
- The request must include the user-selected local repository path or an equivalent repository identifier already registered with the localhost server.
- The request may include a force-regeneration flag.
- The request may include optional target file hints to limit generation scope in future iterations, but the first version does not need partial generation.

### `POST /jobs` Request Shape
```json
{
  "provider": "github",
  "repository": {
    "owner": "example-org",
    "name": "paper-repo",
    "localPath": "/Users/example/src/paper-repo"
  },
  "pullRequest": {
    "number": 123,
    "url": "https://github.com/example-org/paper-repo/pull/123"
  },
  "base": {
    "ref": "main",
    "sha": "abc123"
  },
  "head": {
    "ref": "feature/intro-fix",
    "sha": "def456"
  },
  "options": {
    "forceRegenerate": false
  }
}
```

### `POST /jobs` Response Shape
```json
{
  "jobId": "job_01HXYZ",
  "status": "queued",
  "cacheKey": "example-org/paper-repo#123:abc123:def456"
}
```

## `GET /jobs/:jobId`
- `GET /jobs/:jobId` should return job progress and final status.
- The status model should support at least `queued`, `running`, `succeeded`, and `failed`.
- When the job is running, the response should provide a coarse progress stage suitable for user-facing status text.
- When the job succeeds, the response should indicate that `pdf` and `mapping` artifacts are ready.
- When the job fails, the response should include a structured error object.

### `GET /jobs/:jobId` Response Shape
```json
{
  "jobId": "job_01HXYZ",
  "status": "running",
  "progress": {
    "stage": "building_pdf",
    "message": "Running latex build for latexdiff output"
  },
  "artifacts": {
    "pdfReady": false,
    "mappingReady": false
  },
  "source": {
    "owner": "example-org",
    "repo": "paper-repo",
    "pullRequestNumber": 123,
    "baseSha": "abc123",
    "headSha": "def456"
  }
}
```

## `GET /jobs/:jobId/pdf`
- `GET /jobs/:jobId/pdf` should return the generated PDF as binary content.
- A successful response should use `Content-Type: application/pdf`.
- The endpoint should return success only when the job has completed and the PDF artifact exists.
- If the job exists but the PDF is not ready yet, the endpoint should return a non-success status that clearly distinguishes not-ready from not-found.

## `GET /jobs/:jobId/mapping`
- `GET /jobs/:jobId/mapping` should return the mapping metadata used for PDF-to-diff navigation.
- The mapping payload should include a schema or format version field.
- The mapping payload should declare the matching strategy used to produce the data.
- The mapping payload should contain PDF anchors and target diff metadata sufficient for best-effort hunk-level navigation.

### `GET /jobs/:jobId/mapping` Response Shape
```json
{
  "jobId": "job_01HXYZ",
  "version": 1,
  "strategy": "diff_hunk_based_best_effort",
  "document": {
    "pdfPageCount": 12
  },
  "anchors": [
    {
      "anchorId": "a1",
      "page": 3,
      "region": {
        "x": 120,
        "y": 240,
        "width": 220,
        "height": 48
      },
      "target": {
        "filePath": "paper/main.tex",
        "startLine": 42,
        "endLine": 57,
        "lineSide": "new",
        "ordinalHint": 0,
        "approximate": true,
        "reason": "nearest_changed_block"
      }
    }
  ]
}
```

## Job Lifecycle Rules
- The extension should treat `POST /jobs` as the start of an asynchronous job lifecycle.
- The extension should poll `GET /jobs/:jobId` until the job reaches `succeeded` or `failed`.
- The extension should not request the PDF or mapping artifacts until the job indicates they are ready.
- The localhost server should make job status transitions monotonic and predictable.

## Polling And Timeout Expectations
- The initial extension implementation should use polling rather than server push.
- Polling intervals should be short enough to feel responsive and long enough to avoid unnecessary local load.
- The API contract should tolerate repeated polling while a job is in progress.
- If a job exceeds a reasonable waiting threshold, the extension should present a still-running state rather than treating the job as implicitly failed.

## Error Response Contract
- Error responses should use a structured body.
- The error body should include `code`, `message`, and `action` fields.
- The `code` field should be stable enough for the extension to branch on it.
- The `message` field should be appropriate for user-facing display after minimal wrapping.
- The `action` field should suggest a concrete next step when possible.

### Error Response Shape
```json
{
  "error": {
    "code": "LATEXDIFF_NOT_FOUND",
    "message": "latexdiff was not found on the local machine.",
    "action": "Install latexdiff and restart the localhost server."
  }
}
```

## Initial Error Codes
- `SERVER_UNAVAILABLE`
- `LOCAL_REPOSITORY_NOT_FOUND`
- `BASE_HEAD_RESOLUTION_FAILED`
- `LATEXDIFF_NOT_FOUND`
- `PDF_BUILD_FAILED`
- `MAPPING_GENERATION_FAILED`
- `UNSUPPORTED_PR_LAYOUT`
- `ARTIFACT_NOT_READY`

## Local Repository Model
- The initial version should assume the user selects a local clone of the target repository.
- The localhost server should operate on that selected clone rather than cloning or fetching repositories automatically.
- Repository selection should be explicit because it reduces initial implementation complexity and keeps local execution understandable.

## GitHub Diff Data Source
- The initial version should use the GitHub PR page DOM as the primary and only diff data source.
- The first version should not require GitHub API usage for diff indexing and navigation.
- The extension may assume the user is already viewing the target PR in a logged-in browser session.

## Data Flow
- The user opens a supported GitHub PR page.
- The extension detects the PR and gathers identifying information.
- The extension sends a generation request to the localhost HTTP server.
- The local server generates a `latexdiff` PDF and mapping metadata.
- The extension retrieves the generated artifacts and renders the split view.
- The user double-clicks a location in the PDF.
- The extension resolves the mapping target and navigates to the relevant PR diff block.

## Diff Container And Block Model
- The extension should enumerate changed-file containers from the GitHub PR diff root.
- A file container must correspond to a single changed file section with a resolvable repository-relative file path.
- The extension should build a `filePath -> container` map from the PR diff DOM.
- Diff navigation should operate on hunk-level blocks inside each file container.
- Each diff block should expose file path, approximate new-side line range, ordinal position in file, and a root DOM element reference.

## Diff Identification Strategy
- The extension must generate its own logical diff block identifiers instead of depending only on GitHub DOM element ids.
- For the initial version, a diff block should be identified by file path, approximate new-side line range, and ordinal position within the file.
- The extension should prefer stable logical identifiers over transient DOM-specific identifiers.

## Mapping Metadata Requirements
- Mapping generation in the initial version should be diff-hunk-based.
- Mapping targets should use repository-relative file paths.
- Mapping targets should use new-side line numbers in the initial version.
- The minimal target fields should be `filePath`, `startLine`, `endLine`, `lineSide`, and `approximate`.
- Recommended additional fields are `ordinalHint` and `reason`.
- The initial mapping target should prefer best-effort section mapping over exact click-position accuracy.

## Navigation Resolution Rules
- The extension should resolve PDF anchors against diff blocks using new-side line ranges.
- When exact resolution is not possible, the extension should fall back to the nearest changed block in the same file.
- The extension should prefer a stable relevant landing location over failing to navigate.
- Navigation must not jump to a different file unless the mapping explicitly points there.

## Deleted-Content Fallback
- The initial mapping model uses new-side line numbers as the primary navigation target.
- When a PDF anchor corresponds mainly to deleted content and no reliable new-side range exists, navigation must fall back within the same file.
- The fallback target should prefer the nearest changed block, then the nearest ordinal block, then the file header.
- Deleted-content fallback should still be treated as a successful navigation if it lands in a relevant location in the same file.

## Collapsed Diff Handling
- The extension should treat collapsed GitHub diff sections as incomplete navigation state.
- If a target cannot be resolved from visible diff blocks, the extension should attempt to expand relevant collapsed sections in the same file.
- Collapsed controls should be detected only within the resolved target file container.
- When multiple collapsed controls exist in the same file, the extension should prefer the control nearest to the intended target range.
- After expansion, the extension must rebuild the diff block index before retrying navigation.

## Reindex Timing Rules
- After expanding a collapsed diff section, the extension should wait for the target file DOM to change before rebuilding the diff index.
- The extension should rebuild only after the DOM has remained stable for a short settle period.
- A `MutationObserver`-style mechanism is appropriate for detecting DOM changes.
- If the DOM does not stabilize within a bounded timeout, the extension should fall back to visible navigation targets.

## Highlighting Behavior
- When a PDF anchor is activated, the extension should scroll the resolved diff block into a prominent visible position.
- The resolved diff block should be temporarily highlighted.
- The highlight should make the landing location obvious without being visually disruptive.
- When navigation uses an approximate or fallback match, the UI should indicate that the landing location is approximate.
- Repeated navigation should replace the previous highlight with the newly resolved target.

## Caching Strategy
- Generated artifacts should be keyed by repository, pull request number, base SHA, and head SHA.
- PDF and mapping metadata should use the same cache key.
- The system should support forced regeneration when cached artifacts should be ignored.

## Error Handling Requirements
- The extension should surface actionable errors when the localhost server is unavailable.
- The extension should surface actionable errors when `latexdiff` or required local tooling is unavailable.
- The extension should surface actionable errors when PDF generation fails.
- The extension should surface actionable feedback when mapping resolution is approximate or incomplete.

## Open Design Questions
- Which local LaTeX toolchain dependencies besides `latexdiff` are required for reliable PDF generation.
- How generated artifacts and intermediate files should be stored, cached, and cleaned up locally.
- How the localhost server should resolve the relevant PR base and head revisions from local and GitHub context.
- What the exact mapping metadata generation method should be inside the local pipeline.

## Acceptance Targets For A First Usable Version
- A user can open a supported GitHub PR and activate the extension.
- The user can see the PR diff and generated PDF side by side.
- The extension can generate or refresh the `latexdiff` PDF using local tooling.
- The user can double-click in the PDF and be taken to a relevant changed region in the PR diff.
- Failures in generation or mapping are shown with actionable feedback.

## Update Rules
- Add newly confirmed requirements here as they become explicit in user conversations.
- Rewrite items for clarity when the meaning is unchanged.
- Remove or revise items if the user later changes a confirmed requirement.
