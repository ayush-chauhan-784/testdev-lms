import { useState } from 'react';
import {
  CalendarClock,
  ChartNoAxesCombined,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Users,
} from 'lucide-react';

const navItems = [
  { key: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { key: 'leads', label: 'All leads', icon: Users },
  { key: 'followups', label: 'Follow-ups', icon: CalendarClock },
  { key: 'reports', label: 'Reports', icon: ChartNoAxesCombined },
];

const pageNames = {
  dashboard: 'Overview',
  leads: 'Lead management',
  followups: 'Follow-ups',
  reports: 'Reports & analytics',
};

export default function Shell({ children, page, setPage, username, onAdd, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function navigate(nextPage) {
    setPage(nextPage);
    setMenuOpen(false);
  }

  return (
    <div className="app-shell">
      {menuOpen && (
        <button
          className="mobile-screen"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        />
      )}

      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">TestDev</div>
        <div className="side-section-label">WORKSPACE</div>

        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              className={`nav-item ${page === key ? 'nav-active' : ''}`}
              onClick={() => navigate(key)}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {page === key && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="side-bottom">
          <div className="side-profile">
            <div className="profile-avatar">
              {username?.[0]?.toUpperCase() || 'O'}
            </div>
            <div className="profile-info">
              <strong>{username}</strong>
              <span>Operator</span>
            </div>
            <button
              className="icon-button logout"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="top-left">
            <button
              className="icon-button mobile-menu"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div className="breadcrumb">
              Workspace <span>/</span> <b>{pageNames[page]}</b>
            </div>
          </div>

          <div className="top-actions">
            <div className="top-date">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </div>
            <span className="top-divider" />
            <button className="button button-dark top-add" onClick={onAdd}>
              <Plus size={17} />
              <span>New lead</span>
            </button>
          </div>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}
