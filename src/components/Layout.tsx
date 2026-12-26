import { useState, type ReactNode } from 'react';
import {
  Archive,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ExternalLink,
  Globe,
  HardDrive,
  Home,
  LayoutDashboard,
  Megaphone,
  Menu,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { GuildWorkspace } from '../types/workspace';
import { GuildIcon } from './GuildVisuals';

export type WorkspaceSection =
  | 'dashboard'
  | 'roster'
  | 'roles'
  | 'announcements'
  | 'events'
  | 'resources'
  | 'publish'
  | 'backup';

interface LayoutProps {
  workspace: GuildWorkspace;
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  onOpenGuildSwitcher: () => void;
  onGoHome: () => void;
  onOpenPublicDemo: () => void;
  children: ReactNode;
}

const PRIMARY_NAV: Array<{ id: WorkspaceSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'roster', label: 'Roster', icon: Users },
  { id: 'roles', label: 'Roles', icon: ShieldCheck },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'events', label: 'Events', icon: CalendarDays },
  { id: 'resources', label: 'Resources', icon: BookOpen },
];

const PUBLISH_NAV: Array<{ id: WorkspaceSection; label: string; icon: typeof Globe }> = [
  { id: 'publish', label: 'Publish Guild Page', icon: Globe },
  { id: 'backup', label: 'Backup & Restore', icon: Archive },
];

export function Layout({
  workspace,
  activeSection,
  onSelectSection,
  onOpenGuildSwitcher,
  onGoHome,
  onOpenPublicDemo,
  children,
}: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const select = (section: WorkspaceSection) => {
    onSelectSection(section);
    setMobileOpen(false);
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="mobile-header">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
        >
          <Menu size={18} />
          Menu
        </button>
        <span className="brand-link">
          <GuildIcon preset={workspace.icon} banner={workspace.banner} />
          <span>Guildly</span>
        </span>
        <span className={`badge ${workspace.publicVisibility === 'public' ? 'badge-public' : 'badge-private'}`}>
          {workspace.publicVisibility === 'public' ? 'Public' : 'Private'}
        </span>
      </header>

      <div
        className={`sidebar-backdrop${mobileOpen ? ' open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <div className="app-shell">
        <aside className={`sidebar${mobileOpen ? ' open' : ''}`} aria-label="Workspace navigation">
          <div className="brand-row">
            <button
              type="button"
              className="brand-link"
              style={{ background: 'transparent', border: 'none', padding: 0, cursor: 'pointer' }}
              onClick={onGoHome}
            >
              <GuildIcon preset="shield" banner="nebula" />
              <span>Guildly</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              style={{ display: mobileOpen ? 'inline-flex' : 'none' }}
            >
              <X size={18} />
            </button>
          </div>

          <button
            type="button"
            className="workspace-switcher"
            onClick={() => {
              onOpenGuildSwitcher();
              setMobileOpen(false);
            }}
            aria-label={`Switch or edit guild workspace. Current guild: ${workspace.name}`}
          >
            <GuildIcon preset={workspace.icon} banner={workspace.banner} />
            <span className="workspace-switcher-meta">
              <span className="workspace-switcher-name">{workspace.name}</span>
              <span className="workspace-switcher-sub">{workspace.category}</span>
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>

          <nav className="nav-group" aria-label="Guild management">
            <span className="nav-label">Organizer</span>
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item${isActive ? ' active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => select(item.id)}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <nav className="nav-group" aria-label="Publishing and data">
            <span className="nav-label">Publishing &amp; Data</span>
            {PUBLISH_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item${isActive ? ' active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => select(item.id)}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <button type="button" className="nav-item" onClick={onOpenPublicDemo}>
              <ExternalLink size={16} aria-hidden="true" />
              <span>View Public Demo</span>
            </button>
            <button type="button" className="nav-item" onClick={onGoHome}>
              <Home size={16} aria-hidden="true" />
              <span>Landing Page</span>
            </button>
            <div className="local-pill" title="Data is stored only in your browser using IndexedDB.">
              <HardDrive size={14} aria-hidden="true" />
              <span>Local-only MVP (IndexedDB)</span>
            </div>
          </div>
        </aside>

        <main id="main-content" className="main-area" tabIndex={-1}>
          <div className="page-container">{children}</div>
        </main>
      </div>
    </>
  );
}
