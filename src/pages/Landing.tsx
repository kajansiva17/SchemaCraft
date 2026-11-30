import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Database,
  FileDown,
  GitBranch,
  HardDrive,
  LayoutTemplate,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Nav } from '../components/Nav';
const features = [
  [GitBranch, 'Visual ER diagrams', 'Arrange tables and relationships on an interactive canvas.'],
  [Code2, 'Multi-dialect SQL', 'Generate PostgreSQL, MySQL, SQLite, and SQL Server DDL.'],
  [ShieldCheck, 'Schema validation', 'Catch broken references, duplicate names, and design risks.'],
  [FileDown, 'Portable exports', 'Export your model as JSON, SQL, Markdown, Mermaid, or CSV.'],
  [LayoutTemplate, 'Practical templates', 'Start from complete schemas and make them your own.'],
  [HardDrive, 'Private autosave', 'Projects remain in IndexedDB in this browser.'],
];
export function Landing() {
  return (
    <div>
      <Nav />
      <main>
        <section className="hero">
          <div className="eyebrow">
            <Sparkles size={14} /> Local-first database modeling
          </div>
          <h1>
            Design databases.
            <br />
            <span>Visually.</span>
          </h1>
          <p>
            Create database diagrams, define relationships, validate schemas, and generate
            SQL—directly in your browser.
          </p>
          <div className="hero-actions">
            <Link className="button primary large" to="/projects">
              Start designing <ArrowRight size={18} />
            </Link>
            <Link className="button large" to="/templates">
              Explore templates
            </Link>
          </div>
          <div className="trust">
            <CheckCircle2 /> No account <CheckCircle2 /> No backend <CheckCircle2 /> Your data stays
            local
          </div>
        </section>
        <section className="preview">
          <div className="preview-bar">
            <i />
            <i />
            <i />
            <span>Online store schema</span>
          </div>
          <div className="mini-canvas">
            <MiniTable
              title="customers"
              cols={['id · UUID · PK', 'email · VARCHAR', 'name · VARCHAR']}
            />
            <div className="connector one" />
            <MiniTable
              title="orders"
              cols={['id · UUID · PK', 'customer_id · UUID · FK', 'total · DECIMAL']}
            />
            <div className="connector two" />
            <MiniTable
              title="order_items"
              cols={['order_id · UUID · FK', 'product_id · UUID · FK', 'quantity · INTEGER']}
            />
          </div>
        </section>
        <section className="section">
          <div className="section-heading">
            <span>Everything in one workspace</span>
            <h2>From blank canvas to executable schema</h2>
            <p>
              Model deliberately, validate continuously, and carry your design into development.
            </p>
          </div>
          <div className="feature-grid">
            {features.map(([Icon, title, text]) => (
              <article className="feature" key={String(title)}>
                <span>
                  <Icon />
                </span>
                <h3>{title as string}</h3>
                <p>{text as string}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="steps">
          <h2>A clearer database design loop</h2>
          {[
            'Create a project',
            'Add tables and columns',
            'Connect relationships',
            'Validate the schema',
            'Export production-ready SQL',
          ].map((x, i) => (
            <div key={x}>
              <b>{String(i + 1).padStart(2, '0')}</b>
              <span>{x}</span>
            </div>
          ))}
        </section>
      </main>
      <footer>
        <LogoFooter />
        <p>Built with React, TypeScript, React Flow, Zustand, and IndexedDB.</p>
        <p>
          Your project data is stored locally in your browser and can be removed when site data is
          cleared.
        </p>
      </footer>
    </div>
  );
}
function MiniTable({ title, cols }: { title: string; cols: string[] }) {
  return (
    <div className={`mini-table ${title}`}>
      <h4>
        <Database size={14} />
        {title}
      </h4>
      {cols.map((x) => (
        <div key={x}>{x}</div>
      ))}
    </div>
  );
}
function LogoFooter() {
  return (
    <div className="logo">
      <span className="logo-mark">
        <Database size={19} />
      </span>
      <span>
        Schema<span>Craft</span>
      </span>
    </div>
  );
}
