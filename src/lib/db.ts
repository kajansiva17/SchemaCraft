import Dexie, { type EntityTable } from 'dexie';
import type { DatabaseProject } from '../types';
export const db = new Dexie('SchemaCraftDB') as Dexie & {
  projects: EntityTable<DatabaseProject, 'id'>;
};
db.version(1).stores({ projects: 'id, name, engine, updatedAt' });
export async function loadProjects() {
  return db.projects.orderBy('updatedAt').reverse().toArray();
}
export async function saveProject(p: DatabaseProject) {
  await db.projects.put(structuredClone(p));
}
export async function removeProject(id: string) {
  await db.projects.delete(id);
}
