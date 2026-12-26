import { useMemo } from 'react';
import {
  Archive,
  BookOpen,
  CalendarClock,
  Globe,
  Info,
  Megaphone,
  Pin,
  Plus,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { formatEventDateTime, formatShortDate } from '../lib/timezone';
import type { GuildWorkspace } from '../types/workspace';
import type { WorkspaceSection } from '../components/Layout';
import { getHeroBannerStyle, GuildIcon } from '../components/GuildVisuals';

interface DashboardViewProps {
  workspace: GuildWorkspace;
  onNavigate: (section: WorkspaceSection) => void;
  onOpenGuildSettings: () => void;
}

export function DashboardView({
  workspace,
  onNavigate,
  onOpenGuildSettings,
}: DashboardViewProps) {
  const activeMembers = workspace.members.filter((m) => m.status === 'active').length;
  const hiddenMembers = workspace.members.filter((m) => m.isHidden).length;
  const pinnedAnnouncements = workspace.announcements.filter((a) => a.pinned).length;
  const publicResources = workspace.resources.filter((r) => r.isPublic).length;

  const roleBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const member of workspace.members) {
      counts.set(member.roleId, (counts.get(member.roleId) ?? 0) + 1);
    }
    return [...workspace.roles]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((role) => ({
        role,
        count: counts.get(role.id) ?? 0,
      }));
  }, [workspace.members, workspace.roles]);

  const upcomingEvents = useMemo(
    () =>
      [...workspace.events]
        .sort((a, b) => a.startAt.localeCompare(b.startAt))
        .slice(0, 4),
    [workspace.events]
  );

  const recentAnnouncements = useMemo(
    () =>
      [...workspace.announcements]
        .sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return b.publishedAt.localeCompare(a.publishedAt);
        })
        .slice(0, 4),
    [workspace.announcements]
  );

  return (
    <>
      <div
        className={`public-hero banner-${workspace.banner}`}
        style={getHeroBannerStyle(workspace.banner)}
      >
        <div className="public-hero-top">
          <GuildIcon preset={workspace.icon} banner={workspace.banner} size="lg" />
          <div style={{ flex: 1, minWidth: 220 }}>
            <h1 style={{ margin: 0, fontSize: '1.65rem' }}>{workspace.name}</h1>
            <div className="public-meta-row" style={{ marginTop: '0.45rem' }}>
              <span className="badge badge-info">{workspace.category}</span>
              <span className="badge badge-neutral">{workspace.region}</span>
              <span className="badge badge-neutral">{workspace.timeZone}</span>
              <span
                className={`badge ${workspace.publicVisibility === 'public' ? 'badge-public' : 'badge-private'}`}
              >
                {workspace.publicVisibility === 'public' ? 'Public page enabled' : 'Private workspace'}
              </span>
            </div>
          </div>
          <div className="header-actions">
            <button type="button" className="btn" onClick={onOpenGuildSettings}>
              Guild Settings
            </button>
            <button
              type="button"
              className="btn btn-emerald"
              onClick={() => onNavigate('publish')}
            >
              <Globe size={16} />
              Publish Guild Page
            </button>
          </div>
        </div>
        {workspace.description && (
          <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: '72ch' }}>
            {workspace.description}
          </p>
        )}
      </div>

      <div className="callout callout-info">
        <Info size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} aria-hidden="true" />
        <div>
          <strong>Single-organizer local-first MVP:</strong> All changes persist locally in your
          browser using IndexedDB. Real-time multi-user collaboration, user accounts, live chat, and
          push notifications are intentionally not part of this MVP. Use{' '}
          <strong>Publish Guild Page</strong> to export a sanitized static page for GitHub Pages.
        </div>
      </div>

      <section className="stats-grid" aria-label="Guild summary metrics">
        <div className="stat-card">
          <span className="stat-label">
            <Users size={15} aria-hidden="true" />
            Roster
          </span>
          <span className="stat-value">{workspace.members.length}</span>
          <span className="stat-meta">
            {activeMembers} active{hiddenMembers > 0 ? ` · ${hiddenMembers} hidden` : ''}
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-label">
            <CalendarClock size={15} aria-hidden="true" />
            Scheduled Events
          </span>
          <span className="stat-value">{workspace.events.length}</span>
          <span className="stat-meta">
            {workspace.events.filter((e) => e.isPublic).length} public · time-zone aware
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-label">
            <Megaphone size={15} aria-hidden="true" />
            Announcements
          </span>
          <span className="stat-value">{workspace.announcements.length}</span>
          <span className="stat-meta">
            {pinnedAnnouncements} pinned · {workspace.announcements.filter((a) => a.isPublic).length}{' '}
            public
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-label">
            <BookOpen size={15} aria-hidden="true" />
            Resources
          </span>
          <span className="stat-value">{workspace.resources.length}</span>
          <span className="stat-meta">{publicResources} shareable links</span>
        </div>
      </section>

      <section className="card" aria-label="Quick actions">
        <div className="card-header" style={{ marginBottom: '0.75rem' }}>
          <h2 className="card-title">Quick Actions</h2>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('roster')}>
            <UserPlus size={14} />
            Manage Roster
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('announcements')}>
            <Plus size={14} />
            New Announcement
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('events')}>
            <CalendarClock size={14} />
            Schedule Event
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('resources')}>
            <BookOpen size={14} />
            Add Resource
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('backup')}>
            <Archive size={14} />
            Backup JSON
          </button>
        </div>
      </section>

      <div className="two-col-grid">
        <section className="card" aria-label="Upcoming events">
          <div className="card-header">
            <h2 className="card-title">
              <CalendarClock size={18} aria-hidden="true" />
              Upcoming Events
            </h2>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('events')}>
              View all
            </button>
          </div>
          {upcomingEvents.length === 0 ? (
            <p className="field-hint">No events scheduled yet.</p>
          ) : (
            <div className="stack-list">
              {upcomingEvents.map((ev) => {
                const schedule = formatEventDateTime(ev.startAt, ev.endAt, ev.timeZone);
                const goingCount = ev.attendance.filter((a) => a.status === 'going').length;
                return (
                  <div key={ev.id} className="card-elevated">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>{ev.title}</strong>
                      <span className={`badge ${ev.isPublic ? 'badge-public' : 'badge-private'}`}>
                        {ev.isPublic ? 'Public' : 'Private'}
                      </span>
                    </div>
                    <div className="field-hint" style={{ marginTop: '0.3rem' }}>
                      {schedule.eventStartText} ({schedule.eventZoneLabel})
                    </div>
                    {schedule.showViewerZone && (
                      <div className="field-hint">
                        Your local time: {schedule.viewerStartText}
                      </div>
                    )}
                    <div className="field-hint" style={{ marginTop: '0.25rem' }}>
                      RSVPs going: {goingCount}
                      {ev.capacity !== null ? ` / ${ev.capacity}` : ''}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card" aria-label="Recent announcements">
          <div className="card-header">
            <h2 className="card-title">
              <Megaphone size={18} aria-hidden="true" />
              Recent Announcements
            </h2>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('announcements')}
            >
              View all
            </button>
          </div>
          {recentAnnouncements.length === 0 ? (
            <p className="field-hint">No announcements published yet.</p>
          ) : (
            <div className="stack-list">
              {recentAnnouncements.map((ann) => (
                <div key={ann.id} className="card-elevated">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      {ann.pinned && <Pin size={13} color="var(--accent-primary)" aria-label="Pinned" />}
                      {ann.title}
                    </strong>
                    <span className={`badge ${ann.isPublic ? 'badge-public' : 'badge-private'}`}>
                      {ann.isPublic ? 'Public' : 'Private'}
                    </span>
                  </div>
                  <p style={{ margin: '0.35rem 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {ann.body.length > 140 ? `${ann.body.slice(0, 137)}...` : ann.body}
                  </p>
                  <div className="field-hint">
                    {ann.category} · {formatShortDate(ann.publishedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card" aria-label="Roster summary by role">
        <div className="card-header">
          <h2 className="card-title">
            <ShieldCheck size={18} aria-hidden="true" />
            Roster Breakdown by Role
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('roles')}>
            Edit roles
          </button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
          {roleBreakdown.map(({ role, count }) => (
            <div key={role.id} className="card-elevated" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span className="role-dot" style={{ background: role.color, width: '0.65rem', height: '0.65rem' }} />
              <strong>{role.name}</strong>
              <span className="badge badge-neutral">{count}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
