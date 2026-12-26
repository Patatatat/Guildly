import { useMemo, useState, type FormEvent } from 'react';
import { ExternalLink, Lock, Pencil, Pin, Plus, Trash2 } from 'lucide-react';
import { createId } from '../lib/ids';
import { sanitizeHttpUrl } from '../lib/sanitize';
import type {
  GuildResource,
  GuildWorkspace,
  ResourceCategory,
} from '../types/workspace';
import { Modal } from '../components/Modal';

interface ResourcesViewProps {
  workspace: GuildWorkspace;
  onUpdateWorkspace: (next: GuildWorkspace) => void;
}

const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'Guide',
  'Game Server',
  'Voice Channel',
  'Rules',
  'Build Guide',
  'Document',
  'Other',
];

export function ResourcesView({ workspace, onUpdateWorkspace }: ResourcesViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | ResourceCategory>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GuildResource | null>(null);

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<ResourceCategory>('Guide');
  const [description, setDescription] = useState('');
  const [pinned, setPinned] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const [privateNotes, setPrivateNotes] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    return [...workspace.resources]
      .filter((res) => categoryFilter === 'all' || res.category === categoryFilter)
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return a.title.localeCompare(b.title);
      });
  }, [workspace.resources, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setUrl('');
    setCategory('Guide');
    setDescription('');
    setPinned(false);
    setIsPublic(true);
    setPrivateNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (res: GuildResource) => {
    setEditing(res);
    setTitle(res.title);
    setUrl(res.url);
    setCategory(res.category);
    setDescription(res.description);
    setPinned(res.pinned);
    setIsPublic(res.isPublic);
    setPrivateNotes(res.privateNotes);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setFormError('Resource title is required.');
      return;
    }
    const safeUrl = sanitizeHttpUrl(url);
    if (!safeUrl) {
      setFormError('Please enter a valid http:// or https:// URL.');
      return;
    }

    const payload: GuildResource = {
      id: editing ? editing.id : createId('res'),
      title: title.trim(),
      url: safeUrl,
      category,
      description: description.trim(),
      pinned,
      isPublic,
      privateNotes: privateNotes.trim(),
    };

    const nextList = editing
      ? workspace.resources.map((r) => (r.id === editing.id ? payload : r))
      : [...workspace.resources, payload];

    onUpdateWorkspace({
      ...workspace,
      resources: nextList,
    });
    setModalOpen(false);
  };

  const handleDelete = (res: GuildResource) => {
    if (!window.confirm(`Delete resource "${res.title}"?`)) {
      return;
    }
    onUpdateWorkspace({
      ...workspace,
      resources: workspace.resources.filter((r) => r.id !== res.id),
    });
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Resource Board</h1>
          <p className="page-subtitle">
            Organize guides, game servers, voice channels, community rules, build guides, and shared
            documents. Only safe <code>http://</code> and <code>https://</code> links are accepted.
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Add Resource
          </button>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <button
            type="button"
            className={`btn btn-sm${categoryFilter === 'all' ? ' btn-primary' : ''}`}
            onClick={() => setCategoryFilter('all')}
          >
            All ({workspace.resources.length})
          </button>
          {RESOURCE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`btn btn-sm${categoryFilter === cat ? ' btn-primary' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No resources in this category</h3>
          <p>Add a guide, server link, or document for your guild.</p>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Add Resource
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {filtered.map((res) => {
            const safeUrl = sanitizeHttpUrl(res.url);
            return (
              <article key={res.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  {res.pinned && (
                    <span className="badge badge-info">
                      <Pin size={11} />
                      Pinned
                    </span>
                  )}
                  <span className="badge badge-neutral">{res.category}</span>
                  <span className={`badge ${res.isPublic ? 'badge-public' : 'badge-private'}`}>
                    {res.isPublic ? 'Public' : 'Private'}
                  </span>
                </div>

                <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{res.title}</h2>
                {res.description && (
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {res.description}
                  </p>
                )}

                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="field-hint"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      color: '#a5b4fc',
                      wordBreak: 'break-all',
                    }}
                  >
                    {safeUrl}
                    <ExternalLink size={12} style={{ flexShrink: 0 }} />
                  </a>
                )}

                {res.privateNotes && (
                  <div
                    style={{
                      padding: '0.5rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px dashed rgba(245, 158, 11, 0.45)',
                      background: 'rgba(245, 158, 11, 0.06)',
                      fontSize: '0.78rem',
                      color: '#fde68a',
                    }}
                  >
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Lock size={11} />
                      Private:
                    </strong>{' '}
                    {res.privateNotes}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem', marginTop: 'auto' }}>
                  <button type="button" className="btn btn-sm" onClick={() => openEdit(res)}>
                    <Pencil size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    aria-label={`Delete resource ${res.title}`}
                    onClick={() => handleDelete(res)}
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
        title={editing ? 'Edit Resource' : 'Add Resource'}
        onClose={() => setModalOpen(false)}
      >
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="res-title">Title</label>
            <input
              id="res-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Pilot Starter Handbook"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="res-url">URL (http:// or https://)</label>
            <input
              id="res-url"
              type="url"
              className="input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/guide"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="res-category">Category</label>
            <select
              id="res-category"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value as ResourceCategory)}
            >
              {RESOURCE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="res-description">Description</label>
            <textarea
              id="res-description"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of why this link is useful."
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
            />
            <span>Pin resource to top</span>
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            <span>
              <strong>Eligible for public guild page</strong>
              <span className="field-hint" style={{ display: 'block' }}>
                Uncheck to keep private links inside your organizer workspace only.
              </span>
            </span>
          </label>

          <fieldset className="private-fieldset">
            <legend>
              <Lock size={12} />
              Private Organizer Field (Never Published)
            </legend>
            <div className="field">
              <label htmlFor="res-private-notes">Private notes</label>
              <textarea
                id="res-private-notes"
                className="textarea"
                value={privateNotes}
                onChange={(e) => setPrivateNotes(e.target.value)}
                placeholder="Organizer reminders or maintenance notes."
              />
            </div>
          </fieldset>

          {formError && <div className="callout callout-danger">{formError}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Save Resource' : 'Add Resource'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
