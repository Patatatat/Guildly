import { useMemo, useState, type FormEvent } from 'react';
import { Lock, Pencil, Pin, Plus, Trash2 } from 'lucide-react';
import { createId } from '../lib/ids';
import { formatShortDate } from '../lib/timezone';
import type {
  Announcement,
  AnnouncementCategory,
  GuildWorkspace,
} from '../types/workspace';
import { Modal } from '../components/Modal';

interface AnnouncementsViewProps {
  workspace: GuildWorkspace;
  onUpdateWorkspace: (next: GuildWorkspace) => void;
}

const CATEGORIES: AnnouncementCategory[] = [
  'General',
  'Events',
  'Roster',
  'Maintenance',
  'Rules',
];

export function AnnouncementsView({
  workspace,
  onUpdateWorkspace,
}: AnnouncementsViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | AnnouncementCategory>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<AnnouncementCategory>('General');
  const [publishedDate, setPublishedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pinned, setPinned] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const [internalNotes, setInternalNotes] = useState('');
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    return [...workspace.announcements]
      .filter((ann) => categoryFilter === 'all' || ann.category === categoryFilter)
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.publishedAt.localeCompare(a.publishedAt);
      });
  }, [workspace.announcements, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setBody('');
    setCategory('General');
    setPublishedDate(new Date().toISOString().slice(0, 10));
    setPinned(false);
    setIsPublic(true);
    setInternalNotes('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (ann: Announcement) => {
    setEditing(ann);
    setTitle(ann.title);
    setBody(ann.body);
    setCategory(ann.category);
    setPublishedDate(ann.publishedAt.slice(0, 10));
    setPinned(ann.pinned);
    setIsPublic(ann.isPublic);
    setInternalNotes(ann.internalNotes);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !body.trim()) {
      setError('Both title and announcement body are required.');
      return;
    }

    const publishedAt = publishedDate
      ? new Date(`${publishedDate}T12:00:00.000Z`).toISOString()
      : new Date().toISOString();

    const nextAnn: Announcement = {
      id: editing ? editing.id : createId('ann'),
      title: title.trim(),
      body: body.trim(),
      category,
      pinned,
      publishedAt,
      isPublic,
      internalNotes: internalNotes.trim(),
    };

    const nextList = editing
      ? workspace.announcements.map((a) => (a.id === editing.id ? nextAnn : a))
      : [nextAnn, ...workspace.announcements];

    onUpdateWorkspace({
      ...workspace,
      announcements: nextList,
    });
    setModalOpen(false);
  };

  const togglePin = (ann: Announcement) => {
    onUpdateWorkspace({
      ...workspace,
      announcements: workspace.announcements.map((a) =>
        a.id === ann.id ? { ...a, pinned: !a.pinned } : a
      ),
    });
  };

  const handleDelete = (ann: Announcement) => {
    if (!window.confirm(`Delete announcement "${ann.title}"?`)) {
      return;
    }
    onUpdateWorkspace({
      ...workspace,
      announcements: workspace.announcements.filter((a) => a.id !== ann.id),
    });
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Announcements</h1>
          <p className="page-subtitle">
            Publish updates, pin important notices, and keep internal drafts private until you are
            ready to share them.
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            New Announcement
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
            All ({workspace.announcements.length})
          </button>
          {CATEGORIES.map((cat) => (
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
          <h3>No announcements found</h3>
          <p>Create an announcement to share updates with your community.</p>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            New Announcement
          </button>
        </div>
      ) : (
        <div className="stack-list">
          {filtered.map((ann) => (
            <article key={ann.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {ann.pinned && (
                      <span className="badge badge-info">
                        <Pin size={11} />
                        Pinned
                      </span>
                    )}
                    <span className="badge badge-neutral">{ann.category}</span>
                    <span className={`badge ${ann.isPublic ? 'badge-public' : 'badge-private'}`}>
                      {ann.isPublic ? 'Public' : 'Private draft'}
                    </span>
                  </div>
                  <h2 style={{ margin: '0.45rem 0 0.15rem', fontSize: '1.15rem' }}>{ann.title}</h2>
                  <div className="field-hint">{formatShortDate(ann.publishedAt)}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-sm" onClick={() => togglePin(ann)}>
                    <Pin size={13} />
                    {ann.pinned ? 'Unpin' : 'Pin'}
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => openEdit(ann)}>
                    <Pencil size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    aria-label={`Delete ${ann.title}`}
                    onClick={() => handleDelete(ann)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <p style={{ margin: 0, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                {ann.body}
              </p>

              {ann.internalNotes && (
                <div
                  style={{
                    padding: '0.5rem 0.7rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px dashed rgba(245, 158, 11, 0.45)',
                    background: 'rgba(245, 158, 11, 0.06)',
                    fontSize: '0.8rem',
                    color: '#fde68a',
                  }}
                >
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Lock size={11} />
                    Private note:
                  </strong>{' '}
                  {ann.internalNotes}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Announcement' : 'New Announcement'}
        onClose={() => setModalOpen(false)}
      >
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="ann-title">Title</label>
            <input
              id="ann-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Season 5 Raid Night Starts Saturday"
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="ann-category">Category</label>
              <select
                id="ann-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value as AnnouncementCategory)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="ann-date">Publish date</label>
              <input
                id="ann-date"
                type="date"
                className="input"
                value={publishedDate}
                onChange={(e) => setPublishedDate(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="ann-body">Body</label>
            <textarea
              id="ann-body"
              className="textarea"
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your announcement clearly in plain text."
              required
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
            />
            <span>Pin to top of announcements</span>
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
                Uncheck to keep as a private organizer draft.
              </span>
            </span>
          </label>

          <fieldset className="private-fieldset">
            <legend>
              <Lock size={12} />
              Private Organizer Field (Never Published)
            </legend>
            <div className="field">
              <label htmlFor="ann-internal-notes">Internal notes</label>
              <textarea
                id="ann-internal-notes"
                className="textarea"
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Draft reminders or officer review notes."
              />
            </div>
          </fieldset>

          {error && <div className="callout callout-danger">{error}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Save Announcement' : 'Publish Locally'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
