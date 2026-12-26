import { useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { parseAndValidateBackup, serializeBackup } from '../lib/backup';
import { createId } from '../lib/ids';
import type { GuildWorkspace } from '../types/workspace';

interface BackupViewProps {
  workspaces: GuildWorkspace[];
  activeWorkspace: GuildWorkspace;
  onImportAdd: (imported: GuildWorkspace[]) => void;
  onImportReplace: (imported: GuildWorkspace[]) => void;
  onResetSample: () => void;
}

function downloadJson(filename: string, contents: string) {
  const blob = new Blob([contents], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function BackupView({
  workspaces,
  activeWorkspace,
  onImportAdd,
  onImportReplace,
  onResetSample,
}: BackupViewProps) {
  const [importMode, setImportMode] = useState<'add' | 'replace'>('add');
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'success' | 'error' | 'warning';
    text: string;
    warnings?: string[];
  } | null>(null);

  const handleExportCurrent = () => {
    const slug =
      activeWorkspace.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'guild';
    downloadJson(`${slug}-guildly-backup-v1.json`, serializeBackup([activeWorkspace]));
    setStatusMessage({
      kind: 'success',
      text: `Exported backup for "${activeWorkspace.name}" (includes private organizer fields — keep this file private).`,
    });
  };

  const handleExportAll = () => {
    downloadJson('guildly-all-workspaces-backup-v1.json', serializeBackup(workspaces));
    setStatusMessage({
      kind: 'success',
      text: `Exported backup containing ${workspaces.length} workspace(s) (includes private fields — do not commit to a public repo).`,
    });
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseAndValidateBackup(text);
      if (!result.ok) {
        setStatusMessage({ kind: 'error', text: result.error });
        return;
      }

      if (importMode === 'replace') {
        if (
          !window.confirm(
            `Replace ALL existing local workspaces with ${result.workspaces.length} workspace(s) from "${file.name}"?`
          )
        ) {
          return;
        }
        onImportReplace(result.workspaces);
        setStatusMessage({
          kind: result.warnings.length > 0 ? 'warning' : 'success',
          text: `Replaced local database with ${result.workspaces.length} validated workspace(s).`,
          warnings: result.warnings,
        });
      } else {
        const cloned = result.workspaces.map((ws) => ({
          ...ws,
          id: createId('guild'),
          name: workspaces.some((existing) => existing.name === ws.name)
            ? `${ws.name} (Imported)`
            : ws.name,
        }));
        onImportAdd(cloned);
        setStatusMessage({
          kind: result.warnings.length > 0 ? 'warning' : 'success',
          text: `Imported ${cloned.length} workspace(s) into your local IndexedDB store.`,
          warnings: result.warnings,
        });
      }
    } catch {
      setStatusMessage({
        kind: 'error',
        text: 'Could not read the selected file. Please choose a valid JSON backup.',
      });
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Backup &amp; Restore</h1>
          <p className="page-subtitle">
            Export versioned JSON backups of your local IndexedDB workspaces or restore from a
            previous backup. Imported files are strictly validated before any data changes.
          </p>
        </div>
      </div>

      <div className="callout callout-warning">
        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
        <div>
          <strong>Keep full backups private:</strong> Unlike the public export in{' '}
          <strong>Publish Guild Page</strong>, full JSON backups include private contact details,
          moderation notes, hidden profiles, and private events. Never commit them to a public Git
          repository.
        </div>
      </div>

      {statusMessage && (
        <div
          className={`callout ${
            statusMessage.kind === 'error'
              ? 'callout-danger'
              : statusMessage.kind === 'warning'
                ? 'callout-warning'
                : 'callout-success'
          }`}
          role="status"
        >
          {statusMessage.kind === 'success' ? (
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          ) : (
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          )}
          <div>
            <strong>{statusMessage.text}</strong>
            {statusMessage.warnings && statusMessage.warnings.length > 0 && (
              <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.2rem' }}>
                {statusMessage.warnings.map((w, idx) => (
                  <li key={`${idx}-${w}`}>{w}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="two-col-grid">
        <section className="card form-stack">
          <h2 className="card-title">
            <Download size={18} aria-hidden="true" />
            Export Versioned Backup (JSON v1)
          </h2>
          <p className="field-hint" style={{ margin: 0 }}>
            Save a copy of your local workspace data to move between browsers or safeguard against
            clearing browser site data.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <button type="button" className="btn btn-primary" onClick={handleExportCurrent}>
              <Download size={15} />
              Export Current Guild ({activeWorkspace.name})
            </button>
            <button type="button" className="btn" onClick={handleExportAll}>
              <Download size={15} />
              Export All Workspaces ({workspaces.length})
            </button>
          </div>
        </section>

        <section className="card form-stack">
          <h2 className="card-title">
            <Upload size={18} aria-hidden="true" />
            Import Backup File
          </h2>
          <div className="field">
            <label htmlFor="import-mode">Import mode</label>
            <select
              id="import-mode"
              className="select"
              value={importMode}
              onChange={(e) => setImportMode(e.target.value as 'add' | 'replace')}
            >
              <option value="add">Add as new workspace(s) (keep existing)</option>
              <option value="replace">Replace all local workspaces</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="backup-file-input">Choose Guildly JSON backup</label>
            <input
              id="backup-file-input"
              type="file"
              accept="application/json,.json"
              className="input"
              onChange={handleFileChange}
            />
            <span className="field-hint">
              Validates schema version, rejects unsafe object keys, and strips unsafe link protocols.
            </span>
          </div>
        </section>
      </div>

      <section className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h2 className="card-title">Reset to Fictional Sample Guild</h2>
          <p className="field-hint" style={{ margin: '0.25rem 0 0' }}>
            Restore the built-in &ldquo;Starlight Vanguard&rdquo; demo guild with fictional members,
            events across time zones, and example private fields.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => {
            if (
              window.confirm(
                'Reset all local Guildly data back to the fictional Starlight Vanguard sample guild?'
              )
            ) {
              onResetSample();
              setStatusMessage({
                kind: 'success',
                text: 'Local database reset to the fictional Starlight Vanguard sample guild.',
              });
            }
          }}
        >
          <RotateCcw size={15} />
          Reset Sample Data
        </button>
      </section>
    </>
  );
}
