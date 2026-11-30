# SQL support

SchemaCraft generates `CREATE TABLE`, primary and unique constraints, check expressions, defaults, foreign keys, referential actions, and ordinary/unique indexes for PostgreSQL, MySQL, SQLite, and Microsoft SQL Server.

Identifier styles are double quotes, backticks, double quotes, and brackets respectively. Identity syntax maps to PostgreSQL identity, MySQL `AUTO_INCREMENT`, and SQL Server `IDENTITY`. SQLite uses affinities and embeds foreign keys. SQL Server maps strings to `NVARCHAR`, booleans to a binary-compatible logical type, UUID to `UNIQUEIDENTIFIER`, and JSON to `NVARCHAR(MAX)`.

User-provided default and check expressions are treated as explicit SQL fragments. They are displayed and exported, never executed. Vendor extensions, routines, triggers, views, partitions, collations, and specialized index types are outside the supported subset. Generated fixtures are unit-tested but have not been executed on live engine instances in this environment.
