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
                const color = role ? sanitizeColorHex(role.color) : '#c95d36';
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
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Nunito Sans", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif; background: #faf7f2; color: #231f1b; line-height: 1.55; }
    a { color: #a94725; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .container { max-width: 1020px; margin: 0 auto; padding: 2rem 1.25rem 3.5rem; display: flex; flex-direction: column; gap: 1.75rem; }
    .hero { border-radius: 20px; border: 1px solid #d3c5b2; padding: 2rem; background: radial-gradient(circle at 18% 22%, rgba(233,181,116,0.48), transparent 55%), radial-gradient(circle at 82% 85%, rgba(95,141,117,0.34), transparent 55%), linear-gradient(135deg, #f8ecdc 0%, #eaf0e5 100%); box-shadow: 0 2px 10px rgba(45,34,22,0.06); }
    .hero.emerald { background: radial-gradient(circle at 18% 25%, rgba(95,141,117,0.32), transparent 55%), linear-gradient(135deg, #eaf3ed, #f5efe6); }
    .hero.amber { background: radial-gradient(circle at 20% 20%, rgba(233,181,116,0.42), transparent 55%), linear-gradient(135deg, #f9ebd8, #faf3e8); }
    .hero.ocean { background: radial-gradient(circle at 18% 20%, rgba(103,160,186,0.3), transparent 55%), linear-gradient(135deg, #e7f1f5, #f2f5f0); }
    .hero.crimson { background: radial-gradient(circle at 22% 20%, rgba(217,117,77,0.28), transparent 55%), linear-gradient(135deg, #f8e8e6, #f6eff2); }
    .hero.slate { background: linear-gradient(135deg, #f2ece4, #faf7f2); }
    .hero h1 { margin: 0 0 0.65rem; font-size: clamp(1.75rem, 3.5vw, 2.4rem); color: #2c2017; }
    .hero p { margin: 0.75rem 0 0; color: #4e463e; max-width: 68ch; }
    .section h2 { margin: 0 0 0.85rem; font-size: 1.25rem; color: #2c2017; }
    .stack { display: flex; flex-direction: column; gap: 0.85rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 0.9rem; }
    .card { background: #ffffff; border: 1px solid #e5dccf; border-radius: 14px; padding: 1.15rem; box-shadow: 0 2px 10px rgba(45,34,22,0.05); }
    .card h3 { margin: 0.35rem 0; font-size: 1.05rem; color: #231f1b; }
    .card p { margin: 0.35rem 0 0; color: #4e463e; font-size: 0.92rem; }
    .meta { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; }
    .badge { display: inline-flex; padding: 0.18rem 0.56rem; border-radius: 999px; font-size: 0.74rem; font-weight: 700; background: #f5efe6; border: 1px solid #e5dccf; color: #4e463e; }
    .badge.accent { background: rgba(201,93,54,0.12); border-color: rgba(201,93,54,0.3); color: #8c3718; }
    .badge.green { background: rgba(63,118,92,0.13); border-color: rgba(63,118,92,0.3); color: #234d3a; }
    .muted { color: #6e6358; font-size: 0.82rem; }
    .member-top { display: flex; gap: 0.75rem; align-items: center; }
    .avatar { width: 2.35rem; height: 2.35rem; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.82rem; background: #f5efe6; border: 2.5px solid #c95d36; color: #231f1b; flex-shrink: 0; }
    .role-pill { display: inline-flex; align-items: center; gap: 0.32rem; padding: 0.14rem 0.54rem; border-radius: 999px; font-size: 0.72rem; font-weight: 700; background: #ffffff; border: 1px solid #d3c5b2; color: #231f1b; }
    .dot { width: 0.5rem; height: 0.5rem; border-radius: 999px; display: inline-block; }
    .time { font-weight: 700; color: #2c2017; }
    footer { border-top: 1px solid #e5dccf; padding-top: 1.25rem; color: #6e6358; font-size: 0.82rem; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; }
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
