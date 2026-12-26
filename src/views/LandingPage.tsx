import {
  Archive,
  BookOpen,
  CalendarClock,
  Code2,
  ExternalLink,
  Eye,
  Globe,
  HardDrive,
  LayoutDashboard,
  Lock,
  Megaphone,
  Palette,
  ShieldCheck,
  Terminal,
  Users,
} from 'lucide-react';
import { ClubhouseCrest } from '../components/GuildVisuals';

interface LandingPageProps {
  onOpenApp: () => void;
  onOpenPublicDemo: () => void;
}

const FEATURES = [
  {
    icon: Users,
    title: 'Roster & Configurable Roles',
    body: 'Organize members, avatars, preferred play times, bios, and custom role labels without a bloated permission engine.',
  },
  {
    icon: CalendarClock,
    title: 'Time-Zone-Aware Events & RSVPs',
    body: 'Keep each event’s original IANA time zone alongside local viewer conversion, capacity limits, and manual RSVP lists.',
  },
  {
    icon: Megaphone,
    title: 'Announcements & Resources',
    body: 'Pin updates, categorize guides, servers, voice links, and rules with strict http(s) URL validation.',
  },
  {
    icon: ShieldCheck,
    title: 'Allowlist Privacy Export',
    body: 'Private contacts, moderation notes, hidden profiles, and private events are excluded by design using an explicit allowlist.',
  },
  {
    icon: HardDrive,
    title: 'Local-First IndexedDB & Backups',
    body: 'Your working data stays in your browser with versioned JSON export/import and safe schema validation.',
  },
  {
    icon: Globe,
    title: 'Free GitHub Pages Publishing',
    body: 'Export a self-contained static HTML page or sanitized JSON snapshot — no paid servers, databases, or API keys.',
  },
];

