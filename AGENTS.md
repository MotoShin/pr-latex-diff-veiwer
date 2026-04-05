# AGENTS.md

## Purpose
- This repository is an early-stage implementation of a PR LaTeX diff viewer.
- The workspace now contains planning docs plus a minimal TypeScript monorepo skeleton.
- The initial toolchain is present, but the product implementation is still mostly scaffolding.
- Use this file as the operating guide for coding agents until implementation-specific instructions exist.
- When the stack is introduced, update this file immediately with exact commands and conventions.

## Current Repository Facts
- `PLAN.md` is the user's idea dump for what they want to realize.
- `SPEC.md` should accumulate requirements that become confirmed through discussion with the user.
- `TODO.md` should be used for project task tracking.
- `KNOWLEDGHE.md` is the current knowledge memo file and should store cautions, preferences, and knowledge learned from user conversations.
- Note the repository currently uses the filename `KNOWLEDGHE.md`; preserve that exact path unless the user asks to rename it.
- The workspace uses a `pnpm` monorepo with `apps/extension`, `apps/local-server`, and `packages/shared`.
- The implementation language is TypeScript.
- The extension stack uses WXT with React.
- The localhost server stack uses Fastify.
- Linting and formatting use Biome.
- Testing uses Vitest.
- No Cursor rules were found in `.cursor/rules/`.
- No `.cursorrules` file was found.
- No Copilot instructions were found in `.github/copilot-instructions.md`.

## Build / Lint / Test Commands
- Enable package manager shim if needed: `corepack enable`
- Install dependencies: `pnpm install`
- Run extension dev server: `pnpm dev:extension`
- Run localhost server dev mode: `pnpm dev:server`
- Build all packages: `pnpm build`
- Lint all files: `pnpm lint`
- Format all files: `pnpm format`
- Typecheck all packages: `pnpm typecheck`
- Run the full test suite: `pnpm test`
- Run a single test file in one package: `pnpm --filter @pr-latex-diff-viewer/local-server test -- src/path/to/test.test.ts`

## Commands Available Today
- `git status --short` — inspect the current workspace state.
- `pnpm dev:extension` — start the WXT extension dev workflow.
- `pnpm dev:server` — run the Fastify localhost server in watch mode.
- `pnpm build` — build the current workspace packages.
- `pnpm lint` — run Biome checks.
- `pnpm typecheck` — run TypeScript typechecking across packages.
- `pnpm test` — run Vitest across workspace packages.

## Required Future Command Section Format
- Include install/setup, local dev, build, lint, format, typecheck, full test, and single-test commands.
- Prefer package-manager-native commands over global binaries.
- Prefer commands that work from the repository root.
- Include any environment variables or local services required to run commands.

## Single-Test Guidance
- Use package-scoped Vitest commands for single-test runs.
- Prefer `pnpm --filter <package-name> test -- src/path/to/test.test.ts`.
- Keep single-test examples workspace-relative and rooted in the owning package.
- If a package needs a different test runner later, add its exact single-test command here.

## Agent Workflow Expectations
- Start by reading `PLAN.md` before making product or architecture decisions.
- Treat `PLAN.md` as intent, `SPEC.md` as confirmed specification, `TODO.md` as the working task list, and `KNOWLEDGHE.md` as the conversation-derived knowledge log.
- You may update `SPEC.md`, `TODO.md`, and `KNOWLEDGHE.md` proactively when it helps keep the project state accurate.
- Do not rewrite `PLAN.md` unless the user explicitly asks for it; it represents the user's own desired outcome notes.
- Treat the repository as pre-implementation unless new source files are added.
- Prefer small, reversible changes that move the project toward an implementable state.
- Keep planning docs consistent with code whenever implementation starts.
- If you introduce a new subsystem, document how to run and validate it.

## Documentation File Roles
- `PLAN.md` records the user's raw goals, product vision, and desired outcomes.
- `PLAN.md` is the least strict document; use it to understand direction, not as proof that a detail is finalized.
- `SPEC.md` records requirements and behaviors that have been explicitly settled through user discussion.
- `SPEC.md` may be updated without a fresh user instruction when the conversation clearly confirms or refines a requirement.
- `TODO.md` records actionable tasks, follow-ups, and implementation work that should be tracked.
- `TODO.md` may be reorganized, expanded, deduplicated, reprioritized, and checked off proactively.
- `KNOWLEDGHE.md` records durable knowledge from user conversations, including preferences, constraints, terminology, and pitfalls to remember later.
- `KNOWLEDGHE.md` may be updated proactively whenever new durable knowledge is learned.
- Keep these documents consistent with each other: move confirmed items from `PLAN.md` intent into `SPEC.md`, and turn concrete work into `TODO.md` tasks.

