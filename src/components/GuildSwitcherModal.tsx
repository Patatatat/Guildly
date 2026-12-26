import { useEffect, useState, type FormEvent } from 'react';
import { Check, Lock, Plus, Trash2 } from 'lucide-react';
import { createId } from '../lib/ids';
import { COMMON_TIME_ZONES } from '../lib/timezone';
import {
  DEFAULT_PUBLISH_CONFIG,
  type BannerPreset,
  type GuildWorkspace,
  type IconPreset,
  type PublicVisibility,
} from '../types/workspace';
import { BANNER_PRESET_OPTIONS, GuildIcon, ICON_PRESET_OPTIONS } from './GuildVisuals';
import { Modal } from './Modal';

interface GuildSwitcherModalProps {
  open: boolean;
  workspaces: GuildWorkspace[];
  activeWorkspace: GuildWorkspace;
  onClose: () => void;
  onSelectWorkspace: (id: string) => void;
  onSaveWorkspace: (workspace: GuildWorkspace) => void;
  onDeleteWorkspace: (id: string) => void;
}

type Mode = 'list' | 'create' | 'edit';

const DEFAULT_ROLES = [
  { id: 'role_owner', name: 'Owner', description: 'Maintains the workspace and static public page.', color: '#f59e0b', sortOrder: 1 },
  { id: 'role_officer', name: 'Officer', description: 'Coordinates events and mentors members.', color: '#6366f1', sortOrder: 2 },
  { id: 'role_moderator', name: 'Moderator', description: 'Supports community guidelines and welcoming sessions.', color: '#10b981', sortOrder: 3 },
  { id: 'role_member', name: 'Member', description: 'Active community participant.', color: '#38bdf8', sortOrder: 4 },
  { id: 'role_recruit', name: 'Recruit', description: 'New member getting oriented.', color: '#a78bfa', sortOrder: 5 },
];

