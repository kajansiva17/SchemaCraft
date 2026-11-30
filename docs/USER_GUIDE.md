# User guide

Create projects from the dashboard or Templates page. In the editor, **Table** creates a table and selects it. The inspector edits its name, description, color, columns, logical types, primary-key membership, required/unique status, identity behavior, and defaults.

Drag from a column's right handle to another column's left handle to create a foreign key. Select an edge to rename it or configure cardinality and referential actions. **Auto layout** arranges connected tables left-to-right and fits the viewport.

The bottom panel shows live SQL, validation results, and statistics. Changing the engine regenerates SQL immediately. Export supports SQL, complete JSON backup, Markdown, Mermaid, and CSV. Import `.schemacraft.json` files from the dashboard; duplicate IDs create a new independent project.

Autosave runs after meaningful edits. `Ctrl/Cmd+S` requests an immediate save, `Ctrl/Cmd+Z` and `Ctrl/Cmd+Shift+Z` navigate history, `Delete` removes a selected table or edge after safeguards, and `Escape` clears selection.
