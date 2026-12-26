# Guildly

A lightweight, **single-organizer, local-first** hub for gaming groups, clubs, and online communities — with a **privacy-safe static public guild page export** designed for free GitHub Pages hosting.

- **Live Landing Page (GitHub Pages):** https://Patatatat.github.io/Guildly/
- **Public Guild Demo (Static JSON Snapshot):** https://Patatatat.github.io/Guildly/#/public
- **Organizer Workspace (Local IndexedDB):** https://Patatatat.github.io/Guildly/#/app
- **Source Repository:** https://github.com/Patatatat/Guildly

> **Honest MVP Scope:** Guildly v0.1 stores your organizer workspace locally in your browser via **IndexedDB**. It intentionally does **not** include real-time multi-user collaboration, user accounts/OAuth, live chat, Discord bots, push notifications, a hosted database, analytics, or paid APIs. The public guild page is a static, read-only snapshot exported and controlled by the organizer.

## Features

- **Multiple Guild Workspaces** — Create, edit, switch, and delete guild workspaces with identity, category, region, default time zone, icon/banner presets, public/private visibility toggle, and private internal notes.
- **Roster Management** — Maintain display names, initials avatars, roles, statuses (`active`, `away`, `inactive`, `alumni`), preferred play times, short bios, and validated `http(s)://` profile links. Includes separate private fields (`isHidden`, `privateContact`, `moderationNotes`) marked clearly as never published.
- **Configurable Roles** — Define custom labels (Owner, Officer, Moderator, Member, Recruit, or your own) with descriptions, colors, and sort order. Intentionally simple — no complex permission engine in MVP.
- **Announcements** — Post, edit, pin, filter by category, toggle public eligibility, and store private internal notes.
- **Time-Zone-Aware Events & Manual RSVPs** — Schedule events with preserved IANA time zones (e.g., `America/Los_Angeles`, `Europe/London`, `Asia/Tokyo`, `UTC`), showing both the event's original zone and the viewer's local time. Track capacity and manual RSVP statuses (`going`, `maybe`, `waitlist`, `declined`) with private attendance notes.
- **Resource Board** — Organize guides, game servers, voice channels, rules, build guides, and documents with strict `http://` / `https://` URL validation.
- **Dashboard Overview** — Upcoming events, recent announcements, roster breakdown by role, and quick actions.
- **Privacy-Safe Static Public Export** — Separate `GuildWorkspace` and `PublicGuildSnapshot` TypeScript models enforce an **explicit field allowlist** (never a denylist or object spread). Preview the rendered public page and exact sanitized JSON before exporting `public-guild.json` or a standalone `index.html` ready for GitHub Pages.
- **Versioned JSON Backup & Restore** — Export full backups (`schemaVersion: 1`) and safely validate imports (rejects malformed JSON, unsupported versions, prototype-pollution keys, and unsafe link protocols).
- **Accessibility & Zero Tracking** — Keyboard navigation, visible `:focus-visible` outlines, skip-to-content link, modal Escape handling, responsive mobile drawer, reduced-motion support, and zero telemetry/analytics/external CDNs.

## Privacy Model

Guildly separates organizer working state from public output:

1. Private fields (`workspace.internalNotes`, `member.isHidden`, `member.privateContact`, `member.moderationNotes`, `announcement.internalNotes`, `event.internalNotes`, `attendee.attendanceNote`, `resource.privateNotes`) are **never** copied into `PublicGuildSnapshot`.
2. Hidden members are excluded from both the public roster and public event attendance lists.
3. Non-public announcements, events, and resources are filtered out before serialization.
4. All exported URLs must use `http://` or `https://`, and standalone HTML escapes all text to prevent XSS.
5. Automated canary tests (`src/__tests__/publicExport.privacy.test.ts`) verify that private values never appear in either the exported JSON or the generated standalone HTML.

## Local Development

Requirements: **Node.js 22+** and **npm 10+**.

```bash
npm install
npm run dev
```

### Useful Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite dev server |
| `npm run typecheck` | Run TypeScript strict type checking (`app` + `node`) |
| `npm run test` | Run Vitest unit, privacy, backup, IndexedDB, and E2E smoke tests |
| `npm run generate:sample-public` | Regenerate `public/sample-public-guild.json` from the fictional sample guild |
| `npm run build` | Build static app into `dist/` (relative base) |
| `npm run build:pages` | Build static app for GitHub Pages (`/Guildly/` base path) |
| `npm run preview` | Preview the production build locally |

*(On Windows PowerShell with restricted script execution policy, use `npm.cmd` instead of `npm`.)*

## Design Decisions & PlanVisual Visual Direction

Guildly uses the approved **Direction B — Friendly Community Clubhouse** visual direction (warm cream canvas, rounded white cards, terracotta and sage accents, cozy crest emblem, and sunset-sage clubhouse banner), chosen from three directions presented on our PlanVisual board:

- **PlanVisual Board:** https://planitvisually.com/b/guildly-visual-direction
- **Decision Log & Asset Inventory:** [`docs/design-decisions.md`](docs/design-decisions.md)
- Directions A (Modern Gaming Guild Dashboard) and C (Minimal Event-and-Roster Organizer) are preserved on the PlanVisual board.

![Guildly Direction B Friendly Community Clubhouse Concept](public/assets/direction-b-concept.jpg)

## Project Status & Known Limitations

- **Status:** MVP complete (`v0.1.0`) — Milestones 1–6 implemented, Direction B theme and assets applied, tested, and deployed to GitHub Pages.
- **Known Limitations:**
  - Data lives inside a single browser's IndexedDB unless exported/imported as JSON.
  - No multi-user real-time editing, authentication, Discord integration, or automated notifications.

## Contributing

Contributions and issue reports are welcome! Before opening a pull request:

1. Keep dependencies open-source, minimal, and permissively licensed.
2. Do not add analytics, telemetry, paid APIs, or real personal data.
3. Run `npm run typecheck`, `npm run test`, and `npm run build:pages` to verify your changes.

## License

Licensed under the [MIT License](LICENSE). See [`docs/licenses.md`](docs/licenses.md) for the complete dependency and license summary.