export function GuildSwitcherModal({
  open,
  workspaces,
  activeWorkspace,
  onClose,
  onSelectWorkspace,
  onSaveWorkspace,
  onDeleteWorkspace,
}: GuildSwitcherModalProps) {
  const [mode, setMode] = useState<Mode>('list');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Gaming Community');
  const [region, setRegion] = useState('North America');
  const [timeZone, setTimeZone] = useState('UTC');
  const [icon, setIcon] = useState<IconPreset>('shield');
  const [banner, setBanner] = useState<BannerPreset>('nebula');
  const [publicVisibility, setPublicVisibility] = useState<PublicVisibility>('public');
  const [internalNotes, setInternalNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setMode('list');
      setError('');
    }
  }, [open]);

  const startCreate = () => {
    setMode('create');
    setName('');
    setDescription('');
    setCategory('Gaming Community');
    setRegion('Global');
    setTimeZone('UTC');
    setIcon('shield');
    setBanner('emerald');
    setPublicVisibility('public');
    setInternalNotes('');
    setError('');
  };

  const startEdit = (ws: GuildWorkspace) => {
    setMode('edit');
    setName(ws.name);
    setDescription(ws.description);
    setCategory(ws.category);
    setRegion(ws.region);
    setTimeZone(ws.timeZone);
    setIcon(ws.icon);
    setBanner(ws.banner);
    setPublicVisibility(ws.publicVisibility);
    setInternalNotes(ws.internalNotes);
    setError('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Guild name is required.');
      return;
    }

    const now = new Date().toISOString();
    if (mode === 'create') {
      const created: GuildWorkspace = {
        id: createId('guild'),
        name: trimmedName,
        description: description.trim(),
        category: category.trim() || 'Community',
        region: region.trim() || 'Global',
        timeZone,
        icon,
        banner,
        publicVisibility,
        internalNotes: internalNotes.trim(),
        roles: DEFAULT_ROLES.map((role) => ({ ...role, id: createId('role') })),
        members: [],
        announcements: [],
        events: [],
        resources: [],
        publishConfig: { ...DEFAULT_PUBLISH_CONFIG },
        createdAt: now,
        updatedAt: now,
      };
      onSaveWorkspace(created);
      onSelectWorkspace(created.id);
      onClose();
      return;
    }

    const updated: GuildWorkspace = {
      ...activeWorkspace,
      name: trimmedName,
      description: description.trim(),
      category: category.trim() || 'Community',
      region: region.trim() || 'Global',
      timeZone,
      icon,
      banner,
      publicVisibility,
      internalNotes: internalNotes.trim(),
      updatedAt: now,
    };
    onSaveWorkspace(updated);
    onClose();
  };

  const title =
    mode === 'create'
      ? 'Create Guild Workspace'
      : mode === 'edit'
        ? `Edit ${activeWorkspace.name}`
        : 'Guild Workspaces';

  return (
    <Modal open={open} title={title} onClose={onClose}>
      {mode === 'list' ? (
        <div className="form-stack">
          <div className="stack-list">
            {workspaces.map((ws) => {
              const isCurrent = ws.id === activeWorkspace.id;
              return (
                <div
                  key={ws.id}
                  className="card-elevated"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.85rem',
                    borderColor: isCurrent ? 'rgba(99, 102, 241, 0.6)' : undefined,
                  }}
                >
                  <GuildIcon preset={ws.icon} banner={ws.banner} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <strong>{ws.name}</strong>
                      <span
                        className={`badge ${ws.publicVisibility === 'public' ? 'badge-public' : 'badge-private'}`}
                      >
                        {ws.publicVisibility === 'public' ? 'Public page enabled' : 'Private only'}
                      </span>
                    </div>
                    <div className="field-hint">
                      {ws.category} · {ws.region} · {ws.timeZone} · {ws.members.length} members
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {isCurrent ? (
                      <button type="button" className="btn btn-sm" onClick={() => startEdit(ws)}>
                        Edit
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          onSelectWorkspace(ws.id);
                          onClose();
                        }}
                      >
                        <Check size={14} />
                        Open
                      </button>
                    )}
                    {workspaces.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        aria-label={`Delete ${ws.name}`}
                        onClick={() => {
                          if (window.confirm(`Delete guild workspace "${ws.name}" from local storage?`)) {
                            onDeleteWorkspace(ws.id);
                          }
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={startCreate}>
              <Plus size={16} />
              Create New Guild
            </button>
            <button type="button" className="btn" onClick={() => startEdit(activeWorkspace)}>
              Edit Current Guild Settings
            </button>
          </div>
        </div>
      ) : (
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="guild-name">Guild name</label>
            <input
              id="guild-name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Starlight Vanguard"
              required
            />
            {error && <span className="field-error">{error}</span>}
          </div>

          <div className="field">
            <label htmlFor="guild-desc">Description</label>
            <textarea
              id="guild-desc"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary of your guild or community."
            />
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="guild-category">Game / category</label>
              <input
                id="guild-category"
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Co-op RPG, Tabletop Club, Study Group"
              />
            </div>
            <div className="field">
              <label htmlFor="guild-region">Region</label>
              <input
                id="guild-region"
                className="input"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="North America / Global"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="guild-tz">Default time zone</label>
              <select
                id="guild-tz"
                className="select"
                value={timeZone}
                onChange={(e) => setTimeZone(e.target.value)}
              >
                {COMMON_TIME_ZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="guild-visibility">Public export visibility</label>
              <select
                id="guild-visibility"
                className="select"
                value={publicVisibility}
                onChange={(e) => setPublicVisibility(e.target.value as PublicVisibility)}
              >
                <option value="public">Public (ready for read-only export)</option>
                <option value="private">Private (hold back from publishing)</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="guild-icon">Emblem icon (placeholder)</label>
              <select
                id="guild-icon"
                className="select"
                value={icon}
                onChange={(e) => setIcon(e.target.value as IconPreset)}
              >
                {ICON_PRESET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="guild-banner">Banner theme (placeholder)</label>
              <select
                id="guild-banner"
                className="select"
                value={banner}
                onChange={(e) => setBanner(e.target.value as BannerPreset)}
              >
                {BANNER_PRESET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset className="private-fieldset">
            <legend>
              <Lock size={12} />
              Private Organizer Field (Never Published)
            </legend>
            <div className="field">
              <label htmlFor="guild-internal-notes">Internal notes</label>
              <textarea
                id="guild-internal-notes"
                className="textarea"
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Organizer reminders, scheduling notes, or backup cadence. Excluded from public exports."
              />
            </div>
          </fieldset>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn" onClick={() => setMode('list')}>
              Back
            </button>
            <button type="submit" className="btn btn-primary">
              {mode === 'create' ? 'Create Guild' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
