# KNOWLEDGHE

## Durable Project Knowledge
- The repository currently uses the filename `KNOWLEDGHE.md`; preserve this exact path unless the user asks to rename it.
- `PLAN.md` is the user's idea dump and should not be rewritten without an explicit request.
- `SPEC.md`, `TODO.md`, and `KNOWLEDGHE.md` may be updated proactively by the agent.

## Product Intent
- The project aims to help review pull requests in LaTeX-heavy repositories.
- A core experience is a side-by-side view of PR diffs and a `latexdiff` PDF.
- A key planned interaction is jumping from a double-clicked PDF location to the relevant PR diff location.
- The initial product form should be a browser extension.
- The initial release should rely on the user's logged-in GitHub browser session.
- The initial release should assume `latexdiff` and PDF generation run on the user's local machine.
- The initial mapping target is best-effort section mapping, not exact click-position accuracy.
- The initial must-have scope includes split UI, PDF-to-diff navigation, and automatic PDF generation.
- The initial localhost integration method should be a localhost HTTP server rather than native messaging.
- The initial repository model should use a user-selected local clone rather than automatic clone/fetch.
- The initial GitHub diff source should be DOM only.
- The initial mapping generation strategy should be diff-hunk-based.
- The initial navigation line-number basis should be the new-file side.
- The initial implementation stack should be a `pnpm` workspace monorepo with TypeScript throughout.
- The extension stack should use WXT with React.
- The localhost server stack should use Fastify.
- Shared cross-boundary payloads should live in a dedicated shared package.
- Formatting and linting should use Biome.
- Testing should use Vitest.

## Repository State
- The repository now has an initial TypeScript monorepo skeleton.
- Root workspace files now include `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, and `biome.json`.
- Application packages now exist for the browser extension, localhost server, and shared types.
- The localhost server now exposes working `GET /health`, `POST /jobs`, and `GET /jobs/:jobId` endpoints backed by an in-memory job store.
- Shared API types for health, jobs, and structured errors now live in `packages/shared/src/index.ts`.
- The localhost server now exposes placeholder `GET /jobs/:jobId/pdf` and `GET /jobs/:jobId/mapping` endpoints that currently return structured `ARTIFACT_NOT_READY` responses.
- Shared mapping response types now live in `packages/shared/src/index.ts`.
- The extension now mounts a temporary localhost connection panel on GitHub PR pages.
- The extension now routes localhost communication through the background worker rather than calling localhost directly from the content script.
- The content script currently uses the background runtime bridge for `GET /health` and `POST /jobs`.

## Working Notes
- Promote confirmed behavior into `SPEC.md`.
- Promote actionable work into `TODO.md`.
- Keep planning, specification, and task tracking documents consistent with each other.
