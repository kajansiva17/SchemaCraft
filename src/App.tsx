import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from './store';
import { Landing } from './pages/Landing';
import { Projects } from './pages/Projects';
import { Templates } from './pages/Templates';
import { InfoPage } from './pages/InfoPage';

const Editor = lazy(() => import('./pages/Editor').then((module) => ({ default: module.Editor })));

export default function App() {
  const hydrate = useAppStore((s) => s.hydrate);
  useEffect(() => {
    void hydrate();
  }, [hydrate]);
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/editor/:projectId" element={<Suspense fallback={<div className="center-screen">Opening visual editor…</div>}><Editor /></Suspense>} />
      <Route path="/templates" element={<Templates />} />
      <Route path="/docs" element={<InfoPage kind="docs" />} />
      <Route path="/settings" element={<InfoPage kind="settings" />} />
      <Route path="/about" element={<InfoPage kind="about" />} />
      <Route path="/404" element={<InfoPage kind="404" />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
