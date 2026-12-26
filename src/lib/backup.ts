import { createId } from './ids';
import { sanitizeColorHex, sanitizeHttpUrl, sanitizeText } from './sanitize';
import { isValidTimeZone } from './timezone';
import {
  DEFAULT_PUBLISH_CONFIG,
  type Announcement,
  type AnnouncementCategory,
  type AttendanceStatus,
  type BackupEnvelope,
  type BannerPreset,
  type EventAttendee,
  type GuildEvent,
  type GuildMember,
  type GuildResource,
  type GuildRole,
  type GuildWorkspace,
  type IconPreset,
  type MemberStatus,
  type ProfileLink,
  type PublishConfig,
  type PublicVisibility,
  type ResourceCategory,
} from '../types/workspace';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const VALID_MEMBER_STATUSES = new Set<MemberStatus>(['active', 'away', 'inactive', 'alumni']);
const VALID_ATTENDANCE_STATUSES = new Set<AttendanceStatus>([
  'going',
  'maybe',
  'declined',
  'waitlist',
]);
const VALID_ANN_CATEGORIES = new Set<AnnouncementCategory>([
  'General',
  'Events',
  'Roster',
  'Maintenance',
  'Rules',
]);
const VALID_RES_CATEGORIES = new Set<ResourceCategory>([
  'Guide',
  'Game Server',
  'Voice Channel',
  'Rules',
  'Build Guide',
  'Document',
  'Other',
]);
const VALID_ICONS = new Set<IconPreset>(['shield', 'compass', 'flame', 'star', 'swords', 'crown']);
const VALID_BANNERS = new Set<BannerPreset>([
  'nebula',
  'emerald',
  'amber',
  'slate',
  'crimson',
  'ocean',
]);
const VALID_VISIBILITIES = new Set<PublicVisibility>(['public', 'private']);

function hasForbiddenKeys(value: unknown): boolean {
  if (!value || typeof value !== 'object') {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenKeys(item));
  }
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) {
      return true;
    }
    if (hasForbiddenKeys((value as Record<string, unknown>)[key])) {
      return true;
    }
  }
  return false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function createBackupEnvelope(workspaces: GuildWorkspace[]): BackupEnvelope {
  return {
    app: 'Guildly',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    workspaces,
  };
}

export function serializeBackup(workspaces: GuildWorkspace[]): string {
  return JSON.stringify(createBackupEnvelope(workspaces), null, 2);
}

export type BackupParseResult =
  | {
      ok: true;
      workspaces: GuildWorkspace[];
      warnings: string[];
    }
  | {
      ok: false;
      error: string;
    };

function parsePublishConfig(raw: unknown): PublishConfig {
  const source = isRecord(raw) ? raw : {};
  const bool = (key: keyof PublishConfig): boolean =>
    typeof source[key] === 'boolean' ? (source[key] as boolean) : DEFAULT_PUBLISH_CONFIG[key];

  return {
    includeDescription: bool('includeDescription'),
    includeCategory: bool('includeCategory'),
    includeRegion: bool('includeRegion'),
    includeTimeZone: bool('includeTimeZone'),
    includeIconAndBanner: bool('includeIconAndBanner'),
    includeRoles: bool('includeRoles'),
    includeRoster: bool('includeRoster'),
    includeMemberAvatar: bool('includeMemberAvatar'),
    includeMemberStatus: bool('includeMemberStatus'),
    includeMemberPlayTimes: bool('includeMemberPlayTimes'),
    includeMemberBio: bool('includeMemberBio'),
    includeMemberProfileLinks: bool('includeMemberProfileLinks'),
    includeAnnouncements: bool('includeAnnouncements'),
    includeEvents: bool('includeEvents'),
    includeEventAttendanceCount: bool('includeEventAttendanceCount'),
    includeEventAttendeeNames: bool('includeEventAttendeeNames'),
    includeResources: bool('includeResources'),
  };
}

