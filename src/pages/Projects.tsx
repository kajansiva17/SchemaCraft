import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  Download,
  Grid2X2,
  List,
  MoreVertical,
  Plus,
  Search,
  Settings,
  Upload,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Logo, ThemeButton } from '../components/Nav';
import { useAppStore } from '../store';
import { engines, type DatabaseEngine, type DatabaseProject } from '../types';
import { fromTemplate, templateNames } from '../lib/templates';

export function Projects() {
  const { projects, ready, create: make, delete: del, duplicate, importProject } = useAppStore();
  const nav = useNavigate();
  const [query, setQuery] = useState('');
  const [engine, setEngine] = useState('all');
  const [sort, setSort] = useState('updated');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [open, setOpen] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const shown = useMemo(
    () =>
      projects
        .filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) &&
            (engine === 'all' || p.engine === engine),
        )
        .sort((a, b) =>
          sort === 'name'
            ? a.name.localeCompare(b.name)
            : sort === 'created'
              ? b.createdAt.localeCompare(a.createdAt)
              : b.updatedAt.localeCompare(a.updatedAt),
        ),
    [projects, query, engine, sort],
  );
  const tables = projects.reduce((n, p) => n + p.tables.length, 0);
  const rels = projects.reduce((n, p) => n + p.relationships.length, 0);
  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      if (f.size > 5_000_000) throw new Error('File is larger than 5 MB');
      const p = JSON.parse(await f.text()) as DatabaseProject;
      if (p.formatVersion !== 1 || !Array.isArray(p.tables) || !Array.isArray(p.relationships))
        throw new Error('Not a supported SchemaCraft project');
      const n = await importProject(p);
      toast.success('Project imported');
      nav(`/editor/${n.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Import failed');
    }
    e.target.value = '';
  };
  return (
    <div className="app-page">
      <header className="app-header">
        <Logo />
        <div className="header-search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects..."
          />
        </div>
        <Link className="icon-btn" to="/settings" aria-label="Settings">
          <Settings />
        </Link>
        <ThemeButton />
        <button className="button" onClick={() => file.current?.click()}>
          <Upload /> Import
        </button>
        <button className="button primary" onClick={() => setOpen(true)}>
          <Plus /> New project
        </button>
        <input ref={file} hidden type="file" accept=".json,.schemacraft.json" onChange={onImport} />
      </header>
      <main className="dashboard">
        <div className="page-title">
          <div>
            <p className="eyebrow">Local workspace</p>
            <h1>Your database projects</h1>
            <p>Design, document, and export schemas. Everything saves in this browser.</p>
          </div>
        </div>
        <div className="stats">
          <Stat label="Total projects" value={projects.length} />
          <Stat label="Database tables" value={tables} />
          <Stat label="Relationships" value={rels} />
          <Stat
            label="Modified this week"
            value={projects.filter((p) => Date.now() - Date.parse(p.updatedAt) < 604800000).length}
          />
        </div>
        <div className="project-tools">
          <div>
            <select value={engine} onChange={(e) => setEngine(e.target.value)}>
              <option value="all">All engines</option>
              {Object.entries(engines).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="updated">Recently modified</option>
              <option value="created">Recently created</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
          <div className="segmented">
            <button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}>
              <Grid2X2 />
            </button>
            <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>
              <List />
            </button>
          </div>
        </div>
        {!ready ? (
          <div className="empty">Loading local projects…</div>
        ) : shown.length ? (
          <div className={`project-${view}`}>
            {shown.map((p) => (
              <ProjectCard
                key={p.id}
                p={p}
                onOpen={() => nav(`/editor/${p.id}`)}
                onDuplicate={async () => {
                  const n = await duplicate(p);
                  toast.success('Independent copy created');
                  nav(`/editor/${n.id}`);
                }}
                onDelete={async () => {
                  if (confirm(`Delete “${p.name}”? This cannot be undone.`)) {
                    await del(p.id);
                    toast.success('Project deleted');
                  }
                }}
              />
            ))}
          </div>
        ) : (
          <div className="empty">
            <span>
              <Grid2X2 />
            </span>
            <h2>{query ? 'No matching projects' : 'Your canvas is waiting'}</h2>
            <p>
              {query
                ? 'Try another search or filter.'
                : 'Create a blank project or begin with a production-inspired template.'}
            </p>
            <button className="button primary" onClick={() => setOpen(true)}>
              <Plus /> Create project
            </button>
            <Link className="button" to="/templates">
              Browse templates
            </Link>
          </div>
        )}
      </main>
      {open && (
        <NewProject
          onClose={() => setOpen(false)}
          onCreate={async (n, e, d, t) => {
            const p = t ? fromTemplate(t, e) : await make(n, e, d);
            if (t) {
              p.name = n;
              p.description = d;
              await importProject(p);
            }
            setOpen(false);
            nav(`/editor/${p.id}`);
          }}
        />
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat">
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

function ProjectCard({
  p,
  onOpen,
  onDuplicate,
  onDelete,
}: {
  p: DatabaseProject;
  onOpen: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' }),
    );
    a.download = `${p.name.replace(/\W+/g, '-').toLowerCase()}.schemacraft.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <article className="project-card">
      <div className="project-preview">
        {p.tables.slice(0, 6).map((t, i) => (
          <i
            key={t.id}
            style={{
              left: `${12 + (i % 3) * 29}%`,
              top: `${18 + Math.floor(i / 3) * 38}%`,
              borderColor: t.color,
            }}
          />
        ))}
        <span>{engines[p.engine]}</span>
      </div>
      <div className="project-content">
        <div className="card-head">
          <div>
            <h3>{p.name}</h3>
            <p>{p.description || 'No project description'}</p>
          </div>
          <button className="icon-btn">
            <MoreVertical />
          </button>
        </div>
        <div className="project-meta">
          <span>{p.tables.length} tables</span>
          <span>{p.relationships.length} relationships</span>
          <span>Updated {new Date(p.updatedAt).toLocaleDateString()}</span>
        </div>
        <div className="card-actions">
          <button className="button primary" onClick={onOpen}>
            Open project
          </button>
          <button className="icon-btn" title="Duplicate" onClick={onDuplicate}>
            <Plus />
          </button>
          <button className="icon-btn" title="Export JSON" onClick={download}>
            <Download />
          </button>
          <button className="text-danger" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

function NewProject({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (n: string, e: DatabaseEngine, d: string, t: string) => void;
}) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [engine, setEngine] = useState<DatabaseEngine>('postgresql');
  const [template, setTemplate] = useState('');
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onCreate(name.trim(), engine, desc, template);
        }}
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">New workspace</span>
            <h2>Create database project</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <label>
          Project name
          <input
            autoFocus
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Inventory platform"
          />
        </label>
        <label>
          Description
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="What does this database model?"
          />
        </label>
        <div className="form-row">
          <label>
            Database engine
            <select value={engine} onChange={(e) => setEngine(e.target.value as DatabaseEngine)}>
              {Object.entries(engines).map(([k, v]) => (
                <option value={k} key={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Starter template
            <select value={template} onChange={(e) => setTemplate(e.target.value)}>
              <option value="">Blank canvas</option>
              {templateNames.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="modal-actions">
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button primary" disabled={!name.trim()}>
            Create project
          </button>
        </div>
      </form>
    </div>
  );
}
