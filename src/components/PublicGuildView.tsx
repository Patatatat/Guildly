import {
  BookOpen,
  CalendarDays,
  Clock,
  ExternalLink,
  Megaphone,
  Pin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { getInitials, sanitizeColorHex, sanitizeHttpUrl } from '../lib/sanitize';
import { formatEventDateTime, formatShortDate } from '../lib/timezone';
import type { PublicGuildSnapshot } from '../types/public';
import { getHeroBannerStyle, GuildIcon } from './GuildVisuals';

interface PublicGuildViewProps {
  snapshot: PublicGuildSnapshot;
  compactHeader?: boolean;
}

export function PublicGuildView({ snapshot, compactHeader }: PublicGuildViewProps) {
  const roleMap = new Map(snapshot.roles.map((r) => [r.id, r]));

  return (
    <div className="public-page-frame">
      <header
        className={`public-hero banner-${snapshot.guild.banner ?? 'nebula'}`}
        style={getHeroBannerStyle(snapshot.guild.banner ?? 'nebula')}
      >
        <div className="public-hero-top">
          {snapshot.guild.icon && (
            <GuildIcon
              preset={snapshot.guild.icon}
              banner={snapshot.guild.banner ?? 'nebula'}
              size="lg"
            />
          )}
          <div>
            {compactHeader ? <h2>{snapshot.guild.name}</h2> : <h1>{snapshot.guild.name}</h1>}
            <div className="public-meta-row" style={{ marginTop: '0.45rem' }}>
              {snapshot.guild.category && (
                <span className="badge badge-info">{snapshot.guild.category}</span>
              )}
              {snapshot.guild.region && (
                <span className="badge badge-neutral">{snapshot.guild.region}</span>
              )}
              {snapshot.guild.timeZone && (
                <span className="badge badge-neutral">{snapshot.guild.timeZone}</span>
              )}
              <span className="badge badge-public">Static Read-Only View</span>
            </div>
          </div>
        </div>
        {snapshot.guild.description && (
          <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: '72ch' }}>
            {snapshot.guild.description}
          </p>
        )}
      </header>

      {snapshot.announcements.length > 0 && (
        <section className="public-section" aria-label="Public announcements">
          <h3 className="public-section-title">
            <Megaphone size={18} aria-hidden="true" />
            Announcements
          </h3>
          <div className="stack-list">
            {snapshot.announcements.map((ann) => (
              <article key={ann.id} className="card">
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  {ann.pinned && (
                    <span className="badge badge-info">
                      <Pin size={11} />
                      Pinned
                    </span>
                  )}
                  <span className="badge badge-neutral">{ann.category}</span>
                  <span className="field-hint">{formatShortDate(ann.publishedAt)}</span>
                </div>
                <h4 style={{ margin: '0.45rem 0 0.25rem', fontSize: '1.08rem' }}>{ann.title}</h4>
                <p style={{ margin: 0, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                  {ann.body}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {snapshot.events.length > 0 && (
        <section className="public-section" aria-label="Public events">
          <h3 className="public-section-title">
            <CalendarDays size={18} aria-hidden="true" />
            Events
          </h3>
          <div className="stack-list">
            {snapshot.events.map((ev) => {
              const schedule = formatEventDateTime(ev.startAt, ev.endAt, ev.timeZone);
              return (
                <article key={ev.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <h4 style={{ margin: 0, fontSize: '1.08rem' }}>{ev.title}</h4>
                    <span className="badge badge-info">{ev.timeZone}</span>
                  </div>
                  <div className="field-hint" style={{ marginTop: '0.35rem', color: 'var(--text-primary)' }}>
                    {schedule.eventStartText} – {schedule.eventEndText}
                  </div>
                  {schedule.showViewerZone && (
                    <div className="field-hint" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={12} aria-hidden="true" />
                      Your local time ({schedule.viewerZoneLabel}): {schedule.viewerStartText}
                    </div>
                  )}
                  {ev.description && (
                    <p style={{ margin: '0.45rem 0 0', color: 'var(--text-secondary)' }}>
                      {ev.description}
                    </p>
                  )}
                  {ev.attendance && (
                    <div style={{ marginTop: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <span className="badge badge-public">
                          Going: {ev.attendance.going}
                          {ev.capacity !== null ? ` / ${ev.capacity}` : ''}
                        </span>
                        <span className="badge badge-neutral">Maybe: {ev.attendance.maybe}</span>
                        <span className="badge badge-neutral">Waitlist: {ev.attendance.waitlist}</span>
                      </div>
                      {ev.attendance.attendeeNames && ev.attendance.attendeeNames.length > 0 && (
                        <div className="field-hint">
                          Public attendee list:{' '}
                          {ev.attendance.attendeeNames
                            .map((a) => `${a.displayName} (${a.status})`)
                            .join(', ')}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {snapshot.roles.length > 0 && (
        <section className="public-section" aria-label="Guild roles">
          <h3 className="public-section-title">
            <ShieldCheck size={18} aria-hidden="true" />
            Roles
          </h3>
          <div className="card-grid">
            {snapshot.roles.map((role) => (
              <div key={role.id} className="card">
                <span className="role-pill">
                  <span className="role-dot" style={{ background: sanitizeColorHex(role.color) }} />
                  {role.name}
                </span>
                {role.description && (
                  <p style={{ margin: '0.45rem 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {role.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {snapshot.members.length > 0 && (
        <section className="public-section" aria-label="Public roster">
          <h3 className="public-section-title">
            <Users size={18} aria-hidden="true" />
            Roster ({snapshot.members.length})
          </h3>
          <div className="card-grid">
            {snapshot.members.map((member) => {
              const role = roleMap.get(member.roleId);
              const roleColor = role ? sanitizeColorHex(role.color) : '#c95d36';
              return (
                <article key={member.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    {member.avatar && (
                      <span className="avatar" style={{ borderColor: roleColor }} aria-hidden="true">
                        {member.avatar || getInitials(member.displayName)}
                      </span>
                    )}
                    <div>
                      <strong>{member.displayName}</strong>
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
                        {role && (
                          <span className="role-pill">
                            <span className="role-dot" style={{ background: roleColor }} />
                            {role.name}
                          </span>
                        )}
                        {member.status && (
                          <span
                            className={`badge ${member.status === 'active' ? 'badge-public' : 'badge-neutral'}`}
                          >
                            {member.status}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {member.bio && (
                    <p style={{ margin: 0, fontSize: '0.87rem', color: 'var(--text-secondary)' }}>
                      {member.bio}
                    </p>
                  )}
                  {member.preferredPlayTimes && (
                    <div className="field-hint">Preferred times: {member.preferredPlayTimes}</div>
                  )}
                  {member.profileLinks && member.profileLinks.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      {member.profileLinks.map((lnk) => {
                        const safeUrl = sanitizeHttpUrl(lnk.url);
                        if (!safeUrl) return null;
                        return (
                          <a
                            key={`${member.id}-${safeUrl}`}
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="badge badge-info"
                          >
                            {lnk.label}
                            <ExternalLink size={11} />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {snapshot.resources.length > 0 && (
        <section className="public-section" aria-label="Public resources">
          <h3 className="public-section-title">
            <BookOpen size={18} aria-hidden="true" />
            Resources
          </h3>
          <div className="card-grid">
            {snapshot.resources.map((res) => {
              const safeUrl = sanitizeHttpUrl(res.url);
              if (!safeUrl) return null;
              return (
                <article key={res.id} className="card">
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                    {res.pinned && (
                      <span className="badge badge-info">
                        <Pin size={11} />
                        Pinned
                      </span>
                    )}
                    <span className="badge badge-neutral">{res.category}</span>
                  </div>
                  <h4 style={{ margin: '0 0 0.3rem', fontSize: '1.02rem' }}>
                    <a href={safeUrl} target="_blank" rel="noopener noreferrer">
                      {res.title} <ExternalLink size={12} style={{ verticalAlign: 'middle' }} />
                    </a>
                  </h4>
                  {res.description && (
                    <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      {res.description}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      <footer className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
        <span>Static read-only guild page generated by Guildly (no live backend or tracking).</span>
        <span>Snapshot date: {formatShortDate(snapshot.generatedAt)}</span>
      </footer>
    </div>
  );
}
