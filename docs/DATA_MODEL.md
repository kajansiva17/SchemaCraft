# Data model

`DatabaseProject` is the persistence aggregate and currently uses `formatVersion: 1`. It contains metadata, engine, tables, relationships, diagram notes, viewport, snapshots, and timestamps.

Tables own columns, primary/unique/check constraints, ordered indexes, visual position, description, and color. Relationships store source and target table IDs plus ordered column ID arrays, cardinality, names, and update/delete actions. The current UI creates single-column foreign keys; the model and generator retain ordered arrays for composite keys.

Primary keys are canonical constraints. Visual PK indicators are derived from them. Deleting a table removes dependent relationships; deleting a column removes dependent constraints, indexes, and relationships. Project duplication remaps every project, table, column, constraint, index, and relationship ID.
