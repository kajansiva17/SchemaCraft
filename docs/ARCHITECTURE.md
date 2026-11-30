# Architecture

SchemaCraft is a static client-side React application. `HashRouter` owns navigation. The presentation layer reads and mutates the typed project model through a Zustand store. Pure domain modules implement IDs, cloning, deletion invariants, validation, SQL generation, and templates. Dexie persists complete project aggregates in IndexedDB.

The editor keeps a working copy and bounded undo/redo stacks. A domain commit updates the visible model immediately and sends a debounced write to the persistence adapter. Relationship references use stable table and column IDs rather than names.

SQL generation is deterministic. Logical types pass through a dialect mapper, identifiers are quoted for the selected engine, tables are emitted before deferred foreign keys, and SQLite embeds foreign keys because it does not support general `ALTER TABLE ADD CONSTRAINT`.

Failures from project hydration or persistence surface as store state. Imports are size-limited and structure-checked; imported SQL or JavaScript is never executed. An exported project is the recovery path if browser storage becomes unavailable.
