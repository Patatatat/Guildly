import { useEffect, useState } from 'react';
import { ArrowLeft, LayoutDashboard, ShieldCheck } from 'lucide-react';
import type { PublicGuildSnapshot } from '../types/public';
import { PublicGuildView } from '../components/PublicGuildView';

interface PublicDemoPageProps {
  onGoHome: () => void;
  onOpenApp: () => void;
}

export function PublicDemoPage({ onGoHome, onOpenApp }: PublicDemoPageProps) {
  const [snapshot, setSnapshot] = useState<PublicGuildSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const url = `${import.meta.env.BASE_URL}sample-public-guild.json`;
    fetch(url)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Could not load static snapshot (${res.status}).`);
        }
        return res.json() as Promise<PublicGuildSnapshot>;
      })
      .then((data) => {
        if (!cancelled) {
          setSnapshot(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load public demo snapshot.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-canvas)' }}>
      <header
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          padding: '0.85rem 1.25rem',
        }}
      >
        <div
          style={{
            maxWidth: 1020,
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShieldCheck size={18} color="var(--accent-emerald)" aria-hidden="true" />
            <strong style={{ fontSize: '0.95rem' }}>
              Static Public Guild Demo (sanitized snapshot JSON)
            </strong>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm" onClick={onGoHome}>
              <ArrowLeft size={14} />
              Landing Page
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenApp}>
              <LayoutDashboard size={14} />
              Open Organizer Workspace
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1020, margin: '0 auto', padding: '1.75rem 1.25rem 3rem' }}>
        {error ? (
          <div className="callout callout-danger">{error}</div>
        ) : !snapshot ? (
          <div className="card">Loading static public guild snapshot...</div>
        ) : (
          <PublicGuildView snapshot={snapshot} />
        )}
      </main>
    </div>
  );
}