export function LandingPage({ onOpenApp, onOpenPublicDemo }: LandingPageProps) {
  return (
    <div className="landing">
      <a href="#landing-main" className="skip-link">
        Skip to main content
      </a>

      <header className="landing-nav">
        <div className="brand-link">
          <ClubhouseCrest size={34} />
          <span>Guildly</span>
        </div>
        <nav className="landing-nav-links" aria-label="Primary links">
          <a href="#features" className="btn btn-ghost btn-sm">
            Features
          </a>
          <a href="#privacy" className="btn btn-ghost btn-sm">
            Privacy
          </a>
          <a href="#quickstart" className="btn btn-ghost btn-sm">
            Quick Start
          </a>
          <a
            href="https://github.com/Patatatat/Guildly"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm"
          >
            <Code2 size={15} />
            GitHub
          </a>
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenApp}>
            Open Workspace
          </button>
        </nav>
      </header>

      <main id="landing-main" tabIndex={-1}>
        <section className="landing-hero">
          <div>
            <span className="badge badge-public">
              <ShieldCheck size={12} />
              Open Source · MIT · Local-First MVP
            </span>
            <h1>A warm, simple clubhouse for your guild — without leaking private notes.</h1>
            <p>
              Guildly helps gaming groups, tabletop clubs, and online communities organize rosters,
              roles, announcements, time-zone-aware events, and resources locally in the browser,
              then publish a sanitized read-only guild page on GitHub Pages.
            </p>
            <div className="landing-cta-row">
              <button type="button" className="btn btn-primary" onClick={onOpenApp}>
                <LayoutDashboard size={16} />
                Open Organizer Workspace
              </button>
              <button type="button" className="btn btn-emerald" onClick={onOpenPublicDemo}>
                <Eye size={16} />
                View Static Public Guild Demo
              </button>
              <a
                href="https://github.com/Patatatat/Guildly"
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
              >
                <Code2 size={16} />
                Source on GitHub
                <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <div className="card form-stack" aria-label="Approved Direction B visual concept">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <span className="nav-label" style={{ padding: 0, margin: 0 }}>
                Friendly Community Clubhouse
              </span>
              <span className="badge badge-public">PlanVisual · Direction B</span>
            </div>

            <img
              src={`${import.meta.env.BASE_URL}assets/direction-b-concept.jpg`}
              alt="Guildly Direction B Friendly Community Clubhouse design concept showing both the Organizer Dashboard and the Public Read-Only Guild Page"
              className="concept-showcase-img"
            />

            <div className="two-col-grid" style={{ gap: '0.65rem' }}>
              <div className="private-inline-box">
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Lock size={13} />
                  Local Workspace (IndexedDB)
                </strong>
                <span>Private notes, hidden profiles &amp; contacts never leave your browser.</span>
              </div>
              <div
                style={{
                  padding: '0.55rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(63, 118, 92, 0.35)',
                  background: '#eef5f1',
                  fontSize: '0.79rem',
                  color: 'var(--accent-emerald-text)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.22rem',
                }}
              >
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Globe size={13} />
                  Static Public Guild Page
                </strong>
                <span>Sanitized allowlist snapshot ready for free GitHub Pages hosting.</span>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="landing-section">
          <h2>Built for small communities replacing scattered spreadsheets</h2>
          <p className="landing-section-sub">
            Keep everything an organizer needs in one fast, accessible static web app with zero
            tracking and zero subscription costs.
          </p>
          <div className="card-grid">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article key={feat.title} className="card">
                  <div
                    style={{
                      width: '2.4rem',
                      height: '2.4rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--accent-primary-soft)',
                      color: 'var(--accent-primary-text)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '0.75rem',
                    }}
                    aria-hidden="true"
                  >
                    <Icon size={18} />
                  </div>
                  <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.05rem' }}>{feat.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {feat.body}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="privacy" className="landing-section">
          <div className="two-col-grid">
            <div className="card form-stack">
              <h2 className="card-title">
                <ShieldCheck size={19} color="var(--accent-emerald)" />
                Honest MVP Scope
              </h2>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Guildly v0.1 is a <strong>single-organizer, local-first</strong> web app. It does
                not pretend to be a hosted multi-user SaaS.
              </p>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: '1.2rem',
                  fontSize: '0.88rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.3rem',
                }}
              >
                <li>No real-time multi-user sync or hosted database</li>
                <li>No user accounts, OAuth login, or Discord bots</li>
                <li>No live chat, push notifications, or telemetry</li>
                <li>Public pages are static snapshots exported by the organizer</li>
              </ul>
            </div>

            <div className="card form-stack">
              <h2 className="card-title">
                <Palette size={19} color="var(--accent-primary)" />
                Visual Direction (PlanVisual Approved)
              </h2>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Selected visual direction:{' '}
                <strong>Direction B — Friendly Community Clubhouse</strong>. Warm cream surfaces,
                rounded white cards, terracotta and sage accents, and a cozy crest emblem.
              </p>
              <p className="field-hint" style={{ margin: 0 }}>
                Explored alongside Directions A (Modern Gaming Guild Dashboard) and C (Minimal
                Event-and-Roster Organizer) on our{' '}
                <a
                  href="https://planitvisually.com/b/guildly-visual-direction"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  PlanVisual board
                </a>
                . See full notes in{' '}
                <a
                  href="https://github.com/Patatatat/Guildly/blob/main/docs/design-decisions.md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  docs/design-decisions.md
                </a>
                .
              </p>
            </div>
          </div>
        </section>

        <section id="quickstart" className="landing-section">
          <h2>Run locally or deploy your own guild page</h2>
          <p className="landing-section-sub">
            Requires Node.js 22+ and npm. No environment variables or API keys needed.
          </p>
          <div className="card form-stack">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
              <Terminal size={17} aria-hidden="true" />
              Local Setup Commands
            </div>
            <pre className="json-preview" style={{ maxHeight: 'none' }}>{`git clone https://github.com/Patatatat/Guildly.git
cd Guildly
npm install
npm run dev          # start local workspace
npm run test         # run unit, privacy canary, backup, db & E2E tests
npm run build:pages  # build static bundle for GitHub Pages`}</pre>
            <div className="header-actions">
              <button type="button" className="btn btn-primary" onClick={onOpenApp}>
                <Archive size={15} />
                Try It in Your Browser
              </button>
              <a
                href="https://github.com/Patatatat/Guildly/blob/main/README.md"
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
              >
                <BookOpen size={15} />
                Read Documentation
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>Guildly · Open-source under the MIT License · Zero tracking or paid APIs</span>
        <span style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <a href="https://github.com/Patatatat/Guildly" target="_blank" rel="noopener noreferrer">
            Repository
          </a>
          <a
            href="https://github.com/Patatatat/Guildly/blob/main/docs/licenses.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            Licenses
          </a>
          <a
            href="https://github.com/Patatatat/Guildly/blob/main/docs/design-decisions.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            Design Decisions
          </a>
        </span>
      </footer>
    </div>
  );
}
