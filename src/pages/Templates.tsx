import { ArrowRight, Database, Table2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Nav } from '../components/Nav';
import { fromTemplate, templateNames } from '../lib/templates';
import { useAppStore } from '../store';
const descriptions: Record<string, string> = {
  'Food Ordering': 'Customers, menus, orders, payments, and reviews.',
  'E-Commerce': 'Catalog, checkout, addresses, payments, and ratings.',
  'University Management': 'Courses, enrollments, examinations, and results.',
  'Vehicle Booking': 'Drivers, vehicles, reservations, payments, and reviews.',
  'Hospital Management': 'Fictional patients, appointments, prescriptions, and invoices.',
  'Hotel Booking': 'Guests, room types, reservations, services, and payments.',
  'Library Management': 'Books, authors, copies, borrowings, and fines.',
  'Human Resources': 'Employees, departments, attendance, leave, and payroll.',
};
export function Templates() {
  const save = useAppStore((s) => s.importProject);
  const nav = useNavigate();
  return (
    <div>
      <Nav />
      <main className="content-page">
        <div className="page-title centered">
          <p className="eyebrow">Schema library</p>
          <h1>Start with a well-shaped foundation</h1>
          <p>
            Each template is a real, editable project with columns, keys, constraints, and
            relationships.
          </p>
        </div>
        <div className="template-grid">
          {templateNames.map((name, i) => (
            <article className="template-card" key={name}>
              <div className={`template-art art-${i % 4}`}>
                <Database />
                <span>{i + 5} tables</span>
                <i />
                <i />
                <i />
              </div>
              <div>
                <span className="template-tag">{i < 2 ? 'Popular' : 'Starter'}</span>
                <h2>{name}</h2>
                <p>{descriptions[name]}</p>
                <div className="template-meta">
                  <Table2 /> Relational · PostgreSQL ready
                </div>
                <button
                  className="button primary full"
                  onClick={async () => {
                    const p = fromTemplate(name);
                    await save(p);
                    toast.success('Template project created');
                    nav(`/editor/${p.id}`);
                  }}
                >
                  Use this template <ArrowRight />
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
