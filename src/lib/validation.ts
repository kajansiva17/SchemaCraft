import type { DatabaseProject, ValidationIssue } from '../types';
export function validateProject(p: DatabaseProject): ValidationIssue[] {
  const out: ValidationIssue[] = [];
  const push = (x: Omit<ValidationIssue, 'id'>) =>
    out.push({ ...x, id: `${x.ruleId}-${out.length}` });
  const names = new Set<string>();
  for (const t of p.tables) {
    const tn = `${t.namespace ?? ''}.${t.name}`.toLowerCase();
    if (!t.name.trim())
      push({
        ruleId: 'TABLE_NAME',
        severity: 'error',
        message: 'A table has no name.',
        suggestion: 'Give the table a unique name.',
        tableId: t.id,
      });
    if (names.has(tn))
      push({
        ruleId: 'DUPLICATE_TABLE',
        severity: 'error',
        message: `Duplicate table name: ${t.name}`,
        suggestion: 'Rename one table.',
        tableId: t.id,
      });
    names.add(tn);
    if (!t.columns.length)
      push({
        ruleId: 'EMPTY_TABLE',
        severity: 'error',
        message: `${t.name} has no columns.`,
        suggestion: 'Add at least one column.',
        tableId: t.id,
      });
    if (!t.constraints.some((c) => c.type === 'primary'))
      push({
        ruleId: 'NO_PRIMARY_KEY',
        severity: 'warning',
        message: `${t.name} has no primary key.`,
        suggestion: 'Add a stable primary key.',
        tableId: t.id,
      });
    const cn = new Set<string>();
    for (const c of t.columns) {
      if (!c.name.trim())
        push({
          ruleId: 'COLUMN_NAME',
          severity: 'error',
          message: `${t.name} contains an unnamed column.`,
          suggestion: 'Name the column.',
          tableId: t.id,
          columnId: c.id,
        });
      if (cn.has(c.name.toLowerCase()))
        push({
          ruleId: 'DUPLICATE_COLUMN',
          severity: 'error',
          message: `Duplicate column ${t.name}.${c.name}.`,
          suggestion: 'Rename the column.',
          tableId: t.id,
          columnId: c.id,
        });
      cn.add(c.name.toLowerCase());
      if ((c.dataType === 'VARCHAR' || c.dataType === 'CHAR') && (!c.length || c.length < 1))
        push({
          ruleId: 'TYPE_LENGTH',
          severity: 'warning',
          message: `${t.name}.${c.name} has no length.`,
          suggestion: 'Set a length such as 255.',
          tableId: t.id,
          columnId: c.id,
        });
    }
  }
  for (const r of p.relationships) {
    const s = p.tables.find((t) => t.id === r.sourceTableId),
      t = p.tables.find((t) => t.id === r.targetTableId);
    if (
      !s ||
      !t ||
      r.sourceColumnIds.some((id) => !s.columns.some((c) => c.id === id)) ||
      r.targetColumnIds.some((id) => !t.columns.some((c) => c.id === id))
    )
      push({
        ruleId: 'BROKEN_RELATIONSHIP',
        severity: 'error',
        message: `Relationship ${r.name} has a missing reference.`,
        suggestion: 'Repair or remove the relationship.',
      });
    if (r.sourceColumnIds.length !== r.targetColumnIds.length)
      push({
        ruleId: 'COMPOSITE_COUNT',
        severity: 'error',
        message: `Relationship ${r.name} has mismatched column counts.`,
        suggestion: 'Pair the same number of columns.',
      });
  }
  return out;
}
