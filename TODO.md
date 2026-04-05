# TODO

## Now
- [x] Define the localhost API contract for job creation, polling, and artifact retrieval.
- [x] Choose the initial implementation stack for the browser extension and localhost server.
- [x] Create the initial repository structure for the extension, localhost server, and shared types.
- [x] Define the browser extension runtime architecture for content script, background worker, and PDF view coordination.
- [ ] Define the localhost server execution flow from PR context to `latexdiff` PDF generation.
- [ ] Define the user flow for selecting and storing a local repository clone.
- [x] Specify the shared type contracts for jobs, health checks, mapping payloads, and error responses.
- [ ] Specify the diff indexer for file containers, hunk blocks, collapsed controls, and reindex timing.
- [ ] Specify the diff locator and navigator behavior for exact matches, approximate matches, and deleted-content fallback.
- [ ] Specify the diff-hunk-based mapping generation pipeline and mapping metadata schema.

## Next
- [ ] Return real PDF bytes from `GET /jobs/:jobId/pdf` once generation exists.
- [ ] Return generated mapping payloads from `GET /jobs/:jobId/mapping` once generation exists.
- [ ] Move job polling and artifact retrieval behind the background runtime bridge.
- [ ] Replace the localhost connection panel with a real split-view PR/PDF workspace.
- [ ] Add a placeholder PDF viewer integration with double-click event capture.
- [ ] Add a first-pass diff DOM indexer that builds a `filePath -> container` map.
- [ ] Add build, lint, format, typecheck, and test tooling.
- [ ] Add a documented single-test command once a test runner exists.
- [ ] Define failure states and user-visible error handling for local generation.
- [ ] Define artifact caching and cleanup behavior.
- [ ] Define how the localhost server resolves PR base and head revisions from the selected local clone.
- [ ] Define the minimum local LaTeX toolchain required beyond `latexdiff`.

## Later
- [ ] Implement a split-view UI for PR diff and PDF display.
- [ ] Implement PDF interaction handling for double-click navigation.
- [ ] Implement automatic `latexdiff` PDF generation from PR revisions.
- [ ] Implement local repository selection and persistence in the extension.
- [ ] Implement localhost job polling, retry, and timeout handling.
- [ ] Implement PDF artifact retrieval and rendering from localhost responses.
- [ ] Implement mapping artifact retrieval and in-memory caching.
- [ ] Implement diff block highlighting with approximate-match indication.
- [ ] Implement collapsed diff expansion and reindex-before-retry behavior.
- [ ] Implement deleted-content fallback within the same file.
- [ ] Add fixtures for representative LaTeX diffs and generated PDFs.
- [ ] Add fixtures for GitHub PR diff DOM snapshots with collapsed sections.
- [ ] Add unit tests for diff block identification and nearest-block resolution.
- [ ] Add unit tests for mapping payload parsing and anchor resolution.
- [ ] Add integration tests for localhost job lifecycle and artifact endpoints.
- [ ] Add integration tests for collapsed diff expansion and reindex flow.
- [ ] Add regression tests for PDF-to-diff navigation behavior.

## Done
- [x] Detail the browser-extension-based product architecture in `SPEC.md`.
- [x] Confirm the initial localhost integration model as a localhost HTTP server.
- [x] Confirm the initial repository model as a user-selected local clone.
- [x] Confirm the initial GitHub diff source as DOM only.
- [x] Confirm the initial mapping strategy as diff-hunk-based best-effort navigation.
- [x] Specify the initial localhost API endpoints, payload shapes, and error contract in `SPEC.md`.
- [x] Choose an initial implementation stack: `pnpm` workspace, TypeScript, WXT, React, Fastify, Biome, and Vitest.
- [x] Add an initial monorepo skeleton for the extension, localhost server, and shared package.
- [x] Add minimal localhost job endpoints for `GET /health`, `POST /jobs`, and `GET /jobs/:jobId`.
- [x] Add shared API types for health, jobs, and structured errors.
- [x] Add localhost server tests for health checks, job creation, and missing-job errors.
- [x] Add placeholder localhost artifact endpoints for `GET /jobs/:jobId/pdf` and `GET /jobs/:jobId/mapping`.
- [x] Add localhost server tests for not-ready PDF and mapping artifact responses.
- [x] Add a minimal content-script UI that checks localhost health and creates placeholder jobs from a GitHub PR page.
- [x] Add extension tests for GitHub PR URL parsing and bridge request handling.
- [x] Route localhost health checks and job creation through the background worker runtime bridge.

## Maintenance Rules
- Add concrete tasks here whenever a requirement becomes actionable.
- Reorder tasks as priorities become clearer.
- Check off completed tasks promptly.
- Break large tasks into smaller items before implementation begins.
