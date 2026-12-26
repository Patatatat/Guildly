import { useMemo, useState, type FormEvent } from 'react';
import {
  Clock,
  ExternalLink,
  EyeOff,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { createId } from '../lib/ids';
import { getInitials, sanitizeHttpUrl } from '../lib/sanitize';
import type {
  GuildMember,
  GuildWorkspace,
  MemberStatus,
  ProfileLink,
} from '../types/workspace';
import { Modal } from '../components/Modal';

interface RosterViewProps {
  workspace: GuildWorkspace;
  onUpdateWorkspace: (next: GuildWorkspace) => void;
}

const STATUS_OPTIONS: Array<{ value: MemberStatus; label: string }> = [
  { value: 'active', label: 'Active' },
  { value: 'away', label: 'Away' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'alumni', label: 'Alumni' },
];

export function RosterView({ workspace, onUpdateWorkspace }: RosterViewProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GuildMember | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [roleId, setRoleId] = useState('');
  const [status, setStatus] = useState<MemberStatus>('active');
  const [preferredPlayTimes, setPreferredPlayTimes] = useState('');
  const [bio, setBio] = useState('');
  const [profileLinks, setProfileLinks] = useState<ProfileLink[]>([]);
  const [isHidden, setIsHidden] = useState(false);
  const [privateContact, setPrivateContact] = useState('');
  const [moderationNotes, setModerationNotes] = useState('');
  const [formError, setFormError] = useState('');

  const rolesSorted = useMemo(
    () => [...workspace.roles].sort((a, b) => a.sortOrder - b.sortOrder),
    [workspace.roles]
  );

  const roleMap = useMemo(
    () => new Map(workspace.roles.map((role) => [role.id, role])),
    [workspace.roles]
  );

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return workspace.members.filter((member) => {
      if (roleFilter !== 'all' && member.roleId !== roleFilter) {
        return false;
      }
      if (statusFilter !== 'all' && member.status !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        member.displayName.toLowerCase().includes(query) ||
        member.bio.toLowerCase().includes(query) ||
        member.preferredPlayTimes.toLowerCase().includes(query)
      );
    });
  }, [workspace.members, search, roleFilter, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setDisplayName('');
    setAvatar('');
    setRoleId(rolesSorted[rolesSorted.length - 1]?.id ?? '');
    setStatus('active');
    setPreferredPlayTimes('');
    setBio('');
    setProfileLinks([]);
    setIsHidden(false);
    setPrivateContact('');
    setModerationNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (member: GuildMember) => {
    setEditing(member);
    setDisplayName(member.displayName);
    setAvatar(member.avatar);
    setRoleId(member.roleId);
    setStatus(member.status);
    setPreferredPlayTimes(member.preferredPlayTimes);
    setBio(member.bio);
    setProfileLinks(member.profileLinks.map((link) => ({ ...link })));
    setIsHidden(member.isHidden);
    setPrivateContact(member.privateContact);
    setModerationNotes(member.moderationNotes);
    setFormError('');
    setModalOpen(true);
  };

  const addLinkRow = () => {
    setProfileLinks((prev) => [...prev, { id: createId('lnk'), label: '', url: '' }]);
  };

  const updateLinkRow = (id: string, patch: Partial<ProfileLink>) => {
    setProfileLinks((prev) => prev.map((link) => (link.id === id ? { ...link, ...patch } : link)));
  };

  const removeLinkRow = (id: string) => {
    setProfileLinks((prev) => prev.filter((link) => link.id !== id));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setFormError('Display name is required.');
      return;
    }

    const sanitizedLinks: ProfileLink[] = [];
    for (const link of profileLinks) {
      const label = link.label.trim();
      const rawUrl = link.url.trim();
      if (!label && !rawUrl) {
        continue;
      }
      const safeUrl = sanitizeHttpUrl(rawUrl);
      if (!safeUrl) {
        setFormError(`Invalid profile link URL "${rawUrl}". Use an http:// or https:// address.`);
        return;
      }
      sanitizedLinks.push({
        id: link.id,
        label: label || safeUrl,
        url: safeUrl,
      });
    }

    const memberPayload: GuildMember = {
      id: editing ? editing.id : createId('mem'),
      displayName: trimmedName,
      avatar: avatar.trim().slice(0, 3).toUpperCase() || getInitials(trimmedName),
      roleId: roleId || rolesSorted[0]?.id || '',
      status,
      preferredPlayTimes: preferredPlayTimes.trim(),
      bio: bio.trim(),
      profileLinks: sanitizedLinks,
      isHidden,
      privateContact: privateContact.trim(),
      moderationNotes: moderationNotes.trim(),
    };

    const nextMembers = editing
      ? workspace.members.map((m) => (m.id === editing.id ? memberPayload : m))
      : [...workspace.members, memberPayload];

    onUpdateWorkspace({
      ...workspace,
      members: nextMembers,
    });
    setModalOpen(false);
  };

  const handleDelete = (member: GuildMember) => {
    if (!window.confirm(`Remove "${member.displayName}" from the roster?`)) {
      return;
    }
    onUpdateWorkspace({
      ...workspace,
      members: workspace.members.filter((m) => m.id !== member.id),
    });
  };

  const hiddenCount = workspace.members.filter((m) => m.isHidden).length;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Roster</h1>
          <p className="page-subtitle">
            Manage guild members, preferred play times, and public bios. Private contact details,
            moderation notes, and hidden profiles are never included in public exports.
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <UserPlus size={16} />
            Add Member
          </button>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-input-wrap">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              className="input"
              aria-label="Search roster"
              placeholder="Search by display name, bio, or play time..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 150 }}
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All roles</option>
            {rolesSorted.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 140 }}
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field-hint" style={{ marginTop: '0.65rem' }}>
          Showing {filteredMembers.length} of {workspace.members.length} members
          {hiddenCount > 0 ? ` (${hiddenCount} hidden from public export)` : ''}.
        </div>
      </div>

      {filteredMembers.length === 0 ? (
        <div className="empty-state">
          <h3>No matching members</h3>
          <p>Add a fictional or community member to populate your guild roster.</p>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Add Member
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {filteredMembers.map((member) => {
            const role = roleMap.get(member.roleId);
            return (
              <article key={member.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <span
                    className="avatar"
                    style={{ borderColor: role?.color ?? 'var(--border-strong)' }}
                    aria-hidden="true"
                  >
                    {member.avatar || getInitials(member.displayName)}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1rem' }}>{member.displayName}</strong>
                      {member.isHidden && (
                        <span className="badge badge-private" title="Excluded from public exports">
                          <EyeOff size={11} />
                          Hidden
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.3rem', flexWrap: 'wrap' }}>
                      {role && (
                        <span className="role-pill">
                          <span className="role-dot" style={{ background: role.color }} />
                          {role.name}
                        </span>
                      )}
                      <span
                        className={`badge ${member.status === 'active' ? 'badge-public' : 'badge-neutral'}`}
                      >
                        {member.status}
                      </span>
                    </div>
                  </div>
                </div>

                {member.bio && (
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {member.bio}
                  </p>
                )}

                {member.preferredPlayTimes && (
                  <div className="field-hint" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Clock size={13} aria-hidden="true" />
                    {member.preferredPlayTimes}
                  </div>
                )}

                {member.profileLinks.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {member.profileLinks.map((link) => {
                      const safeUrl = sanitizeHttpUrl(link.url);
                      if (!safeUrl) {
                        return null;
                      }
                      return (
                        <a
                          key={link.id}
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="badge badge-info"
                        >
                          {link.label}
                          <ExternalLink size={11} />
                        </a>
                      );
                    })}
                  </div>
                )}

                {(member.privateContact || member.moderationNotes) && (
                  <div
                    style={{
                      padding: '0.55rem 0.7rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px dashed rgba(245, 158, 11, 0.45)',
                      background: 'rgba(245, 158, 11, 0.06)',
                      fontSize: '0.78rem',
                      color: '#fde68a',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700 }}>
                      <Lock size={11} />
                      Private (never published)
                    </span>
                    {member.privateContact && <span>Contact: {member.privateContact}</span>}
                    {member.moderationNotes && <span>Notes: {member.moderationNotes}</span>}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.45rem', marginTop: 'auto' }}>
                  <button type="button" className="btn btn-sm" onClick={() => openEdit(member)}>
                    <Pencil size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(member)}
                    aria-label={`Remove ${member.displayName}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? `Edit ${editing.displayName}` : 'Add Roster Member'}
        onClose={() => setModalOpen(false)}
      >
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="member-name">Display name</label>
              <input
                id="member-name"
                className="input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g., Nova Vega"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="member-avatar">Avatar initials</label>
              <input
                id="member-avatar"
                className="input"
                maxLength={3}
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="Auto from name"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="member-role">Role</label>
              <select
                id="member-role"
                className="select"
                value={roleId}
                onChange={(e) => setRoleId(e.target.value)}
              >
                {rolesSorted.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="member-status">Status</label>
              <select
                id="member-status"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as MemberStatus)}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="member-playtimes">Preferred play times</label>
            <input
              id="member-playtimes"
              className="input"
              value={preferredPlayTimes}
              onChange={(e) => setPreferredPlayTimes(e.target.value)}
              placeholder="e.g., Fri & Sat evenings (PT)"
            />
          </div>

          <div className="field">
            <label htmlFor="member-bio">Short bio</label>
            <textarea
              id="member-bio"
              className="textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Optional public bio describing role, favorite activities, or playstyle."
            />
          </div>

          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="field-label">Optional profile links</span>
              <button type="button" className="btn btn-sm" onClick={addLinkRow}>
                <Plus size={13} />
                Add Link
              </button>
            </div>
            {profileLinks.length === 0 ? (
              <span className="field-hint">No profile links added.</span>
            ) : (
              <div className="stack-list">
                {profileLinks.map((link) => (
                  <div key={link.id} style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                    <input
                      className="input"
                      aria-label="Profile link label"
                      placeholder="Label"
                      value={link.label}
                      onChange={(e) => updateLinkRow(link.id, { label: e.target.value })}
                      style={{ flex: '0 0 38%' }}
                    />
                    <input
                      className="input"
                      aria-label="Profile link URL"
                      placeholder="https://example.com/profile"
                      value={link.url}
                      onChange={(e) => updateLinkRow(link.id, { url: e.target.value })}
                    />
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Remove profile link"
                      onClick={() => removeLinkRow(link.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <fieldset className="private-fieldset">
            <legend>
              <Lock size={12} />
              Private Organizer Fields (Never Published)
            </legend>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={isHidden}
                onChange={(e) => setIsHidden(e.target.checked)}
              />
              <span>
                <strong>Hide this member from public exports</strong>
                <span className="field-hint" style={{ display: 'block' }}>
                  Excludes this profile and their name from the public roster and public event
                  attendance lists.
                </span>
              </span>
            </label>
            <div className="field">
              <label htmlFor="member-contact">Private contact detail</label>
              <input
                id="member-contact"
                className="input"
                value={privateContact}
                onChange={(e) => setPrivateContact(e.target.value)}
                placeholder="Never exported — use synthetic data in demos"
              />
            </div>
            <div className="field">
              <label htmlFor="member-mod-notes">Internal moderation notes</label>
              <textarea
                id="member-mod-notes"
                className="textarea"
                value={moderationNotes}
                onChange={(e) => setModerationNotes(e.target.value)}
                placeholder="Private notes visible only inside your local browser workspace."
              />
            </div>
          </fieldset>

          {formError && <div className="callout callout-danger">{formError}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Save Member' : 'Add Member'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
