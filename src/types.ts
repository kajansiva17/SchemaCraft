export type DatabaseEngine = 'postgresql' | 'mysql' | 'sqlite' | 'sqlserver';
export type DataType =
  | 'SMALLINT'
  | 'INTEGER'
  | 'BIGINT'
  | 'DECIMAL'
  | 'NUMERIC'
  | 'FLOAT'
  | 'DOUBLE'
  | 'VARCHAR'
  | 'CHAR'
  | 'TEXT'
  | 'BOOLEAN'
  | 'DATE'
  | 'TIME'
  | 'DATETIME'
  | 'TIMESTAMP'
  | 'UUID'
  | 'JSON'
  | 'JSONB'
  | 'BINARY'
  | 'VARBINARY'
  | 'BLOB'
  | 'BYTEA';
export type ReferentialAction = 'CASCADE' | 'SET NULL' | 'SET DEFAULT' | 'RESTRICT' | 'NO ACTION';
export interface Column {
  id: string;
  name: string;
  dataType: DataType;
  length?: number;
  precision?: number;
  scale?: number;
  nullable: boolean;
  autoIncrement: boolean;
  unique?: boolean;
  defaultValue?: string;
  description?: string;
  check?: string;
}
export interface Constraint {
  id: string;
  name?: string;
  type: 'primary' | 'unique' | 'check';
  columnIds: string[];
  expression?: string;
}
export interface DatabaseIndex {
  id: string;
  name: string;
  columnIds: string[];
  unique: boolean;
}
export interface DatabaseTable {
  id: string;
  name: string;
  namespace?: string;
  description?: string;
  color: string;
  columns: Column[];
  constraints: Constraint[];
  indexes: DatabaseIndex[];
  position: { x: number; y: number };
  collapsed?: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface Relationship {
  id: string;
  name: string;
  sourceTableId: string;
  sourceColumnIds: string[];
  targetTableId: string;
  targetColumnIds: string[];
  type: 'one-to-one' | 'one-to-many';
  onDelete: ReferentialAction;
  onUpdate: ReferentialAction;
}
export interface DiagramNote {
  id: string;
  title: string;
  content: string;
  color: string;
  position: { x: number; y: number };
}
export interface Snapshot {
  id: string;
  name: string;
  createdAt: string;
  project: Omit<DatabaseProject, 'snapshots'>;
}
export interface DatabaseProject {
  formatVersion: 1;
  id: string;
  name: string;
  description: string;
  engine: DatabaseEngine;
  tables: DatabaseTable[];
  relationships: Relationship[];
  notes: DiagramNote[];
  viewport: { x: number; y: number; zoom: number };
  snapshots: Snapshot[];
  createdAt: string;
  updatedAt: string;
}
export interface ValidationIssue {
  id: string;
  ruleId: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  suggestion: string;
  tableId?: string;
  columnId?: string;
}
export const engines: Record<DatabaseEngine, string> = {
  postgresql: 'PostgreSQL',
  mysql: 'MySQL',
  sqlite: 'SQLite',
  sqlserver: 'SQL Server',
};
export const dataTypes: DataType[] = [
  'SMALLINT',
  'INTEGER',
  'BIGINT',
  'DECIMAL',
  'NUMERIC',
  'FLOAT',
  'DOUBLE',
  'VARCHAR',
  'CHAR',
  'TEXT',
  'BOOLEAN',
  'DATE',
  'TIME',
  'DATETIME',
  'TIMESTAMP',
  'UUID',
  'JSON',
  'JSONB',
  'BINARY',
  'VARBINARY',
  'BLOB',
  'BYTEA',
];
