export type PublicVisibility = 'public' | 'private';

export type MemberStatus = 'active' | 'away' | 'inactive' | 'alumni';

export type AnnouncementCategory =
  | 'General'
  | 'Events'
  | 'Roster'
  | 'Maintenance'
  | 'Rules';

export type AttendanceStatus = 'going' | 'maybe' | 'declined' | 'waitlist';

export type ResourceCategory =
  | 'Guide'
  | 'Game Server'
  | 'Voice Channel'
  | 'Rules'
  | 'Build Guide'
  | 'Document'
  | 'Other';

export type IconPreset = 'shield' | 'compass' | 'flame' | 'star' | 'swords' | 'crown';

export type BannerPreset =
  | 'nebula'
  | 'emerald'
  | 'amber'
  | 'slate'
  | 'crimson'
  | 'ocean';

export interface ProfileLink {
  id: string;
  label: string;
  url: string;
}

export interface GuildRole {
  id: string;
  name: string;
  description: string;
  color: string;
  sortOrder: number;
}

export interface GuildMember {
  id: string;
  displayName: string;
  avatar: string;
  roleId: string;
  status: MemberStatus;
  preferredPlayTimes: string;
  bio: string;
  profileLinks: ProfileLink[];
  /** Private organizer-only fields: never exported unless explicitly allowlisted (and hidden members are always excluded). */
  isHidden: boolean;
  privateContact: string;
  moderationNotes: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  pinned: boolean;
  publishedAt: string;
  isPublic: boolean;
  /** Private organizer-only field: never published. */
  internalNotes: string;
}

export interface EventAttendee {
  id: string;
  memberId?: string;
  displayName: string;
  status: AttendanceStatus;
  /** Private organizer-only field: never published. */
  attendanceNote: string;
}

export interface GuildEvent {
  id: string;
  title: string;
  startAt: string;
  endAt: string;
  timeZone: string;
  description: string;
  capacity: number | null;
  attendance: EventAttendee[];
  isPublic: boolean;
  /** Private organizer-only field: never published. */
  internalNotes: string;
}

export interface GuildResource {
  id: string;
  title: string;
  url: string;
  category: ResourceCategory;
  description: string;
  pinned: boolean;
  isPublic: boolean;
  /** Private organizer-only field: never published. */
  privateNotes: string;
}

/**
 * Explicit allowlist configuration controlling which non-sensitive fields are
 * copied into the static public guild snapshot. Private fields (internalNotes,
 * privateContact, moderationNotes, privateNotes, attendanceNote, isHidden) do
 * not even exist in PublishConfig and can never be exported.
 */
export interface PublishConfig {
  includeDescription: boolean;
  includeCategory: boolean;
  includeRegion: boolean;
  includeTimeZone: boolean;
  includeIconAndBanner: boolean;
  includeRoles: boolean;
  includeRoster: boolean;
  includeMemberAvatar: boolean;
  includeMemberStatus: boolean;
  includeMemberPlayTimes: boolean;
  includeMemberBio: boolean;
  includeMemberProfileLinks: boolean;
  includeAnnouncements: boolean;
  includeEvents: boolean;
  includeEventAttendanceCount: boolean;
  includeEventAttendeeNames: boolean;
  includeResources: boolean;
}

export interface GuildWorkspace {
  id: string;
  name: string;
  description: string;
  category: string;
  region: string;
  timeZone: string;
  icon: IconPreset;
  banner: BannerPreset;
  publicVisibility: PublicVisibility;
  /** Private organizer-only field: never published. */
  internalNotes: string;
  roles: GuildRole[];
  members: GuildMember[];
  announcements: Announcement[];
  events: GuildEvent[];
  resources: GuildResource[];
  publishConfig: PublishConfig;
  createdAt: string;
  updatedAt: string;
}

export interface BackupEnvelope {
  app: 'Guildly';
  schemaVersion: 1;
  exportedAt: string;
  workspaces: GuildWorkspace[];
}

export const DEFAULT_PUBLISH_CONFIG: PublishConfig = {
  includeDescription: true,
  includeCategory: true,
  includeRegion: true,
  includeTimeZone: true,
  includeIconAndBanner: true,
  includeRoles: true,
  includeRoster: true,
  includeMemberAvatar: true,
  includeMemberStatus: true,
  includeMemberPlayTimes: true,
  includeMemberBio: true,
  includeMemberProfileLinks: true,
  includeAnnouncements: true,
  includeEvents: true,
  includeEventAttendanceCount: true,
  includeEventAttendeeNames: false,
  includeResources: true,
};