## Source-of-Truth Priority
- First: explicit user instructions in the current task.
- Second: this `AGENTS.md`.
- Third: repository docs such as `PLAN.md`.
- Fourth: established conventions in existing code, once code exists.
- If these conflict, follow the highest-priority source and explain the tradeoff.

## Project Direction
- The project intent appears to be a review tool for LaTeX-heavy pull requests.
- Expect eventual concerns around GitHub PR data, PDF rendering, `latexdiff`, and navigation mapping.
- Keep architecture modular enough to separate diff retrieval, PDF rendering, and jump-link logic.
- Avoid coupling UI interactions directly to parsing or GitHub integration logic.
- Optimize for debuggability because cross-linking PDF positions to code diffs is non-trivial.

## Code Style Defaults
- Match existing project conventions once they exist rather than forcing new ones.
- Favor explicitness over cleverness.
- Prefer small modules with single responsibilities.
- Keep public interfaces narrow and stable.
- Prefer TypeScript with strict typing and explicit exported interfaces at subsystem boundaries.
- Keep extension, server, and shared concerns separated by package boundaries.

## Imports and Dependencies
- Prefer package imports for shared code, such as `@pr-latex-diff-viewer/shared`, once cross-package exports are added.
- Otherwise use clear relative imports and avoid deep, fragile traversal chains.
- Group imports by standard library, third-party, then local modules.
- Keep import ordering deterministic; rely on tooling once configured.
- Remove unused imports immediately.
- Do not introduce a dependency when a standard-library or existing solution is sufficient.
- When adding a dependency, explain why it is needed in the PR or commit message.

## Formatting
- Use Biome for formatting and linting; do not hand-format against divergent preferences.
- Prefer one statement per line.
- Use trailing commas where the language ecosystem benefits from cleaner diffs.
- Avoid whitespace-only churn unrelated to the task.

## Types and Data Modeling
- Prefer strong TypeScript typing across extension, server, and shared contracts.
- Avoid `any`-style escape hatches unless there is a clear short-term reason.
- Model domain concepts explicitly: PR diff regions, PDF anchors, source spans, and mappings.
- Push validation to boundaries where external data enters the system.
- Represent nullable or optional values deliberately instead of relying on sentinel magic.
- Prefer small typed objects over positional tuples for non-trivial data.
- Use shared contract types for localhost API payloads instead of duplicating similar shapes per package.

## Naming Conventions
- Use descriptive names that encode intent, not implementation trivia.
- Prefer `verbNoun` for functions and `Noun` for types/classes/components where idiomatic.
- Name files after the primary exported concept or route.
- Avoid abbreviations unless they are domain-standard, such as `PDF`, `PR`, or `URL`.
- Keep test names behavior-focused.
- Keep feature names consistent across docs, code, and UI labels.

## Error Handling
- Fail loudly at boundaries and quietly only when there is a user-centered fallback.
- Never swallow errors without logging or surfacing meaningful context.
- Include actionable error messages for external-process failures such as `latexdiff` or PDF generation.
- Separate expected domain errors from programmer mistakes.
- Prefer returning structured errors or typed results over ambiguous strings.
- Add context when rethrowing so debugging across subsystems stays possible.

## Async and Side Effects
- Keep side effects near the edges of the system.
- Isolate filesystem, GitHub API, and subprocess interactions behind clear interfaces.
- Make asynchronous flows observable and cancellation-friendly when relevant.
- Avoid hidden global state.
- Be careful with race conditions around PR refreshes and regenerated PDFs.

## Testing Guidelines
- Add tests alongside implementation, not as a later cleanup pass.
- Use Vitest for unit and integration tests in the initial stack.
- Prefer fast unit tests for mapping logic and parsing.
- Add integration tests for subprocess and external-service boundaries when feasible.
- For UI work, test critical interaction paths: split view, PDF load, and diff navigation.
- Use fixtures for representative LaTeX diffs and generated mapping data.
- If a bug is fixed, add or update a regression test.

## Documentation Expectations
- Document non-obvious architecture decisions near the code and in project docs.
- Keep setup steps accurate and root-relative.
- When introducing commands, update this file with exact usage.
- When behavior depends on GitHub or LaTeX tooling assumptions, state them explicitly.
- Update this file whenever package scripts or workspace layout changes.

## Change Management
- Prefer incremental PRs and commits.
- Do not refactor unrelated areas while introducing the first implementation.
- Preserve user-authored changes in the worktree.
- If the repository remains documentation-only, focus on clarifying requirements and executable plans.

## Rules File Status
- Cursor rules: none found in `.cursor/rules/`.
- `.cursorrules`: not present.
- Copilot instructions: none found in `.github/copilot-instructions.md`.
- If any of these files are added later, merge their guidance into this file and follow the stricter rule.

## Immediate Next Update Triggers
- Add single-test instructions as soon as a test runner exists.
- Add environment/setup notes when external binaries such as `latexdiff` become required.
- Add package-specific development notes when the first real extension UI and localhost job handlers land.
