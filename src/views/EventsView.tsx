import { useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  Clock,
  Lock,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { createId } from '../lib/ids';
import {
  COMMON_TIME_ZONES,
  dateTimeLocalInZoneToIso,
  formatEventDateTime,
  isoToDateTimeLocalInZone,
} from '../lib/timezone';
import type {
  AttendanceStatus,
  EventAttendee,
  GuildEvent,
  GuildWorkspace,
} from '../types/workspace';
import { Modal } from '../components/Modal';

interface EventsViewProps {
  workspace: GuildWorkspace;
  onUpdateWorkspace: (next: GuildWorkspace) => void;
}

const RSVP_STATUSES: Array<{ value: AttendanceStatus; label: string }> = [
  { value: 'going', label: 'Going' },
  { value: 'maybe', label: 'Maybe' },
  { value: 'waitlist', label: 'Waitlist' },
  { value: 'declined', label: 'Declined' },
];

export function EventsView({ workspace, onUpdateWorkspace }: EventsViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GuildEvent | null>(null);
  const [attendanceEventId, setAttendanceEventId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [timeZone, setTimeZone] = useState(workspace.timeZone);
  const [startLocal, setStartLocal] = useState('2027-01-15T19:00');
  const [endLocal, setEndLocal] = useState('2027-01-15T21:00');
  const [description, setDescription] = useState('');
  const [capacity, setCapacity] = useState<string>('10');
  const [isPublic, setIsPublic] = useState(true);
  const [internalNotes, setInternalNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Attendance form state
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [guestName, setGuestName] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<AttendanceStatus>('going');
  const [attendanceNote, setAttendanceNote] = useState('');

  const sortedEvents = useMemo(
    () => [...workspace.events].sort((a, b) => a.startAt.localeCompare(b.startAt)),
    [workspace.events]
  );

  const activeAttendanceEvent =
    workspace.events.find((e) => e.id === attendanceEventId) ?? null;

  const hiddenMemberIds = useMemo(
    () => new Set(workspace.members.filter((m) => m.isHidden).map((m) => m.id)),
    [workspace.members]
  );

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setTimeZone(workspace.timeZone);
    setStartLocal('2027-01-15T19:00');
    setEndLocal('2027-01-15T21:00');
    setDescription('');
    setCapacity('10');
    setIsPublic(true);
    setInternalNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (ev: GuildEvent) => {
    setEditing(ev);
    setTitle(ev.title);
    setTimeZone(ev.timeZone);
    setStartLocal(isoToDateTimeLocalInZone(ev.startAt, ev.timeZone));
    setEndLocal(isoToDateTimeLocalInZone(ev.endAt, ev.timeZone));
    setDescription(ev.description);
    setCapacity(ev.capacity === null ? '' : String(ev.capacity));
    setIsPublic(ev.isPublic);
    setInternalNotes(ev.internalNotes);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setFormError('Event title is required.');
      return;
    }
    if (!startLocal || !endLocal) {
      setFormError('Start and end times are required.');
      return;
    }

    const startAt = dateTimeLocalInZoneToIso(startLocal, timeZone);
    const endAt = dateTimeLocalInZoneToIso(endLocal, timeZone);
    if (new Date(endAt).getTime() <= new Date(startAt).getTime()) {
      setFormError('End time must be after start time.');
      return;
    }

    const parsedCapacity = capacity.trim() === '' ? null : Number(capacity);
    if (parsedCapacity !== null && (!Number.isInteger(parsedCapacity) || parsedCapacity < 1)) {
      setFormError('Capacity must be a positive whole number or left blank.');
      return;
    }

    const payload: GuildEvent = {
      id: editing ? editing.id : createId('evt'),
      title: title.trim(),
      startAt,
      endAt,
      timeZone,
      description: description.trim(),
      capacity: parsedCapacity,
      attendance: editing ? editing.attendance : [],
      isPublic,
      internalNotes: internalNotes.trim(),
    };

    const nextEvents = editing
      ? workspace.events.map((e) => (e.id === editing.id ? payload : e))
      : [...workspace.events, payload];

    onUpdateWorkspace({
      ...workspace,
      events: nextEvents,
    });
    setModalOpen(false);
  };

  const handleDelete = (ev: GuildEvent) => {
    if (!window.confirm(`Delete event "${ev.title}"?`)) {
      return;
    }
    onUpdateWorkspace({
      ...workspace,
      events: workspace.events.filter((e) => e.id !== ev.id),
    });
    if (attendanceEventId === ev.id) {
      setAttendanceEventId(null);
    }
  };

  const handleAddAttendee = (event: FormEvent) => {
    event.preventDefault();
    if (!activeAttendanceEvent) return;

    const chosenMember = workspace.members.find((m) => m.id === selectedMemberId);
    const displayName = chosenMember ? chosenMember.displayName : guestName.trim();
    if (!displayName) return;

    const newAttendee: EventAttendee = {
      id: createId('att'),
      memberId: chosenMember?.id,
      displayName,
      status: rsvpStatus,
      attendanceNote: attendanceNote.trim(),
    };

    onUpdateWorkspace({
      ...workspace,
      events: workspace.events.map((ev) =>
        ev.id === activeAttendanceEvent.id
          ? { ...ev, attendance: [...ev.attendance, newAttendee] }
          : ev
      ),
    });
    setSelectedMemberId('');
    setGuestName('');
    setAttendanceNote('');
  };

  const updateAttendeeStatus = (eventId: string, attendeeId: string, status: AttendanceStatus) => {
    onUpdateWorkspace({
      ...workspace,
      events: workspace.events.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              attendance: ev.attendance.map((att) =>
                att.id === attendeeId ? { ...att, status } : att
              ),
            }
          : ev
      ),
    });
  };

  const removeAttendee = (eventId: string, attendeeId: string) => {
    onUpdateWorkspace({
      ...workspace,
      events: workspace.events.map((ev) =>
        ev.id === eventId
          ? { ...ev, attendance: ev.attendance.filter((att) => att.id !== attendeeId) }
          : ev
      ),
    });
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Events</h1>
          <p className="page-subtitle">
            Schedule guild sessions with preserved IANA time zones, capacity tracking, and manual
            RSVP lists. Each event displays both its original time zone and your local time.
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Schedule Event
          </button>
        </div>
      </div>

      {sortedEvents.length === 0 ? (
        <div className="empty-state">
          <h3>No events scheduled</h3>
          <p>Schedule your first expedition, meeting, or community hangout.</p>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Schedule Event
          </button>
        </div>
      ) : (
        <div className="stack-list">
          {sortedEvents.map((ev) => {
            const schedule = formatEventDateTime(ev.startAt, ev.endAt, ev.timeZone);
            const going = ev.attendance.filter((a) => a.status === 'going').length;
            const maybe = ev.attendance.filter((a) => a.status === 'maybe').length;
            const waitlist = ev.attendance.filter((a) => a.status === 'waitlist').length;
            const isFull = ev.capacity !== null && going >= ev.capacity;

            return (
              <article key={ev.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className={`badge ${ev.isPublic ? 'badge-public' : 'badge-private'}`}>
                        {ev.isPublic ? 'Public event' : 'Private event'}
                      </span>
                      <span className="badge badge-info">{ev.timeZone}</span>
                      {isFull && <span className="badge badge-danger">At capacity</span>}
                    </div>
                    <h2 style={{ margin: '0.45rem 0 0.25rem', fontSize: '1.2rem' }}>{ev.title}</h2>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setAttendanceEventId(ev.id)}
                    >
                      <UserCheck size={14} />
                      Manage RSVPs ({ev.attendance.length})
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => openEdit(ev)}>
                      <Pencil size={13} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      aria-label={`Delete event ${ev.title}`}
                      onClick={() => handleDelete(ev)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="card-elevated" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                    <CalendarDays size={15} color="#818cf8" aria-hidden="true" />
                    <span>
                      {schedule.eventStartText} – {schedule.eventEndText}
                    </span>
                  </div>
                  <div className="field-hint">
                    Preserved event time zone: <strong>{schedule.eventZoneLabel}</strong>
                  </div>
                  {schedule.showViewerZone && (
                    <div className="field-hint" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={12} aria-hidden="true" />
                      Your local time ({schedule.viewerZoneLabel}): {schedule.viewerStartText}
                    </div>
                  )}
                </div>

                {ev.description && (
                  <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{ev.description}</p>
                )}

                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="badge badge-public">
                    <Users size={11} />
                    Going: {going}
                    {ev.capacity !== null ? ` / ${ev.capacity}` : ''}
                  </span>
                  <span className="badge badge-neutral">Maybe: {maybe}</span>
                  <span className="badge badge-neutral">Waitlist: {waitlist}</span>
                </div>

                {ev.internalNotes && (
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
                    {ev.internalNotes}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Event Create/Edit Modal */}
      <Modal
        open={modalOpen}
        title={editing ? 'Edit Event' : 'Schedule Event'}
        onClose={() => setModalOpen(false)}
      >
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="event-title">Event title</label>
            <input
              id="event-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Weekly Sector Raid"
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="event-tz">Event time zone (preserved)</label>
              <select
                id="event-tz"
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
              <label htmlFor="event-capacity">Capacity (optional)</label>
              <input
                id="event-capacity"
                type="number"
                min={1}
                className="input"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="Unlimited"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="event-start">Start (in selected zone)</label>
              <input
                id="event-start"
                type="datetime-local"
                className="input"
                value={startLocal}
                onChange={(e) => setStartLocal(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="event-end">End (in selected zone)</label>
              <input
                id="event-end"
                type="datetime-local"
                className="input"
                value={endLocal}
                onChange={(e) => setEndLocal(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="event-description">Description</label>
            <textarea
              id="event-description"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Goals, prerequisites, or notes for attendees."
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            <span>
              <strong>Eligible for public guild page</strong>
              <span className="field-hint" style={{ display: 'block' }}>
                Uncheck for private officer syncs or internal planning calls.
              </span>
            </span>
          </label>

          <fieldset className="private-fieldset">
            <legend>
              <Lock size={12} />
              Private Organizer Field (Never Published)
            </legend>
            <div className="field">
              <label htmlFor="event-internal-notes">Internal notes</label>
              <textarea
                id="event-internal-notes"
                className="textarea"
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Backup hosts, internal scheduling reminders, or private links."
              />
            </div>
          </fieldset>

          {formError && <div className="callout callout-danger">{formError}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Save Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Manual RSVP / Attendance Modal */}
      <Modal
        open={Boolean(activeAttendanceEvent)}
        title={activeAttendanceEvent ? `RSVPs — ${activeAttendanceEvent.title}` : 'RSVPs'}
        onClose={() => setAttendanceEventId(null)}
        wide
      >
        {activeAttendanceEvent && (
          <div className="form-stack">
            <div className="field-hint">
              Manually track attendance below. Attendance notes are always private. If a hidden
              roster member is added, their name is automatically excluded from public attendee
              lists.
            </div>

            <form className="card-elevated form-stack" onSubmit={handleAddAttendee}>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="rsvp-member">Select roster member</label>
                  <select
                    id="rsvp-member"
                    className="select"
                    value={selectedMemberId}
                    onChange={(e) => {
                      setSelectedMemberId(e.target.value);
                      if (e.target.value) setGuestName('');
                    }}
                  >
                    <option value="">Or type a guest name →</option>
                    {workspace.members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.displayName}
                        {m.isHidden ? ' (hidden)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="rsvp-guest">Guest / display name</label>
                  <input
                    id="rsvp-guest"
                    className="input"
                    value={guestName}
                    onChange={(e) => {
                      setGuestName(e.target.value);
                      if (e.target.value) setSelectedMemberId('');
                    }}
                    placeholder="Optional if member selected"
                  />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="rsvp-status">RSVP status</label>
                  <select
                    id="rsvp-status"
                    className="select"
                    value={rsvpStatus}
                    onChange={(e) => setRsvpStatus(e.target.value as AttendanceStatus)}
                  >
                    {RSVP_STATUSES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="rsvp-note">
                    <Lock size={12} />
                    Private attendance note
                  </label>
                  <input
                    id="rsvp-note"
                    className="input"
                    value={attendanceNote}
                    onChange={(e) => setAttendanceNote(e.target.value)}
                    placeholder="Never published"
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={!selectedMemberId && !guestName.trim()}
                >
                  <Plus size={14} />
                  Add RSVP
                </button>
              </div>
            </form>

            {activeAttendanceEvent.attendance.length === 0 ? (
              <div className="empty-state">
                <p>No RSVPs recorded yet for this event.</p>
              </div>
            ) : (
              <div className="stack-list">
                {activeAttendanceEvent.attendance.map((att) => {
                  const isHiddenMember = att.memberId ? hiddenMemberIds.has(att.memberId) : false;
                  return (
                    <div
                      key={att.id}
                      className="card-elevated"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                          <strong>{att.displayName}</strong>
                          {isHiddenMember && (
                            <span className="badge badge-private">Hidden from public list</span>
                          )}
                        </div>
                        {att.attendanceNote && (
                          <div className="field-hint" style={{ color: '#fcd34d' }}>
                            Private note: {att.attendanceNote}
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <select
                          className="select"
                          style={{ width: 'auto', padding: '0.32rem 0.55rem' }}
                          aria-label={`RSVP status for ${att.displayName}`}
                          value={att.status}
                          onChange={(e) =>
                            updateAttendeeStatus(
                              activeAttendanceEvent.id,
                              att.id,
                              e.target.value as AttendanceStatus
                            )
                          }
                        >
                          {RSVP_STATUSES.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          aria-label={`Remove ${att.displayName} from event`}
                          onClick={() => removeAttendee(activeAttendanceEvent.id, att.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
