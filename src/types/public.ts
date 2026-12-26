import type {
  AnnouncementCategory,
  AttendanceStatus,
  BannerPreset,
  IconPreset,
  MemberStatus,
  ResourceCategory,
} from './workspace';

/**
 * Strictly sanitized read-only public snapshot schema.
 * Private organizer fields (internalNotes, privateContact, moderationNotes,
 * privateNotes, attendanceNote, isHidden) are excluded by design and do not
 * exist anywhere in this model.
 */
export interface PublicProfileLink {
  label: string;
  url: string;
}

export interface PublicRole {
  id: string;
  name: string;
  description: string;
  color: string;
  sortOrder: number;
}

export interface PublicMember {
  id: string;
  displayName: string;
  roleId: string;
  avatar?: string;
  status?: MemberStatus;
  preferredPlayTimes?: string;
  bio?: string;
  profileLinks?: PublicProfileLink[];
}

export interface PublicAnnouncement {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  pinned: boolean;
  publishedAt: string;
}

export interface PublicAttendeeSummary {
  going: number;
  maybe: number;
  waitlist: number;
  attendeeNames?: Array<{
    displayName: string;
    status: Exclude<AttendanceStatus, 'declined'>;
  }>;
}

export interface PublicEvent {
  id: string;
  title: string;
  startAt: string;
  endAt: string;
  timeZone: string;
  description: string;
  capacity: number | null;
  attendance?: PublicAttendeeSummary;
}

export interface PublicResource {
  id: string;
  title: string;
  url: string;
  category: ResourceCategory;
  description: string;
  pinned: boolean;
}

export interface PublicGuildMeta {
  name: string;
  description?: string;
  category?: string;
  region?: string;
  timeZone?: string;
  icon?: IconPreset;
  banner?: BannerPreset;
}

export interface PublicGuildSnapshot {
  schemaVersion: 1;
  generatedAt: string;
  source: 'guildly-static-export';
  guild: PublicGuildMeta;
  roles: PublicRole[];
  members: PublicMember[];
  announcements: PublicAnnouncement[];
  events: PublicEvent[];
  resources: PublicResource[];
}
