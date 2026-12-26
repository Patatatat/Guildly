import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Download,
  Eye,
  FileCode2,
  ShieldCheck,
} from 'lucide-react';
import {
  buildPublicGuildSnapshot,
  serializePublicSnapshot,
  summarizeExclusions,
} from '../lib/publicExport';
import { generateStandalonePublicHtml } from '../lib/staticPageGenerator';
import type { GuildWorkspace, PublishConfig } from '../types/workspace';
import { PublicGuildView } from '../components/PublicGuildView';

interface PublishViewProps {
  workspace: GuildWorkspace;
  onUpdateWorkspace: (next: GuildWorkspace) => void;
}

const ALLOWLIST_GROUPS: Array<{
  heading: string;
  items: Array<{ key: keyof PublishConfig; label: string; hint?: string }>;
}> = [
  {
    heading: 'Guild Identity',
    items: [
      { key: 'includeDescription', label: 'Description' },
      { key: 'includeCategory', label: 'Game / category' },
      { key: 'includeRegion', label: 'Region' },
      { key: 'includeTimeZone', label: 'Default time zone' },
      { key: 'includeIconAndBanner', label: 'Emblem icon & banner preset' },
    ],
  },
  {
    heading: 'Roles & Public Roster',
    items: [
      { key: 'includeRoles', label: 'Role definitions & descriptions' },
      { key: 'includeRoster', label: 'Non-hidden roster members' },
      { key: 'includeMemberAvatar', label: 'Member avatar initials' },
      { key: 'includeMemberStatus', label: 'Member status badge' },
      { key: 'includeMemberPlayTimes', label: 'Preferred play times' },
      { key: 'includeMemberBio', label: 'Member short bio' },
      { key: 'includeMemberProfileLinks', label: 'Validated public profile links' },
    ],
  },
  {
    heading: 'Content & Events',
    items: [
      { key: 'includeAnnouncements', label: 'Public announcements' },
      { key: 'includeEvents', label: 'Public events & time zones' },
      { key: 'includeEventAttendanceCount', label: 'RSVP counts (going/maybe/waitlist)' },
      {
        key: 'includeEventAttendeeNames',
        label: 'Public attendee display names',
        hint: 'Hidden members are still excluded automatically.',
      },
      { key: 'includeResources', label: 'Public resource board links' },
    ],
  },
];

