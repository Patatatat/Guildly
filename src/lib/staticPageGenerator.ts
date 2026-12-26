import { escapeHtml, getInitials, sanitizeColorHex, sanitizeHttpUrl } from './sanitize';
import { formatInTimeZone, formatShortDate, formatTimeOnlyInTimeZone } from './timezone';
import type { PublicGuildSnapshot } from '../types/public';

/**
 * Generates a self-contained, privacy-safe, static HTML page ready for GitHub
 * Pages. Accepts ONLY a sanitized PublicGuildSnapshot so no private workspace
 * fields can ever enter the output.
 */
export function generateStandalonePublicHtml(snapshot: PublicGuildSnapshot): string {
  const roleMap = new Map(snapshot.roles.map((r) => [r.id, r]));
  const safeJsonForScript = JSON.stringify(snapshot).replace(/</g, '\\u003c');
  const title = escapeHtml(snapshot.guild.name);
  const description = snapshot.guild.description ? escapeHtml(snapshot.guild.description) : '';

  const bannerClass = snapshot.guild.banner ?? 'nebula';

  const metaBadges = [
    snapshot.guild.category ? `<span class="badge">${escapeHtml(snapshot.guild.category)}</span>` : '',
    snapshot.guild.region ? `<span class="badge">${escapeHtml(snapshot.guild.region)}</span>` : '',
    snapshot.guild.timeZone ? `<span class="badge">${escapeHtml(snapshot.guild.timeZone)}</span>` : '',
  ]
    .filter(Boolean)
    .join('');

  const announcementsHtml =
    snapshot.announcements.length === 0
      ? ''
      : `<section class="section">
          <h2>Announcements</h2>
          <div class="stack">
            ${snapshot.announcements
              .map(
                (ann) => `<article class="card">
                  <div class="meta">
                    ${ann.pinned ? '<span class="badge accent">Pinned</span>' : ''}
                    <span class="badge">${escapeHtml(ann.category)}</span>
                    <span class="muted">${escapeHtml(formatShortDate(ann.publishedAt))}</span>
                  </div>
                  <h3>${escapeHtml(ann.title)}</h3>
                  <p>${escapeHtml(ann.body).replace(/\n/g, '<br />')}</p>
                </article>`
              )
              .join('\n')}
          </div>
        </section>`;

  const eventsHtml =
    snapshot.events.length === 0
      ? ''
      : `<section class="section">
          <h2>Events</h2>
          <div class="stack">
            ${snapshot.events
              .map((ev) => {
                const startText = formatInTimeZone(ev.startAt, ev.timeZone);
                const endText = formatTimeOnlyInTimeZone(ev.endAt, ev.timeZone);
                const attHtml = ev.attendance
                  ? `<div class="meta" style="margin-top:0.65rem">
                      <span class="badge green">Going: ${ev.attendance.going}${ev.capacity !== null ? ` / ${ev.capacity}` : ''}</span>
                      <span class="badge">Maybe: ${ev.attendance.maybe}</span>
                      <span class="badge">Waitlist: ${ev.attendance.waitlist}</span>
                    </div>
                    ${
                      ev.attendance.attendeeNames && ev.attendance.attendeeNames.length > 0
                        ? `<p class="muted" style="margin-top:0.5rem">Attendees: ${ev.attendance.attendeeNames
                            .map((a) => `${escapeHtml(a.displayName)} (${escapeHtml(a.status)})`)
                            .join(', ')}</p>`
                        : ''
                    }`
                  : '';

                return `<article class="card">
                  <div class="meta">
                    <span class="badge accent">${escapeHtml(ev.timeZone)}</span>
                  </div>
                  <h3>${escapeHtml(ev.title)}</h3>
                  <p class="time" data-start="${escapeHtml(ev.startAt)}" data-tz="${escapeHtml(ev.timeZone)}">
                    ${escapeHtml(startText)} – ${escapeHtml(endText)}
                  </p>
                  ${ev.description ? `<p>${escapeHtml(ev.description)}</p>` : ''}
                  ${attHtml}
                </article>`;
              })
              .join('\n')}
          </div>
        </section>`;

  const rosterHtml =
    snapshot.members.length === 0
      ? ''
      : `<section class="section">
          <h2>Roster (${snapshot.members.length})</h2>
          <div class="grid">
            ${snapshot.members
              .map((m) => {
                const role = roleMap.get(m.roleId);
                const color = role ? sanitizeColorHex(role.color) : '#6366f1';
                const avatar = escapeHtml(m.avatar ?? getInitials(m.displayName));
                const links = (m.profileLinks ?? [])
                  .map((lnk) => {
                    const safeUrl = sanitizeHttpUrl(lnk.url);
                    if (!safeUrl) return '';
                    return `<a class="badge accent" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lnk.label)}</a>`;
                  })
                  .filter(Boolean)
                  .join('');

                return `<article class="card member-card">
                  <div class="member-top">
                    <span class="avatar" style="border-color:${color}">${avatar}</span>
                    <div>
                      <h3>${escapeHtml(m.displayName)}</h3>
                      <div class="meta">
                        ${role ? `<span class="role-pill"><span class="dot" style="background:${color}"></span>${escapeHtml(role.name)}</span>` : ''}
                        ${m.status ? `<span class="badge">${escapeHtml(m.status)}</span>` : ''}
                      </div>
                    </div>
                  </div>
                  ${m.bio ? `<p>${escapeHtml(m.bio)}</p>` : ''}
                  ${m.preferredPlayTimes ? `<p class="muted">Play times: ${escapeHtml(m.preferredPlayTimes)}</p>` : ''}
                  ${links ? `<div class="meta">${links}</div>` : ''}
                </article>`;
              })
              .join('\n')}
          </div>
        </section>`;

  const resourcesHtml =
    snapshot.resources.length === 0
      ? ''
      : `<section class="section">
          <h2>Resources</h2>
          <div class="grid">
            ${snapshot.resources
              .map((res) => {
                const safeUrl = sanitizeHttpUrl(res.url);
                if (!safeUrl) return '';
                return `<article class="card">
                  <div class="meta">
                    ${res.pinned ? '<span class="badge accent">Pinned</span>' : ''}
                    <span class="badge">${escapeHtml(res.category)}</span>
                  </div>
                  <h3><a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(res.title)}</a></h3>
                  ${res.description ? `<p>${escapeHtml(res.description)}</p>` : ''}
                </article>`;
              })
              .filter(Boolean)
              .join('\n')}
          </div>
        </section>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} — Public Guild Page</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #0b1120; color: #f1f5f9; line-height: 1.55; }
    a { color: #a5b4fc; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .container { max-width: 1020px; margin: 0 auto; padding: 2rem 1.25rem 3.5rem; display: flex; flex-direction: column; gap: 1.75rem; }
    .hero { border-radius: 18px; border: 1px solid #334666; padding: 2rem; background: radial-gradient(circle at 20% 20%, rgba(99,102,241,0.45), transparent 55%), linear-gradient(135deg, #131b35, #0f172a); }
    .hero.emerald { background: radial-gradient(circle at 20% 20%, rgba(16,185,129,0.45), transparent 55%), linear-gradient(135deg, #0b2421, #0f172a); }
    .hero.amber { background: radial-gradient(circle at 20% 20%, rgba(245,158,11,0.4), transparent 55%), linear-gradient(135deg, #271a0d, #0f172a); }
    .hero.ocean { background: radial-gradient(circle at 20% 20%, rgba(56,189,248,0.42), transparent 55%), linear-gradient(135deg, #0c1f35, #0f172a); }
    .hero.crimson { background: radial-gradient(circle at 20% 20%, rgba(244,63,94,0.42), transparent 55%), linear-gradient(135deg, #271020, #0f172a); }
    .hero.slate { background: linear-gradient(135deg, #1e293b, #0f172a); }
    .hero h1 { margin: 0 0 0.65rem; font-size: clamp(1.75rem, 3.5vw, 2.4rem); }
    .hero p { margin: 0.75rem 0 0; color: #cbd5e1; max-width: 68ch; }
    .section h2 { margin: 0 0 0.85rem; font-size: 1.25rem; }
    .stack { display: flex; flex-direction: column; gap: 0.85rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 0.9rem; }
    .card { background: #111827; border: 1px solid #24324a; border-radius: 12px; padding: 1.1rem; }
    .card h3 { margin: 0.35rem 0; font-size: 1.05rem; }
    .card p { margin: 0.35rem 0 0; color: #cbd5e1; font-size: 0.92rem; }
    .meta { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; }
    .badge { display: inline-flex; padding: 0.16rem 0.52rem; border-radius: 999px; font-size: 0.74rem; font-weight: 600; background: rgba(148,163,184,0.16); border: 1px solid rgba(148,163,184,0.28); color: #e2e8f0; }
    .badge.accent { background: rgba(99,102,241,0.2); border-color: rgba(99,102,241,0.45); color: #c7d2fe; }
    .badge.green { background: rgba(16,185,129,0.18); border-color: rgba(16,185,129,0.4); color: #6ee7b7; }
    .muted { color: #94a3b8; font-size: 0.82rem; }
    .member-top { display: flex; gap: 0.75rem; align-items: center; }
    .avatar { width: 2.3rem; height: 2.3rem; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.82rem; background: #172033; border: 2px solid #6366f1; flex-shrink: 0; }
    .role-pill { display: inline-flex; align-items: center; gap: 0.32rem; padding: 0.14rem 0.5rem; border-radius: 999px; font-size: 0.72rem; font-weight: 600; border: 1px solid #334666; }
    .dot { width: 0.5rem; height: 0.5rem; border-radius: 999px; display: inline-block; }
    .time { font-weight: 600; color: #e2e8f0; }
    footer { border-top: 1px solid #24324a; padding-top: 1.25rem; color: #94a3b8; font-size: 0.82rem; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; }
  </style>
</head>
<body>
  <main class="container">
    <header class="hero ${escapeHtml(bannerClass)}">
      <div class="meta">${metaBadges}</div>
      <h1>${title}</h1>
      ${description ? `<p>${description}</p>` : ''}
    </header>
    ${announcementsHtml}
    ${eventsHtml}
    ${rosterHtml}
    ${resourcesHtml}
    <footer>
      <span>Read-only static guild page exported with Guildly</span>
      <span>Snapshot generated: ${escapeHtml(formatShortDate(snapshot.generatedAt))}</span>
    </footer>
  </main>
  <script type="application/json" id="guildly-public-data">${safeJsonForScript}</script>
  <script>
    (function () {
      var viewerTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      var nodes = document.querySelectorAll('.time[data-start]');
      nodes.forEach(function (el) {
        var start = el.getAttribute('data-start');
        var eventTz = el.getAttribute('data-tz');
        if (!start || !eventTz || eventTz === viewerTz) return;
        try {
          var local = new Intl.DateTimeFormat('en-US', {
            timeZone: viewerTz,
            weekday: 'short', month: 'short', day: 'numeric',
            hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
          }).format(new Date(start));
          var note = document.createElement('span');
          note.className = 'muted';
          note.style.display = 'block';
          note.textContent = 'Your local time (' + viewerTz + '): ' + local;
          el.appendChild(note);
        } catch (err) {}
      });
    })();
  </script>
</body>
</html>
`;
}
