import { useMemo, useState, type FormEvent } from 'react';
import { Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { createId } from '../lib/ids';
import { sanitizeColorHex } from '../lib/sanitize';
import type { GuildRole, GuildWorkspace } from '../types/workspace';
import { Modal } from '../components/Modal';

interface RolesViewProps {
  workspace: GuildWorkspace;
  onUpdateWorkspace: (next: GuildWorkspace) => void;
}

const COLOR_SWATCHES = [
  '#c95d36',
  '#3f765c',
  '#d99124',
  '#2d6a88',
  '#8b5a7c',
  '#c23b49',
  '#6b7c59',
  '#6e6358',
];

export function RolesView({ workspace, onUpdateWorkspace }: RolesViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GuildRole | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#c95d36');
  const [sortOrder, setSortOrder] = useState(1);
  const [error, setError] = useState('');

  const rolesSorted = useMemo(
    () => [...workspace.roles].sort((a, b) => a.sortOrder - b.sortOrder),
    [workspace.roles]
  );

  const memberCountByRole = useMemo(() => {
    const counts = new Map<string, number>();
    for (const member of workspace.members) {
      counts.set(member.roleId, (counts.get(member.roleId) ?? 0) + 1);
    }
    return counts;
  }, [workspace.members]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setColor('#c95d36');
    setSortOrder(workspace.roles.length + 1);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (role: GuildRole) => {
    setEditing(role);
    setName(role.name);
    setDescription(role.description);
    setColor(role.color);
    setSortOrder(role.sortOrder);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Role name is required.');
      return;
    }

    const nextRole: GuildRole = {
      id: editing ? editing.id : createId('role'),
      name: trimmed,
      description: description.trim(),
      color: sanitizeColorHex(color),
      sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 1,
    };

    const nextRoles = editing
      ? workspace.roles.map((r) => (r.id === editing.id ? nextRole : r))
      : [...workspace.roles, nextRole];

    onUpdateWorkspace({
      ...workspace,
      roles: nextRoles,
    });
    setModalOpen(false);
  };

  const handleDelete = (role: GuildRole) => {
    if (workspace.roles.length <= 1) {
      window.alert('Keep at least one role in the workspace.');
      return;
    }
    const count = memberCountByRole.get(role.id) ?? 0;
    const fallback = rolesSorted.find((r) => r.id !== role.id);
    const message =
      count > 0
        ? `Delete role "${role.name}"? ${count} member(s) will be reassigned to "${fallback?.name ?? 'unassigned'}".`
        : `Delete role "${role.name}"?`;

    if (!window.confirm(message)) {
      return;
    }

    const nextMembers = workspace.members.map((member) =>
      member.roleId === role.id ? { ...member, roleId: fallback?.id ?? '' } : member
    );

    onUpdateWorkspace({
      ...workspace,
      roles: workspace.roles.filter((r) => r.id !== role.id),
      members: nextMembers,
    });
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Roles</h1>
          <p className="page-subtitle">
            Define clear organizational labels and responsibilities for your guild roster.
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            New Role
          </button>
        </div>
      </div>

      <div className="callout callout-info">
        <Info size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} aria-hidden="true" />
        <div>
          <strong>Simple organizational labels:</strong> Roles in Guildly MVP help describe how your
          community is structured (for example Owner, Officer, Moderator, Member, Recruit). There is
          intentionally no complex permission engine in this single-organizer local app.
        </div>
      </div>

      <div className="card-grid">
        {rolesSorted.map((role) => {
          const count = memberCountByRole.get(role.id) ?? 0;
          return (
            <article key={role.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <span className="role-pill" style={{ fontSize: '0.88rem', padding: '0.28rem 0.72rem' }}>
                  <span className="role-dot" style={{ background: role.color, width: '0.62rem', height: '0.62rem' }} />
                  {role.name}
                </span>
                <span className="badge badge-neutral">
                  {count} {count === 1 ? 'member' : 'members'}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {role.description || 'No description provided.'}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                <span className="field-hint">Display order: #{role.sortOrder}</span>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button type="button" className="btn btn-sm" onClick={() => openEdit(role)}>
                    <Pencil size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(role)}
                    aria-label={`Delete role ${role.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? `Edit Role: ${editing.name}` : 'Create Role'}
        onClose={() => setModalOpen(false)}
      >
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="role-name">Role name</label>
              <input
                id="role-name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Raid Leader"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="role-order">Sort order</label>
              <input
                id="role-order"
                type="number"
                min={1}
                max={99}
                className="input"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="role-description">Description</label>
            <textarea
              id="role-description"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what this role does in your community."
            />
          </div>

          <div className="field">
            <span className="field-label">Badge color</span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  aria-label={`Select color ${swatch}`}
                  onClick={() => setColor(swatch)}
                  style={{
                    width: '2rem',
                    height: '2rem',
                    borderRadius: '999px',
                    background: swatch,
                    border: color === swatch ? '3px solid #231f1b' : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                />
              ))}
              <input
                type="color"
                aria-label="Custom role color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                style={{ width: '2.4rem', height: '2rem', background: 'transparent', border: 'none', cursor: 'pointer' }}
              />
            </div>
          </div>

          {error && <div className="callout callout-danger">{error}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Save Role' : 'Create Role'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