function downloadFile(filename: string, contents: string, mimeType: string) {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function PublishView({ workspace, onUpdateWorkspace }: PublishViewProps) {
  const [previewTab, setPreviewTab] = useState<'page' | 'json'>('page');
  const [feedback, setFeedback] = useState<string | null>(null);

  const snapshot = useMemo(
    () => buildPublicGuildSnapshot(workspace, workspace.publishConfig),
    [workspace]
  );

  const serializedJson = useMemo(() => serializePublicSnapshot(snapshot), [snapshot]);
  const exclusions = useMemo(() => summarizeExclusions(workspace), [workspace]);

  const toggleField = (key: keyof PublishConfig) => {
    onUpdateWorkspace({
      ...workspace,
      publishConfig: {
        ...workspace.publishConfig,
        [key]: !workspace.publishConfig[key],
      },
    });
    setFeedback(null);
  };

  const handleExportJson = () => {
    const slug = workspace.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'guild';
    downloadFile(`${slug}-public-guild.json`, serializedJson, 'application/json;charset=utf-8');
    setFeedback('Exported sanitized public JSON snapshot.');
  };

  const handleExportHtml = () => {
    const slug = workspace.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'guild';
    const html = generateStandalonePublicHtml(snapshot);
    downloadFile(`${slug}-public-index.html`, html, 'text/html;charset=utf-8');
    setFeedback('Exported standalone static HTML page ready for GitHub Pages.');
  };

  const enablePublicVisibility = () => {
    onUpdateWorkspace({ ...workspace, publicVisibility: 'public' });
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Publish Guild Page</h1>
          <p className="page-subtitle">
            Choose the exact allowlisted fields for your static read-only public guild page. Inspect
            the sanitized preview and JSON before exporting to GitHub Pages.
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn" onClick={handleExportJson}>
            <Download size={15} />
            Export public-guild.json
          </button>
          <button type="button" className="btn btn-emerald" onClick={handleExportHtml}>
            <FileCode2 size={15} />
            Export static HTML page
          </button>
        </div>
      </div>

      {workspace.publicVisibility === 'private' && (
        <div className="callout callout-warning">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', width: '100%' }}>
            <span>
              <strong>Workspace is currently set to Private.</strong> You can still inspect the
              preview below, or switch visibility to Public when you are ready to publish.
            </span>
            <button type="button" className="btn btn-sm" onClick={enablePublicVisibility}>
              Enable Public Visibility
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div className="callout callout-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>{feedback}</span>
        </div>
      )}

      <div className="callout callout-success">
        <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} aria-hidden="true" />
        <div>
          <strong>Privacy Allowlist Protection Active — Automatically Excluded:</strong>{' '}
          {exclusions.hiddenMembersExcluded} hidden member(s),{' '}
          {exclusions.hiddenAttendeesExcluded} hidden attendee name(s),{' '}
          {exclusions.privateAnnouncementsExcluded} private announcement(s),{' '}
          {exclusions.privateEventsExcluded} private event(s),{' '}
          {exclusions.privateResourcesExcluded} private resource(s), and{' '}
          {exclusions.privateNoteFieldsExcluded} non-empty private contact/moderation/note field(s).
        </div>
      </div>

      <div className="publish-grid">
        <section className="card form-stack" aria-label="Public field allowlist">
          <h2 className="card-title">Explicit Public Allowlist</h2>
          <p className="field-hint" style={{ margin: 0 }}>
            Only checked fields are copied into the exported snapshot. Private organizer fields
            cannot be enabled here.
          </p>

          {ALLOWLIST_GROUPS.map((group) => (
            <div key={group.heading} className="stack-list" style={{ gap: '0.5rem' }}>
              <div className="nav-label" style={{ padding: 0, marginTop: '0.35rem' }}>
                {group.heading}
              </div>
              {group.items.map((item) => (
                <label key={item.key} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={Boolean(workspace.publishConfig[item.key])}
                    onChange={() => toggleField(item.key)}
                  />
                  <span>
                    {item.label}
                    {item.hint && (
                      <span className="field-hint" style={{ display: 'block' }}>
                        {item.hint}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          ))}

          <div className="card-elevated" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <strong style={{ display: 'block', marginBottom: '0.35rem', color: 'var(--text-primary)' }}>
              Publish on GitHub Pages (Free)
            </strong>
            <ol style={{ margin: 0, paddingLeft: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <li>Export the standalone HTML file and rename it to <code>index.html</code>.</li>
              <li>Commit it to a public GitHub repository (or a <code>docs/</code> folder).</li>
              <li>Enable GitHub Pages in repository <strong>Settings → Pages</strong>.</li>
              <li>Your local IndexedDB database is never uploaded.</li>
            </ol>
          </div>
        </section>

        <section className="card form-stack" aria-label="Public page preview">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div className="tabs" role="tablist" aria-label="Preview format">
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'page'}
                className={`tab-btn${previewTab === 'page' ? ' active' : ''}`}
                onClick={() => setPreviewTab('page')}
              >
                <Eye size={13} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
                Public Page Preview
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'json'}
                className={`tab-btn${previewTab === 'json' ? ' active' : ''}`}
                onClick={() => setPreviewTab('json')}
              >
                <Code2 size={13} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
                Sanitized JSON
              </button>
            </div>
            <span className="badge badge-public">Exact export output</span>
          </div>

          {previewTab === 'page' ? (
            <PublicGuildView snapshot={snapshot} compactHeader />
          ) : (
            <pre className="json-preview" aria-label="Sanitized public JSON preview">
              {serializedJson}
            </pre>
          )}
        </section>
      </div>
    </>
  );
}