export function parseAndValidateBackup(rawJson: string): BackupParseResult {
  if (!rawJson || !rawJson.trim()) {
    return { ok: false, error: 'Backup file is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please select a valid Guildly backup file.' };
  }

  if (hasForbiddenKeys(parsed)) {
    return { ok: false, error: 'Backup rejected: contains unsafe object property keys.' };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Invalid backup format: expected a JSON object.' };
  }

  if (parsed.app !== 'Guildly') {
    return { ok: false, error: 'Invalid backup file: missing "app": "Guildly" header.' };
  }

  if (parsed.schemaVersion !== 1) {
    return {
      ok: false,
      error: `Unsupported backup schemaVersion "${String(parsed.schemaVersion)}". Expected version 1.`,
    };
  }

  if (!Array.isArray(parsed.workspaces) || parsed.workspaces.length === 0) {
    return { ok: false, error: 'Backup file contains no guild workspaces.' };
  }

  const warnings: string[] = [];
  const workspaces: GuildWorkspace[] = [];

  for (let i = 0; i < parsed.workspaces.length; i += 1) {
    const rawWs = parsed.workspaces[i];
    if (!isRecord(rawWs)) {
      return { ok: false, error: `Workspace #${i + 1} is not a valid object.` };
    }

    const name = sanitizeText(rawWs.name);
    if (!name) {
      return { ok: false, error: `Workspace #${i + 1} is missing a valid "name".` };
    }

    const rawRoles = Array.isArray(rawWs.roles) ? rawWs.roles : [];
    const roles: GuildRole[] = rawRoles
      .filter(isRecord)
      .map((r, idx) => ({
        id: sanitizeText(r.id) || createId('role'),
        name: sanitizeText(r.name, `Role ${idx + 1}`),
        description: sanitizeText(r.description),
        color: sanitizeColorHex(r.color),
        sortOrder: typeof r.sortOrder === 'number' && Number.isFinite(r.sortOrder) ? r.sortOrder : idx + 1,
      }));

    if (roles.length === 0) {
      roles.push({
        id: createId('role'),
        name: 'Member',
        description: 'Community member',
        color: '#38bdf8',
        sortOrder: 1,
      });
      warnings.push(`Workspace "${name}": no roles found, added default "Member" role.`);
    }

    const rawMembers = Array.isArray(rawWs.members) ? rawWs.members : [];
    const members: GuildMember[] = [];
    for (const m of rawMembers) {
      if (!isRecord(m)) continue;
      const displayName = sanitizeText(m.displayName);
      if (!displayName) continue;

      const profileLinks: ProfileLink[] = [];
      if (Array.isArray(m.profileLinks)) {
        for (const lnk of m.profileLinks) {
          if (!isRecord(lnk)) continue;
          const safeUrl = sanitizeHttpUrl(sanitizeText(lnk.url));
          if (!safeUrl) {
            warnings.push(`Skipped unsafe or invalid profile link for "${displayName}".`);
            continue;
          }
          profileLinks.push({
            id: sanitizeText(lnk.id) || createId('lnk'),
            label: sanitizeText(lnk.label, safeUrl),
            url: safeUrl,
          });
        }
      }

      const rawStatus = sanitizeText(m.status) as MemberStatus;
      members.push({
        id: sanitizeText(m.id) || createId('mem'),
        displayName,
        avatar: sanitizeText(m.avatar).slice(0, 3),
        roleId: sanitizeText(m.roleId) || roles[0].id,
        status: VALID_MEMBER_STATUSES.has(rawStatus) ? rawStatus : 'active',
        preferredPlayTimes: sanitizeText(m.preferredPlayTimes),
        bio: sanitizeText(m.bio),
        profileLinks,
        isHidden: Boolean(m.isHidden),
        privateContact: sanitizeText(m.privateContact),
        moderationNotes: sanitizeText(m.moderationNotes),
      });
    }

    const rawAnns = Array.isArray(rawWs.announcements) ? rawWs.announcements : [];
    const announcements: Announcement[] = [];
    for (const a of rawAnns) {
      if (!isRecord(a)) continue;
      const annTitle = sanitizeText(a.title);
      if (!annTitle) continue;
      const rawCat = sanitizeText(a.category) as AnnouncementCategory;
      announcements.push({
        id: sanitizeText(a.id) || createId('ann'),
        title: annTitle,
        body: sanitizeText(a.body),
        category: VALID_ANN_CATEGORIES.has(rawCat) ? rawCat : 'General',
        pinned: Boolean(a.pinned),
        publishedAt: sanitizeText(a.publishedAt) || new Date().toISOString(),
        isPublic: typeof a.isPublic === 'boolean' ? a.isPublic : true,
        internalNotes: sanitizeText(a.internalNotes),
      });
    }

    const rawEvents = Array.isArray(rawWs.events) ? rawWs.events : [];
    const events: GuildEvent[] = [];
    for (const ev of rawEvents) {
      if (!isRecord(ev)) continue;
      const evTitle = sanitizeText(ev.title);
      const startAt = sanitizeText(ev.startAt);
      const endAt = sanitizeText(ev.endAt) || startAt;
      if (!evTitle || !startAt || Number.isNaN(new Date(startAt).getTime())) {
        warnings.push(`Skipped invalid event record in "${name}".`);
        continue;
      }

      const rawTz = sanitizeText(ev.timeZone, 'UTC');
      const timeZone = isValidTimeZone(rawTz) ? rawTz : 'UTC';
      const attendance: EventAttendee[] = Array.isArray(ev.attendance)
        ? ev.attendance
            .filter(isRecord)
            .map((att) => {
              const rawSt = sanitizeText(att.status) as AttendanceStatus;
              return {
                id: sanitizeText(att.id) || createId('att'),
                memberId: sanitizeText(att.memberId) || undefined,
                displayName: sanitizeText(att.displayName, 'Guest'),
                status: VALID_ATTENDANCE_STATUSES.has(rawSt) ? rawSt : 'going',
                attendanceNote: sanitizeText(att.attendanceNote),
              };
            })
        : [];

      const capacity =
        typeof ev.capacity === 'number' && Number.isInteger(ev.capacity) && ev.capacity > 0
          ? ev.capacity
          : null;

      events.push({
        id: sanitizeText(ev.id) || createId('evt'),
        title: evTitle,
        startAt: new Date(startAt).toISOString(),
        endAt: Number.isNaN(new Date(endAt).getTime())
          ? new Date(startAt).toISOString()
          : new Date(endAt).toISOString(),
        timeZone,
        description: sanitizeText(ev.description),
        capacity,
        attendance,
        isPublic: typeof ev.isPublic === 'boolean' ? ev.isPublic : true,
        internalNotes: sanitizeText(ev.internalNotes),
      });
    }

    const rawResources = Array.isArray(rawWs.resources) ? rawWs.resources : [];
    const resources: GuildResource[] = [];
    for (const res of rawResources) {
      if (!isRecord(res)) continue;
      const resTitle = sanitizeText(res.title);
      const safeUrl = sanitizeHttpUrl(sanitizeText(res.url));
      if (!resTitle || !safeUrl) {
        warnings.push(`Skipped resource "${resTitle || 'untitled'}" due to missing or unsafe URL.`);
        continue;
      }
      const rawCat = sanitizeText(res.category) as ResourceCategory;
      resources.push({
        id: sanitizeText(res.id) || createId('res'),
        title: resTitle,
        url: safeUrl,
        category: VALID_RES_CATEGORIES.has(rawCat) ? rawCat : 'Other',
        description: sanitizeText(res.description),
        pinned: Boolean(res.pinned),
        isPublic: typeof res.isPublic === 'boolean' ? res.isPublic : true,
        privateNotes: sanitizeText(res.privateNotes),
      });
    }

    const rawTz = sanitizeText(rawWs.timeZone, 'UTC');
    const rawIcon = sanitizeText(rawWs.icon) as IconPreset;
    const rawBanner = sanitizeText(rawWs.banner) as BannerPreset;
    const rawVis = sanitizeText(rawWs.publicVisibility) as PublicVisibility;
    const now = new Date().toISOString();

    workspaces.push({
      id: sanitizeText(rawWs.id) || createId('guild'),
      name,
      description: sanitizeText(rawWs.description),
      category: sanitizeText(rawWs.category, 'Community'),
      region: sanitizeText(rawWs.region, 'Global'),
      timeZone: isValidTimeZone(rawTz) ? rawTz : 'UTC',
      icon: VALID_ICONS.has(rawIcon) ? rawIcon : 'shield',
      banner: VALID_BANNERS.has(rawBanner) ? rawBanner : 'nebula',
      publicVisibility: VALID_VISIBILITIES.has(rawVis) ? rawVis : 'public',
      internalNotes: sanitizeText(rawWs.internalNotes),
      roles,
      members,
      announcements,
      events,
      resources,
      publishConfig: parsePublishConfig(rawWs.publishConfig),
      createdAt: sanitizeText(rawWs.createdAt) || now,
      updatedAt: now,
    });
  }

  return { ok: true, workspaces, warnings };
}
