import { Database, HardDrive, Keyboard, Shield, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Nav, ThemeButton } from '../components/Nav';
export function InfoPage({ kind }: { kind: 'docs' | 'settings' | 'about' | '404' }) {
  if (kind === '404')
    return (
      <div>
        <Nav />
        <main className="not-found">
          <b>404</b>
          <h1>That diagram wandered off.</h1>
          <p>The page does not exist, but your locally saved projects are untouched.</p>
          <Link className="button primary" to="/projects">
            Return to workspace
          </Link>
        </main>
      </div>
    );
  if (kind === 'settings')
    return (
      <div>
        <Nav />
        <main className="content-page narrow">
          <div className="page-title">
            <p className="eyebrow">Preferences</p>
            <h1>Settings</h1>
            <p>
              Interface settings are lightweight browser preferences and never alter schema data.
            </p>
          </div>
          <section className="settings-card">
            <div>
              <span>
                <ThemeButton />
              </span>
              <h3>Appearance</h3>
              <p>Switch between the light and dark interface themes.</p>
            </div>
            <div>
              <span>
                <HardDrive />
              </span>
              <h3>Local persistence</h3>
              <p>
                Projects autosave to IndexedDB. Export JSON backups before clearing browser data.
              </p>
            </div>
            <div>
              <span>
                <Shield />
              </span>
              <h3>Privacy</h3>
              <p>
                SchemaCraft has no account, analytics, database connection, or server-side project
                storage.
              </p>
            </div>
            <div className="danger-setting">
              <span>
                <Trash2 />
              </span>
              <h3>Clear project data</h3>
              <p>
                Use individual project deletion on the dashboard. Bulk deletion is intentionally not
                combined with preference reset.
              </p>
            </div>
          </section>
        </main>
      </div>
    );
  if (kind === 'about')
    return (
      <div>
        <Nav />
        <main className="content-page narrow">
          <div className="about-hero">
            <span>
              <Database />
            </span>
            <p className="eyebrow">SchemaCraft 1.0</p>
            <h1>Database design without the machinery.</h1>
            <p>
              A local-first visual modeling tool for developers, students, and architects who want a
              clean path from ideas to SQL.
            </p>
          </div>
          <section className="prose">
            <h2>Built for deliberate design</h2>
            <p>
              SchemaCraft combines interactive ER diagrams, stable internal identifiers,
              deterministic validation, and dialect-aware DDL generation. It models schemas; it
              never connects to or executes against a live database.
            </p>
            <h2>Privacy by architecture</h2>
            <p>
              Projects are stored in your browser with IndexedDB. No registration or network service
              is required after assets load. Browser storage is not permanent: export backups before
              clearing site data or changing profiles.
            </p>
            <h2>Open technology</h2>
            <p>
              React, TypeScript, Vite, React Flow, Zustand, Dexie, Dagre, and other maintained
              open-source tools power the workspace.
            </p>
          </section>
        </main>
      </div>
    );
  return (
    <div>
      <Nav />
      <main className="content-page docs-layout">
        <aside>
          <a href="#quick">Quick start</a>
          <a href="#model">Modeling</a>
          <a href="#relations">Relationships</a>
          <a href="#validation">Validation</a>
          <a href="#export">Export</a>
          <a href="#storage">Storage</a>
          <a href="#shortcuts">Shortcuts</a>
        </aside>
        <article className="prose">
          <p className="eyebrow">Documentation</p>
          <h1>SchemaCraft user guide</h1>
          <p>Everything you need to move from a blank canvas to a versioned, portable schema.</p>
          <h2 id="quick">Quick start</h2>
          <ol>
            <li>Open the workspace and create a project.</li>
            <li>Add tables from the top toolbar.</li>
            <li>Select a table to configure columns in the inspector.</li>
            <li>Drag between column handles to create relationships.</li>
            <li>Validate, review generated SQL, and export.</li>
          </ol>
          <h2 id="model">Modeling tables</h2>
          <p>
            Each table and column has a stable internal ID, so renaming does not break
            relationships. Primary keys are canonical constraints and automatically force their
            columns to be required. Use the table inspector to add columns, choose logical types,
            identity behavior, unique rules, and default expressions.
          </p>
          <h2 id="relations">Relationships</h2>
          <p>
            Drag from the right-side handle of a referencing column to the left-side handle of a
            candidate-key column. Select the edge to set its constraint name, cardinality, and
            referential actions. Composite relationships are preserved in imported project JSON.
          </p>
          <h2 id="validation">Validation</h2>
          <p>
            The deterministic validator reports blocking errors and design warnings. It detects
            duplicate names, empty tables, absent primary keys, invalid type sizes, and broken
            foreign-key references. Validation never changes your design automatically.
          </p>
          <h2 id="export">Export</h2>
          <p>
            Export SQL, complete project JSON, Markdown documentation, Mermaid ER syntax, or a
            formula-injection-safe CSV data dictionary. SQL is generated from the current schema for
            PostgreSQL, MySQL, SQLite, or SQL Server and never contains destructive DROP statements.
          </p>
          <h2 id="storage">Storage and backups</h2>
          <p>
            Autosave uses IndexedDB after meaningful changes. Data can be lost if site storage is
            cleared, the browser profile changes, or the browser evicts data. Regular JSON export is
            the recommended backup strategy.
          </p>
          <h2 id="shortcuts">
            <Keyboard /> Keyboard shortcuts
          </h2>
          <ul>
            <li>
              <kbd>Ctrl/Cmd + S</kbd> save
            </li>
            <li>
              <kbd>Ctrl/Cmd + Z</kbd> undo
            </li>
            <li>
              <kbd>Ctrl/Cmd + Shift + Z</kbd> redo
            </li>
            <li>
              <kbd>Delete</kbd> delete the selected object safely
            </li>
            <li>
              <kbd>Escape</kbd> clear selection
            </li>
          </ul>
        </article>
      </main>
    </div>
  );
}
