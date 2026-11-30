import { Database, Moon, Sun } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
export function Logo() {
  return (
    <Link to="/" className="logo">
      <span className="logo-mark">
        <Database size={19} />
      </span>
      <span>
        Schema<span>Craft</span>
      </span>
    </Link>
  );
}
export function ThemeButton() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light');
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);
  return (
    <button
      className="icon-btn"
      aria-label="Toggle theme"
      title="Toggle theme"
      onClick={() => setDark((x) => !x)}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
export function Nav() {
  return (
    <header className="nav">
      <Logo />
      <nav>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/templates">Templates</NavLink>
        <NavLink to="/docs">Documentation</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>
      <div className="nav-actions">
        <ThemeButton />
        <Link className="button primary" to="/projects">
          Open workspace
        </Link>
      </div>
    </header>
  );
}
