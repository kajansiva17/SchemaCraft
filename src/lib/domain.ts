import type {
  Column,
  Constraint,
  DatabaseEngine,
  DatabaseProject,
  DatabaseTable,
  Relationship,
} from '../types';
export const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
export const createColumn = (name = 'id', dataType: Column['dataType'] = 'INTEGER'): Column => ({
  id: uid(),
  name,
  dataType,
  nullable: name !== 'id',
  autoIncrement: name === 'id',
});
export const createTable = (name: string, position = { x: 80, y: 80 }): DatabaseTable => {
  const id = createColumn();
  return {
    id: uid(),
    name,
    description: '',
    color: '#6366f1',
    columns: [id],
    constraints: [{ id: uid(), type: 'primary', columnIds: [id.id] }],
    indexes: [],
    position,
    createdAt: now(),
    updatedAt: now(),
  };
};
export const createProject = (
  name: string,
  engine: DatabaseEngine = 'postgresql',
  description = '',
): DatabaseProject => ({
  formatVersion: 1,
  id: uid(),
  name,
  description,
  engine,
  tables: [],
  relationships: [],
  notes: [],
  snapshots: [],
  viewport: { x: 0, y: 0, zoom: 1 },
  createdAt: now(),
  updatedAt: now(),
});
export const cloneProject = (p: DatabaseProject): DatabaseProject => {
  const copy = structuredClone(p);
  const tableMap = new Map<string, string>();
  const colMap = new Map<string, string>();
  copy.id = uid();
  copy.name = `${p.name} copy`;
  copy.createdAt = copy.updatedAt = now();
  copy.snapshots = [];
  copy.tables.forEach((t) => {
    const old = t.id;
    t.id = uid();
    tableMap.set(old, t.id);
    t.columns.forEach((c) => {
      const oc = c.id;
      c.id = uid();
      colMap.set(oc, c.id);
    });
    t.constraints.forEach((c) => {
      c.id = uid();
      c.columnIds = c.columnIds.map((x) => colMap.get(x) ?? x);
    });
    t.indexes.forEach((i) => {
      i.id = uid();
      i.columnIds = i.columnIds.map((x) => colMap.get(x) ?? x);
    });
  });
  copy.relationships.forEach((r) => {
    r.id = uid();
    r.sourceTableId = tableMap.get(r.sourceTableId)!;
    r.targetTableId = tableMap.get(r.targetTableId)!;
    r.sourceColumnIds = r.sourceColumnIds.map((x) => colMap.get(x)!);
    r.targetColumnIds = r.targetColumnIds.map((x) => colMap.get(x)!);
  });
  return copy;
};
export const addColumn = (t: DatabaseTable, name = 'new_column'): DatabaseTable => ({
  ...t,
  columns: [...t.columns, createColumn(name, 'VARCHAR')],
  updatedAt: now(),
});
export const touch = (p: DatabaseProject): DatabaseProject => ({ ...p, updatedAt: now() });
export const deleteColumn = (
  p: DatabaseProject,
  tableId: string,
  columnId: string,
): DatabaseProject =>
  touch({
    ...p,
    tables: p.tables.map((t) =>
      t.id !== tableId
        ? t
        : {
            ...t,
            columns: t.columns.filter((c) => c.id !== columnId),
            constraints: t.constraints
              .map((c) => ({ ...c, columnIds: c.columnIds.filter((x) => x !== columnId) }))
              .filter((c) => c.type === 'check' || c.columnIds.length),
            indexes: t.indexes
              .map((i) => ({ ...i, columnIds: i.columnIds.filter((x) => x !== columnId) }))
              .filter((i) => i.columnIds.length),
          },
    ),
    relationships: p.relationships.filter(
      (r) => !r.sourceColumnIds.includes(columnId) && !r.targetColumnIds.includes(columnId),
    ),
  });
export const deleteTable = (p: DatabaseProject, tableId: string) =>
  touch({
    ...p,
    tables: p.tables.filter((t) => t.id !== tableId),
    relationships: p.relationships.filter(
      (r) => r.sourceTableId !== tableId && r.targetTableId !== tableId,
    ),
  });
export const setPrimary = (t: DatabaseTable, columnId: string, active: boolean): DatabaseTable => {
  const pk = t.constraints.find((c) => c.type === 'primary');
  const constraints = t.constraints.filter((c) => c.type !== 'primary');
  const ids = new Set(pk?.columnIds ?? []);
  if (active) ids.add(columnId);
  else ids.delete(columnId);
  if (ids.size)
    constraints.push({
      ...pk,
      id: pk?.id ?? uid(),
      type: 'primary',
      columnIds: [...ids],
    } as Constraint);
  return {
    ...t,
    columns: t.columns.map((c) =>
      c.id === columnId ? { ...c, nullable: active ? false : c.nullable } : c,
    ),
    constraints,
  };
};
export const createRelationship = (
  source: DatabaseTable,
  sourceColumnId: string,
  target: DatabaseTable,
  targetColumnId: string,
): Relationship => ({
  id: uid(),
  name: `fk_${source.name}_${target.name}`,
  sourceTableId: source.id,
  sourceColumnIds: [sourceColumnId],
  targetTableId: target.id,
  targetColumnIds: [targetColumnId],
  type: 'one-to-many',
  onDelete: 'NO ACTION',
  onUpdate: 'NO ACTION',
});
