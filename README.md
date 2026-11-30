# SchemaCraft

**Design. Connect. Build Better Databases.**

SchemaCraft is a local-first visual relational database designer. It combines an interactive ER canvas, schema editing, deterministic validation, template projects, and dialect-aware DDL generation in a static browser application.

## Highlights

- React Flow canvas with draggable table nodes, column handles, zoom, pan, minimap, selection, and relationship edges
- Table, column, primary-key, uniqueness, identity, default, and referential-action editing
- PostgreSQL, MySQL, SQLite, and SQL Server DDL generation
- Rule-based validation with navigable errors and warnings
- IndexedDB autosave, multiple projects, duplication, search, filters, and JSON backup/restore
- Dagre relationship-aware automatic layout with undo/redo
- E-commerce, food ordering, university, and additional starter templates
- SQL, SchemaCraft JSON, Markdown, Mermaid, and formula-safe CSV exports
- Responsive light/dark UI and hash routing for GitHub Pages

## Run locally

Requirements: Node.js 22 LTS and npm.

```powershell
npm.cmd install
npm.cmd run dev
```

Open the Vite URL, normally `http://localhost:5173/`.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

## Architecture

```text
React presentation → Zustand application state → domain services → Dexie / IndexedDB
                                      ├── validation engine
                                      ├── SQL generator
                                      ├── template factory
                                      └── import/export adapters
```

Stable table and column IDs are the canonical relationship references. Names can change without breaking edges. Constraints are modeled separately from visual indicators. Project writes are debounced and the UI reports persistence status.

## Usage

Create a blank project or use a template. Add a table from the editor toolbar, then configure its columns in the right inspector. Drag from the right handle of a referencing column to the left handle of a target column. Review the generated SQL and validation tabs, then use Export for the required format.

Keyboard shortcuts: `Ctrl/Cmd+S` save, `Ctrl/Cmd+Z` undo, `Ctrl/Cmd+Shift+Z` redo, `Delete` remove selection, and `Escape` clear selection.

## Privacy and storage

SchemaCraft has no account, analytics, backend, or live database connection. Projects are stored in IndexedDB in the current browser profile. Browser storage can be cleared or evicted; export `.schemacraft.json` backups regularly.

## Deployment

The app uses `HashRouter` and a configurable Vite base. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). CI and Pages workflows live in `.github/workflows`.

## Current limitations

- SQL import, diagram image/PDF export, notes, snapshots, composite relationship editing UI, junction-table wizard, and command palette are not included in this delivery.
- SQL generation covers the documented logical model but has not been executed against four live database engines.
- The Playwright smoke workflow uses an installed Chrome channel; Chrome must be available before running it locally.
- Large-schema performance has not been formally benchmarked.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Data model](docs/DATA_MODEL.md)
- [SQL support](docs/SQL_SUPPORT.md)
- [User guide](docs/USER_GUIDE.md)
- [Testing](docs/TESTING.md)
- [Deployment](docs/DEPLOYMENT.md)

## License

MIT — see [LICENSE](LICENSE).
