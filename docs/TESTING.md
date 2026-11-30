# Testing

Last verified: 2026-11-30.

Commands:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
```

The unit suite contains 15 passing tests covering project/table/column creation and deletion, primary and composite keys, independent duplication, relationship cleanup, CSV formula-injection protection, four-dialect SQL fixtures, validation failures, and the food-ordering acceptance template.

Lint and TypeScript checks pass. The production build succeeds. One Playwright smoke test passes in installed headless Chrome and covers landing → dashboard → project creation → editor. No live PostgreSQL, MySQL, SQLite, or SQL Server execution was available; SQL correctness is fixture-tested rather than claimed as engine-verified.
