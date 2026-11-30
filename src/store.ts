import { create } from 'zustand';
import type { DatabaseProject, DatabaseEngine } from './types';
import { cloneProject, createProject, touch } from './lib/domain';
import { loadProjects, removeProject, saveProject } from './lib/db';
type State = {
  projects: DatabaseProject[];
  ready: boolean;
  saveState: 'idle' | 'saving' | 'saved' | 'error';
  hydrate: () => Promise<void>;
  create: (name: string, engine: DatabaseEngine, description?: string) => Promise<DatabaseProject>;
  upsert: (p: DatabaseProject) => void;
  delete: (id: string) => Promise<void>;
  duplicate: (p: DatabaseProject) => Promise<DatabaseProject>;
  importProject: (p: DatabaseProject) => Promise<DatabaseProject>;
};
let timer: ReturnType<typeof setTimeout> | undefined;
export const useAppStore = create<State>((set, get) => ({
  projects: [],
  ready: false,
  saveState: 'idle',
  hydrate: async () => {
    try {
      set({ projects: await loadProjects(), ready: true });
    } catch {
      set({ ready: true, saveState: 'error' });
    }
  },
  create: async (name, engine, description = '') => {
    const p = createProject(name, engine, description);
    await saveProject(p);
    set({ projects: [p, ...get().projects], saveState: 'saved' });
    return p;
  },
  upsert: (p) => {
    const next = touch(p);
    set({
      projects: get().projects.some((x) => x.id === p.id)
        ? get().projects.map((x) => (x.id === p.id ? next : x))
        : [next, ...get().projects],
      saveState: 'saving',
    });
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        await saveProject(next);
        set({ saveState: 'saved' });
      } catch {
        set({ saveState: 'error' });
      }
    }, 450);
  },
  delete: async (id) => {
    await removeProject(id);
    set({ projects: get().projects.filter((p) => p.id !== id) });
  },
  duplicate: async (p) => {
    const n = cloneProject(p);
    await saveProject(n);
    set({ projects: [n, ...get().projects] });
    return n;
  },
  importProject: async (p) => {
    const n = structuredClone(p);
    if (get().projects.some((x) => x.id === n.id)) n.id = crypto.randomUUID();
    n.updatedAt = new Date().toISOString();
    await saveProject(n);
    set({ projects: [n, ...get().projects] });
    return n;
  },
}));
