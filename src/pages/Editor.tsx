import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  type Connection,
  type Edge,
  type Node,
  Panel,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import {
  ArrowLeft,
  ChevronDown,
  Code2,
  Download,
  FileJson,
  Focus,
  History,
  Keyboard,
  LayoutDashboard,
  ListTree,
  Maximize2,
  Menu,
  Plus,
  Redo2,
  Save,
  Search,
  ShieldCheck,
  Table2,
  Undo2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Logo, ThemeButton } from '../components/Nav';
import { useAppStore } from '../store';
import type { Column, DatabaseProject, DatabaseTable, Relationship } from '../types';
import { dataTypes, engines } from '../types';
import {
  addColumn,
  createRelationship,
  createTable,
  deleteColumn,
  deleteTable,
  setPrimary,
} from '../lib/domain';
import { generateSQL, escapeCsv } from '../lib/sql';
import { validateProject } from '../lib/validation';

type TableNode = Node<{ table: DatabaseTable; selectedId?: string }>;
const TableNodeView = memo(
  ({ data, selected }: { data: TableNode['data']; selected?: boolean }) => {
    const pk = new Set(data.table.constraints.find((c) => c.type === 'primary')?.columnIds ?? []);
    return (
      <div
        className={`db-node ${selected ? 'selected' : ''}`}
        style={{ '--table-color': data.table.color } as React.CSSProperties}
      >
        <div className="db-node-head">
          <Table2 />
          <strong title={data.table.name}>{data.table.name}</strong>
          <span>{data.table.columns.length}</span>
        </div>
        {!data.table.collapsed && (
          <div className="db-columns">
            {data.table.columns.map((c) => (
              <div className="db-column" key={c.id}>
                <Handle type="target" position={Position.Left} id={c.id} />
                <span className={pk.has(c.id) ? 'key' : ''}>
                  {pk.has(c.id) ? 'PK' : c.unique ? 'UQ' : '·'}
                </span>
                <b title={c.name}>{c.name}</b>
                <em>
                  {c.dataType}
                  {c.length ? `(${c.length})` : ''}
                </em>
                <Handle type="source" position={Position.Right} id={c.id} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  },
);
const nodeTypes = { table: TableNodeView };

export function Editor() {
  return (
    <ReactFlowProvider>
      <EditorInner />
    </ReactFlowProvider>
  );
}
function EditorInner() {
  const { projectId } = useParams();
  const nav = useNavigate();
  const { projects, ready, upsert, saveState } = useAppStore();
  const project = projects.find((p) => p.id === projectId);
  const [draft, setDraft] = useState<DatabaseProject | null>(null);
  const [selected, setSelected] = useState<{
    type: 'table' | 'relationship' | 'note';
    id: string;
  } | null>(null);
  const [bottom, setBottom] = useState<'sql' | 'validation' | 'stats'>('sql');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [bottomOpen, setBottomOpen] = useState(true);
  const [history, setHistory] = useState<DatabaseProject[]>([]);
  const [future, setFuture] = useState<DatabaseProject[]>([]);
  const [shortcuts, setShortcuts] = useState(false);
  const rf = useReactFlow();
  const canvasRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (project && !draft) setDraft(structuredClone(project));
  }, [project, draft]);
  const commit = useCallback(
    (next: DatabaseProject, record = true) => {
      if (!draft) return;
      if (record) {
        setHistory((h) => [...h.slice(-39), structuredClone(draft)]);
        setFuture([]);
      }
      setDraft(next);
      upsert(next);
    },
    [draft, upsert],
  );
  const undo = useCallback(() => {
    const prev = history.at(-1);
    if (!prev || !draft) return;
    setFuture((f) => [structuredClone(draft), ...f]);
    setHistory((h) => h.slice(0, -1));
    setDraft(prev);
    upsert(prev);
  }, [history, draft, upsert]);
  const redo = useCallback(() => {
    const next = future[0];
    if (!next || !draft) return;
    setHistory((h) => [...h, structuredClone(draft)]);
    setFuture((f) => f.slice(1));
    setDraft(next);
    upsert(next);
  }, [future, draft, upsert]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (draft) upsert(draft);
        toast.success('Project saved');
      }
      if (e.key === 'Escape') setSelected(null);
      if (e.key === 'Delete' && selected && draft) {
        if (selected.type === 'table' && confirm('Delete selected table and its relationships?'))
          commit(deleteTable(draft, selected.id));
        if (selected.type === 'relationship' && confirm('Delete selected relationship?'))
          commit({
            ...draft,
            relationships: draft.relationships.filter((r) => r.id !== selected.id),
          });
        setSelected(null);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [commit, draft, redo, selected, undo, upsert]);
  if (!ready || !draft)
    return (
      <div className="center-screen">
        {ready ? 'Project not found' : 'Opening project…'}
        {ready && (
          <button className="button" onClick={() => nav('/projects')}>
            Back to projects
          </button>
        )}
      </div>
    );
  const issues = validateProject(draft);
  const sql = generateSQL(draft);
  const nodes: TableNode[] = draft.tables.map((t) => ({
    id: t.id,
    type: 'table',
    position: t.position,
    data: { table: t },
    selected: selected?.type === 'table' && selected.id === t.id,
  }));
  const edges: Edge[] = draft.relationships.map((r) => ({
    id: r.id,
    source: r.sourceTableId,
    target: r.targetTableId,
    sourceHandle: r.sourceColumnIds[0],
    targetHandle: r.targetColumnIds[0],
    label: r.name,
    type: 'smoothstep',
    animated: selected?.type === 'relationship' && selected.id === r.id,
    style: {
      stroke: selected?.id === r.id ? '#818cf8' : '#64748b',
      strokeWidth: selected?.id === r.id ? 2.5 : 1.5,
    },
    labelStyle: { fill: 'var(--text-2)', fontSize: 10 },
  }));
  const updateTable = (id: string, fn: (t: DatabaseTable) => DatabaseTable) =>
    commit({ ...draft, tables: draft.tables.map((t) => (t.id === id ? fn(t) : t)) });
  const addTableNow = () => {
    const name = prompt('Table name', 'new_table')?.trim();
    if (!name) return;
    if (draft.tables.some((t) => t.name.toLowerCase() === name.toLowerCase()))
      return toast.error('Table names must be unique');
    const t = createTable(name, {
      x: 120 + draft.tables.length * 30,
      y: 100 + draft.tables.length * 24,
    });
    commit({ ...draft, tables: [...draft.tables, t] });
    setSelected({ type: 'table', id: t.id });
    setTimeout(() => rf.fitView({ nodes: [{ id: t.id }], duration: 500, padding: 0.4 }), 50);
  };
  const onConnect = (c: Connection) => {
    if (!c.source || !c.target || !c.sourceHandle || !c.targetHandle) return;
    const s = draft.tables.find((t) => t.id === c.source),
      t = draft.tables.find((t) => t.id === c.target);
    if (!s || !t) return;
    const r = createRelationship(s, c.sourceHandle, t, c.targetHandle);
    if (
      draft.relationships.some(
        (x) =>
          x.sourceTableId === r.sourceTableId &&
          x.targetTableId === r.targetTableId &&
          x.sourceColumnIds[0] === r.sourceColumnIds[0] &&
          x.targetColumnIds[0] === r.targetColumnIds[0],
      )
    )
      return toast.warning('That relationship already exists');
    commit({ ...draft, relationships: [...draft.relationships, r] });
    toast.success('Relationship created');
  };
  const autoLayout = () => {
    const g = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: 'LR', ranksep: 100, nodesep: 55 });
    draft.tables.forEach((t) =>
      g.setNode(t.id, { width: 260, height: 70 + t.columns.length * 30 }),
    );
    draft.relationships.forEach((r) => g.setEdge(r.sourceTableId, r.targetTableId));
    dagre.layout(g);
    commit({
      ...draft,
      tables: draft.tables.map((t) => {
        const p = g.node(t.id);
        return { ...t, position: { x: p.x - p.width / 2, y: p.y - p.height / 2 } };
      }),
    });
    setTimeout(() => rf.fitView({ duration: 500, padding: 0.2 }), 50);
  };
  const download = (content: string, ext: string, type = 'text/plain') => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = `${draft.name.replace(/\W+/g, '-').toLowerCase()}.${ext}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="editor-shell">
      <header className="editor-toolbar">
        <button className="icon-btn" onClick={() => nav('/projects')} title="Projects">
          <ArrowLeft />
        </button>
        <Logo />
        <span className="toolbar-divider" />
        <input
          className="project-name"
          value={draft.name}
          onChange={(e) => {
            const n = { ...draft, name: e.target.value };
            setDraft(n);
          }}
          onBlur={() => upsert(draft)}
        />
        <select
          value={draft.engine}
          onChange={(e) =>
            commit({ ...draft, engine: e.target.value as DatabaseProject['engine'] })
          }
        >
          {Object.entries(engines).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <span className={`save-state ${saveState}`}>
          <Save />
          {saveState === 'saving'
            ? 'Saving…'
            : saveState === 'error'
              ? 'Save failed'
              : 'All changes saved'}
        </span>
        <div className="toolbar-spacer" />
        <button className="icon-btn" disabled={!history.length} onClick={undo} title="Undo">
          <Undo2 />
        </button>
        <button className="icon-btn" disabled={!future.length} onClick={redo} title="Redo">
          <Redo2 />
        </button>
        <button className="button primary compact" onClick={addTableNow}>
          <Plus /> Table
        </button>
        <button className="button compact" onClick={autoLayout}>
          <LayoutDashboard /> Auto layout
        </button>
        <button
          className="button compact"
          onClick={() => {
            setBottom('validation');
            setBottomOpen(true);
          }}
        >
          <ShieldCheck /> Validate{' '}
          <span className={issues.some((x) => x.severity === 'error') ? 'badge error' : 'badge'}>
            {issues.length}
          </span>
        </button>
        <ExportMenu project={draft} sql={sql} download={download} />
        <ThemeButton />
        <button
          className="icon-btn"
          onClick={() => canvasRef.current?.requestFullscreen()}
          title="Focus mode"
        >
          <Maximize2 />
        </button>
        <button className="icon-btn" onClick={() => setShortcuts(true)} title="Keyboard shortcuts">
          <Keyboard />
        </button>
      </header>
      <div
        className={`editor-body ${leftOpen ? '' : 'no-left'} ${rightOpen ? '' : 'no-right'} ${bottomOpen ? '' : 'no-bottom'}`}
      >
        <aside className="schema-sidebar">
          <div className="panel-title">
            <span>
              <ListTree /> Schema
            </span>
            <button className="icon-btn" onClick={() => setLeftOpen(false)}>
              <X />
            </button>
          </div>
          <div className="panel-search">
            <Search />
            <input placeholder="Search tables…" />
          </div>
          <button className="sidebar-add" onClick={addTableNow}>
            <Plus /> Add table
          </button>
          <div className="table-list">
            {draft.tables.map((t) => (
              <button
                className={selected?.id === t.id ? 'active' : ''}
                key={t.id}
                onClick={() => {
                  setSelected({ type: 'table', id: t.id });
                  rf.fitView({ nodes: [{ id: t.id }], duration: 400, padding: 0.7 });
                }}
              >
                <i style={{ background: t.color }} />
                <span>
                  <b>{t.name}</b>
                  <small>
                    {t.columns.length} columns ·{' '}
                    {
                      draft.relationships.filter(
                        (r) => r.sourceTableId === t.id || r.targetTableId === t.id,
                      ).length
                    }{' '}
                    relations
                  </small>
                </span>
                <ChevronDown />
              </button>
            ))}
          </div>
          <div className="sidebar-summary">
            <b>{draft.tables.length}</b> tables <b>{draft.relationships.length}</b> relationships
          </div>
        </aside>
        <main className="canvas-wrap" ref={canvasRef}>
          {!leftOpen && (
            <button className="panel-toggle left" onClick={() => setLeftOpen(true)}>
              <Menu />
            </button>
          )}
          {!rightOpen && (
            <button className="panel-toggle right" onClick={() => setRightOpen(true)}>
              <Focus />
            </button>
          )}
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            onConnect={onConnect}
            snapToGrid
            snapGrid={[16, 16]}
            selectionOnDrag
            panOnScroll
            onNodeClick={(_, n) => setSelected({ type: 'table', id: n.id })}
            onEdgeClick={(_, e) => setSelected({ type: 'relationship', id: e.id })}
            onPaneClick={() => setSelected(null)}
            onNodeDragStop={(_, n) => {
              commit({
                ...draft,
                tables: draft.tables.map((t) =>
                  t.id === n.id ? { ...t, position: n.position } : t,
                ),
              });
            }}
            colorMode="system"
          >
            <Background gap={16} size={1} />
            <Controls />
            <MiniMap
              pannable
              zoomable
              nodeColor={(n) => draft.tables.find((t) => t.id === n.id)?.color ?? '#6366f1'}
            />
            <Panel position="bottom-right" className="legend">
              <span>
                <i className="solid" /> one
              </span>
              <span>
                <i className="fork" /> many
              </span>
            </Panel>
          </ReactFlow>
        </main>
        <aside className="inspector">
          <div className="panel-title">
            <span>Properties</span>
            <button className="icon-btn" onClick={() => setRightOpen(false)}>
              <X />
            </button>
          </div>
          {selected?.type === 'table' ? (
            <TableInspector
              table={draft.tables.find((t) => t.id === selected.id)!}
              project={draft}
              update={(fn) => updateTable(selected.id, fn)}
              commit={commit}
              onDelete={() => {
                if (confirm('Delete this table and all connected relationships?')) {
                  commit(deleteTable(draft, selected.id));
                  setSelected(null);
                }
              }}
            />
          ) : selected?.type === 'relationship' ? (
            <RelationshipInspector
              relationship={draft.relationships.find((r) => r.id === selected.id)!}
              project={draft}
              update={(r) =>
                commit({
                  ...draft,
                  relationships: draft.relationships.map((x) => (x.id === r.id ? r : x)),
                })
              }
              onDelete={() => {
                commit({
                  ...draft,
                  relationships: draft.relationships.filter((x) => x.id !== selected.id),
                });
                setSelected(null);
              }}
            />
          ) : (
            <ProjectInspector project={draft} issues={issues.length} />
          )}
        </aside>
        <section className="bottom-panel">
          <div className="bottom-tabs">
            <button className={bottom === 'sql' ? 'active' : ''} onClick={() => setBottom('sql')}>
              <Code2 /> Generated SQL
            </button>
            <button
              className={bottom === 'validation' ? 'active' : ''}
              onClick={() => setBottom('validation')}
            >
              <ShieldCheck /> Validation <span>{issues.length}</span>
            </button>
            <button
              className={bottom === 'stats' ? 'active' : ''}
              onClick={() => setBottom('stats')}
            >
              <History /> Statistics
            </button>
            <div />
            <button className="icon-btn" onClick={() => setBottomOpen(false)}>
              <X />
            </button>
          </div>
          {bottom === 'sql' ? (
            <div className="sql-view">
              <div className="code-actions">
                <span>
                  {engines[draft.engine]} DDL · {sql.split('\n').length} lines
                </span>
                <button
                  className="button compact"
                  onClick={() =>
                    navigator.clipboard.writeText(sql).then(() => toast.success('SQL copied'))
                  }
                >
                  Copy SQL
                </button>
                <button className="button compact" onClick={() => download(sql, 'sql')}>
                  Download
                </button>
              </div>
              <pre>{sql || '-- Add a table to generate SQL.'}</pre>
            </div>
          ) : bottom === 'validation' ? (
            <div className="issues">
              {issues.length ? (
                issues.map((i) => (
                  <button
                    key={i.id}
                    onClick={() => i.tableId && setSelected({ type: 'table', id: i.tableId })}
                  >
                    <i className={i.severity} />
                    <span>
                      <b>{i.message}</b>
                      <small>{i.suggestion}</small>
                    </span>
                  </button>
                ))
              ) : (
                <div className="success-state">
                  <ShieldCheck /> No validation issues. Your schema is ready to export.
                </div>
              )}
            </div>
          ) : (
            <Stats project={draft} issues={issues} />
          )}
        </section>
        {!bottomOpen && (
          <button className="bottom-toggle" onClick={() => setBottomOpen(true)}>
            <Code2 /> Open SQL & validation
          </button>
        )}
      </div>
      {shortcuts && <Shortcuts close={() => setShortcuts(false)} />}
    </div>
  );
}

function TableInspector({
  table,
  project,
  update,
  commit,
  onDelete,
}: {
  table: DatabaseTable;
  project: DatabaseProject;
  update: (f: (t: DatabaseTable) => DatabaseTable) => void;
  commit: (p: DatabaseProject) => void;
  onDelete: () => void;
}) {
  const pk = new Set(table.constraints.find((c) => c.type === 'primary')?.columnIds ?? []);
  return (
    <div className="inspector-content">
      <label>
        Table name
        <input
          value={table.name}
          onChange={(e) => update((t) => ({ ...t, name: e.target.value }))}
        />
      </label>
      <label>
        Description
        <textarea
          value={table.description ?? ''}
          onChange={(e) => update((t) => ({ ...t, description: e.target.value }))}
        />
      </label>
      <div className="color-row">
        <span>Table color</span>
        {['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#a855f7'].map((c) => (
          <button
            key={c}
            style={{ background: c }}
            className={table.color === c ? 'active' : ''}
            onClick={() => update((t) => ({ ...t, color: c }))}
          />
        ))}
      </div>
      <div className="section-title">
        <b>Columns</b>
        <button
          className="button compact"
          onClick={() => update((t) => addColumn(t, `column_${t.columns.length + 1}`))}
        >
          <Plus /> Add
        </button>
      </div>
      <div className="column-editor">
        {table.columns.map((c, i) => (
          <div className="column-card" key={c.id}>
            <div className="column-top">
              <span>{i + 1}</span>
              <input
                aria-label="Column name"
                value={c.name}
                onChange={(e) =>
                  update((t) => ({
                    ...t,
                    columns: t.columns.map((x) =>
                      x.id === c.id ? { ...x, name: e.target.value } : x,
                    ),
                  }))
                }
              />
              <button
                className="icon-btn danger"
                disabled={table.columns.length === 1}
                onClick={() => {
                  if (confirm(`Delete column “${c.name}” and dependent constraints?`))
                    commit(deleteColumn(project, table.id, c.id));
                }}
              >
                <X />
              </button>
            </div>
            <div className="column-fields">
              <select
                value={c.dataType}
                onChange={(e) =>
                  update((t) => ({
                    ...t,
                    columns: t.columns.map((x) =>
                      x.id === c.id ? { ...x, dataType: e.target.value as Column['dataType'] } : x,
                    ),
                  }))
                }
              >
                {dataTypes.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              {['VARCHAR', 'CHAR', 'BINARY', 'VARBINARY'].includes(c.dataType) && (
                <input
                  type="number"
                  min="1"
                  value={c.length ?? 255}
                  onChange={(e) =>
                    update((t) => ({
                      ...t,
                      columns: t.columns.map((x) =>
                        x.id === c.id ? { ...x, length: +e.target.value } : x,
                      ),
                    }))
                  }
                />
              )}
            </div>
            <div className="checks">
              <label>
                <input
                  type="checkbox"
                  checked={pk.has(c.id)}
                  onChange={(e) => update((t) => setPrimary(t, c.id, e.target.checked))}
                />{' '}
                PK
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={!c.nullable}
                  disabled={pk.has(c.id)}
                  onChange={(e) =>
                    update((t) => ({
                      ...t,
                      columns: t.columns.map((x) =>
                        x.id === c.id ? { ...x, nullable: !e.target.checked } : x,
                      ),
                    }))
                  }
                />{' '}
                Required
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={!!c.unique}
                  onChange={(e) =>
                    update((t) => ({
                      ...t,
                      columns: t.columns.map((x) =>
                        x.id === c.id ? { ...x, unique: e.target.checked } : x,
                      ),
                    }))
                  }
                />{' '}
                Unique
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={c.autoIncrement}
                  onChange={(e) =>
                    update((t) => ({
                      ...t,
                      columns: t.columns.map((x) =>
                        x.id === c.id ? { ...x, autoIncrement: e.target.checked } : x,
                      ),
                    }))
                  }
                />{' '}
                Identity
              </label>
            </div>
            <input
              placeholder="Default value (SQL expression)"
              value={c.defaultValue ?? ''}
              onChange={(e) =>
                update((t) => ({
                  ...t,
                  columns: t.columns.map((x) =>
                    x.id === c.id ? { ...x, defaultValue: e.target.value || undefined } : x,
                  ),
                }))
              }
            />
          </div>
        ))}
      </div>
      <div className="danger-zone">
        <b>Danger zone</b>
        <button className="button danger" onClick={onDelete}>
          Delete table
        </button>
      </div>
    </div>
  );
}
function RelationshipInspector({
  relationship: r,
  project,
  update,
  onDelete,
}: {
  relationship: Relationship;
  project: DatabaseProject;
  update: (r: Relationship) => void;
  onDelete: () => void;
}) {
  const s = project.tables.find((t) => t.id === r.sourceTableId),
    t = project.tables.find((t) => t.id === r.targetTableId);
  return (
    <div className="inspector-content">
      <div className="relation-summary">
        <b>{s?.name}</b>
        <span>many → one</span>
        <b>{t?.name}</b>
      </div>
      <label>
        Constraint name
        <input value={r.name} onChange={(e) => update({ ...r, name: e.target.value })} />
      </label>
      <label>
        Relationship type
        <select
          value={r.type}
          onChange={(e) => update({ ...r, type: e.target.value as Relationship['type'] })}
        >
          <option value="one-to-many">One to many</option>
          <option value="one-to-one">One to one</option>
        </select>
      </label>
      <label>
        ON DELETE
        <select
          value={r.onDelete}
          onChange={(e) => update({ ...r, onDelete: e.target.value as Relationship['onDelete'] })}
        >
          {['NO ACTION', 'CASCADE', 'RESTRICT', 'SET NULL', 'SET DEFAULT'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        ON UPDATE
        <select
          value={r.onUpdate}
          onChange={(e) => update({ ...r, onUpdate: e.target.value as Relationship['onUpdate'] })}
        >
          {['NO ACTION', 'CASCADE', 'RESTRICT', 'SET NULL', 'SET DEFAULT'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <button className="button danger full" onClick={onDelete}>
        Delete relationship
      </button>
    </div>
  );
}
function ProjectInspector({ project, issues }: { project: DatabaseProject; issues: number }) {
  const cols = project.tables.reduce((n, t) => n + t.columns.length, 0);
  return (
    <div className="inspector-content project-info">
      <div className="project-icon">
        <FileJson />
      </div>
      <h2>{project.name}</h2>
      <p>{project.description || 'Select a table or relationship to inspect and edit it.'}</p>
      <div className="info-grid">
        <span>
          <b>{project.tables.length}</b>Tables
        </span>
        <span>
          <b>{cols}</b>Columns
        </span>
        <span>
          <b>{project.relationships.length}</b>Relations
        </span>
        <span>
          <b>{issues}</b>Issues
        </span>
      </div>
      <div className="tip">
        <b>Canvas tips</b>
        <p>
          Drag from a column’s right handle to another column’s left handle to create a foreign key.
          Use Auto layout when the diagram gets busy.
        </p>
      </div>
    </div>
  );
}
function Stats({
  project,
  issues,
}: {
  project: DatabaseProject;
  issues: ReturnType<typeof validateProject>;
}) {
  const cols = project.tables.flatMap((t) => t.columns);
  return (
    <div className="stats-inline">
      <Stat n={project.tables.length} label="Tables" />
      <Stat n={cols.length} label="Columns" />
      <Stat n={project.relationships.length} label="Foreign keys" />
      <Stat n={project.tables.reduce((n, t) => n + t.indexes.length, 0)} label="Indexes" />
      <Stat n={cols.filter((c) => c.nullable).length} label="Nullable" />
      <Stat n={issues.filter((i) => i.severity === 'error').length} label="Errors" />
    </div>
  );
}
function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <b>{n}</b>
      <span>{label}</span>
    </div>
  );
}
function ExportMenu({
  project,
  sql,
  download,
}: {
  project: DatabaseProject;
  sql: string;
  download: (c: string, e: string, t?: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const markdown = () =>
    `# ${project.name}\n\n${project.description}\n\n${project.tables.map((t) => `## ${t.name}\n\n${t.description || ''}\n\n| Column | Type | Nullable |\n|---|---|---|\n${t.columns.map((c) => `| ${c.name} | ${c.dataType} | ${c.nullable ? 'Yes' : 'No'} |`).join('\n')}`).join('\n\n')}`;
  const mermaid = () =>
    `erDiagram\n${project.tables.map((t) => `  ${t.name} {\n${t.columns.map((c) => `    ${c.dataType} ${c.name}`).join('\n')}\n  }`).join('\n')}`;
  const csv = () =>
    [
      'Table,Column,Type,Nullable,Primary Key,Default,Description',
      ...project.tables.flatMap((t) => {
        const pk = new Set(t.constraints.find((c) => c.type === 'primary')?.columnIds ?? []);
        return t.columns.map((c) =>
          [t.name, c.name, c.dataType, c.nullable, pk.has(c.id), c.defaultValue, c.description]
            .map(escapeCsv)
            .join(','),
        );
      }),
    ].join('\n');
  return (
    <div className="export-wrap">
      <button className="button compact" onClick={() => setOpen((x) => !x)}>
        <Download /> Export
      </button>
      {open && (
        <div className="export-menu">
          <button onClick={() => download(sql, 'sql')}>
            SQL schema <small>Executable DDL</small>
          </button>
          <button
            onClick={() =>
              download(JSON.stringify(project, null, 2), 'schemacraft.json', 'application/json')
            }
          >
            Project JSON <small>Complete backup</small>
          </button>
          <button onClick={() => download(markdown(), 'md', 'text/markdown')}>
            Documentation <small>Markdown reference</small>
          </button>
          <button onClick={() => download(mermaid(), 'mmd')}>
            Mermaid ER <small>Portable diagram</small>
          </button>
          <button onClick={() => download(csv(), 'csv', 'text/csv')}>
            Data dictionary <small>CSV workbook</small>
          </button>
        </div>
      )}
    </div>
  );
}
function Shortcuts({ close }: { close: () => void }) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal small">
        <div className="modal-head">
          <h2>Keyboard shortcuts</h2>
          <button className="icon-btn" onClick={close}>
            ×
          </button>
        </div>
        {[
          ['Ctrl / Cmd + S', 'Save project'],
          ['Ctrl / Cmd + Z', 'Undo'],
          ['Ctrl / Cmd + Shift + Z', 'Redo'],
          ['Delete', 'Delete selection'],
          ['Escape', 'Clear selection'],
          ['Mouse wheel', 'Zoom canvas'],
          ['Space + drag', 'Pan canvas'],
        ].map((x) => (
          <div className="shortcut" key={x[0]}>
            <kbd>{x[0]}</kbd>
            <span>{x[1]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
