import type { DatabaseEngine, DatabaseProject, DatabaseTable } from '../types';
import { createProject, createRelationship, createTable, uid } from './domain';

type Spec = {
  name: string;
  columns: [string, DatabaseTable['columns'][number]['dataType'], boolean?][];
};
const sets: Record<string, Spec[]> = {
  'Food Ordering': [
    {
      name: 'customers',
      columns: [
        ['name', 'VARCHAR'],
        ['email', 'VARCHAR'],
        ['phone', 'VARCHAR'],
      ],
    },
    {
      name: 'categories',
      columns: [
        ['name', 'VARCHAR'],
        ['description', 'TEXT'],
      ],
    },
    {
      name: 'foods',
      columns: [
        ['category_id', 'INTEGER'],
        ['name', 'VARCHAR'],
        ['price', 'DECIMAL'],
        ['available', 'BOOLEAN'],
      ],
    },
    {
      name: 'orders',
      columns: [
        ['customer_id', 'INTEGER'],
        ['status', 'VARCHAR'],
        ['total', 'DECIMAL'],
        ['ordered_at', 'TIMESTAMP'],
      ],
    },
    {
      name: 'order_items',
      columns: [
        ['order_id', 'INTEGER'],
        ['food_id', 'INTEGER'],
        ['quantity', 'INTEGER'],
        ['unit_price', 'DECIMAL'],
      ],
    },
    {
      name: 'payments',
      columns: [
        ['order_id', 'INTEGER'],
        ['amount', 'DECIMAL'],
        ['method', 'VARCHAR'],
        ['paid_at', 'TIMESTAMP'],
      ],
    },
    {
      name: 'reviews',
      columns: [
        ['customer_id', 'INTEGER'],
        ['food_id', 'INTEGER'],
        ['rating', 'INTEGER'],
        ['comment', 'TEXT'],
      ],
    },
  ],
  'E-Commerce': [
    {
      name: 'users',
      columns: [
        ['name', 'VARCHAR'],
        ['email', 'VARCHAR', true],
      ],
    },
    { name: 'categories', columns: [['name', 'VARCHAR']] },
    {
      name: 'products',
      columns: [
        ['category_id', 'INTEGER'],
        ['name', 'VARCHAR'],
        ['price', 'DECIMAL'],
      ],
    },
    {
      name: 'orders',
      columns: [
        ['user_id', 'INTEGER'],
        ['status', 'VARCHAR'],
        ['total', 'DECIMAL'],
      ],
    },
    {
      name: 'order_items',
      columns: [
        ['order_id', 'INTEGER'],
        ['product_id', 'INTEGER'],
        ['quantity', 'INTEGER'],
      ],
    },
    {
      name: 'payments',
      columns: [
        ['order_id', 'INTEGER'],
        ['amount', 'DECIMAL'],
      ],
    },
    {
      name: 'addresses',
      columns: [
        ['user_id', 'INTEGER'],
        ['line_1', 'VARCHAR'],
        ['city', 'VARCHAR'],
      ],
    },
    {
      name: 'reviews',
      columns: [
        ['user_id', 'INTEGER'],
        ['product_id', 'INTEGER'],
        ['rating', 'INTEGER'],
      ],
    },
  ],
  'University Management': [
    {
      name: 'students',
      columns: [
        ['name', 'VARCHAR'],
        ['email', 'VARCHAR', true],
      ],
    },
    { name: 'lecturers', columns: [['name', 'VARCHAR']] },
    { name: 'departments', columns: [['name', 'VARCHAR']] },
    {
      name: 'courses',
      columns: [
        ['department_id', 'INTEGER'],
        ['title', 'VARCHAR'],
      ],
    },
    {
      name: 'enrollments',
      columns: [
        ['student_id', 'INTEGER'],
        ['course_id', 'INTEGER'],
        ['enrolled_at', 'DATE'],
      ],
    },
    {
      name: 'examinations',
      columns: [
        ['course_id', 'INTEGER'],
        ['exam_date', 'DATE'],
      ],
    },
    {
      name: 'results',
      columns: [
        ['examination_id', 'INTEGER'],
        ['student_id', 'INTEGER'],
        ['score', 'DECIMAL'],
      ],
    },
  ],
};
const simple = [
  'Vehicle Booking',
  'Hospital Management',
  'Hotel Booking',
  'Library Management',
  'Human Resources',
];
for (const n of simple)
  sets[n] = [
    {
      name: n === 'Hospital Management' ? 'patients' : 'users',
      columns: [
        ['name', 'VARCHAR'],
        ['email', 'VARCHAR', true],
      ],
    },
    { name: 'departments', columns: [['name', 'VARCHAR']] },
    {
      name: 'records',
      columns: [
        ['user_id', 'INTEGER'],
        ['department_id', 'INTEGER'],
        ['status', 'VARCHAR'],
        ['created_at', 'TIMESTAMP'],
      ],
    },
  ];
export const templateNames = Object.keys(sets);
export function fromTemplate(
  template: string,
  engine: DatabaseEngine = 'postgresql',
): DatabaseProject {
  const p = createProject(
    template === 'Food Ordering' ? 'Online Food Ordering System' : template,
    engine,
    `${template} starter schema`,
  );
  const specs = sets[template] ?? sets['Food Ordering'];
  p.tables = specs.map((s, i) => {
    const t = createTable(s.name, { x: (i % 3) * 340 + 60, y: Math.floor(i / 3) * 300 + 60 });
    t.description = `Stores ${s.name.replaceAll('_', ' ')} data.`;
    for (const [name, dataType, unique] of s.columns) {
      t.columns.push({
        id: uid(),
        name,
        dataType,
        length: dataType === 'VARCHAR' ? 255 : undefined,
        precision: dataType === 'DECIMAL' ? 10 : undefined,
        scale: dataType === 'DECIMAL' ? 2 : undefined,
        nullable: false,
        autoIncrement: false,
        unique,
      });
    }
    return t;
  });
  for (const t of p.tables)
    for (const c of t.columns.filter((c) => c.name.endsWith('_id'))) {
      const targetName = c.name.slice(0, -3);
      const singular = (name: string) => name.replace(/ies$/, 'y').replace(/s$/, '');
      const target = p.tables.find((x) => x.name === targetName || singular(x.name) === targetName);
      const pk = target?.constraints.find((x) => x.type === 'primary')?.columnIds[0];
      if (target && pk) p.relationships.push(createRelationship(t, c.id, target, pk));
    }
  return p;
}
