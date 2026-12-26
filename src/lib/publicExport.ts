import { sanitizeColorHex, sanitizeHttpUrl } from './sanitize';
import type {
  PublicAnnouncement,
  PublicAttendeeSummary,
  PublicEvent,
  PublicGuildMeta,
  PublicGuildSnapshot,
  PublicMember,
  PublicProfileLink,
  PublicResource,
  PublicRole,
} from '../types/public';
import {
  DEFAULT_PUBLISH_CONFIG,
  type GuildWorkspace,
  type PublishConfig,
} from '../types/workspace';

export interface PublicExclusionSummary {
  hiddenMembersExcluded: number;
  privateAnnouncementsExcluded: number;
  privateEventsExcluded: number;
  privateResourcesExcluded: number;
  hiddenAttendeesExcluded: number;
  privateNoteFieldsExcluded: number;
}

/**
 * Counts how many records and non-empty private fields are guaranteed to be
 * excluded from the exported public snapshot.
 */
export function summarizeExclusions(workspace: GuildWorkspace): PublicExclusionSummary {
  const hiddenMemberIds = new Set(
    workspace.members.filter((m) => m.isHidden).map((m) => m.id)
  );

  let hiddenAttendeesExcluded = 0;
  let privateNoteFieldsExcluded = 0;

  if (workspace.internalNotes.trim()) privateNoteFieldsExcluded += 1;

  for (const member of workspace.members) {
    if (member.privateContact.trim()) privateNoteFieldsExcluded += 1;
    if (member.moderationNotes.trim()) privateNoteFieldsExcluded += 1;
  }

  for (const ann of workspace.announcements) {
    if (ann.internalNotes.trim()) privateNoteFieldsExcluded += 1;
  }

  for (const ev of workspace.events) {
    if (ev.internalNotes.trim()) privateNoteFieldsExcluded += 1;
    for (const att of ev.attendance) {
      if (att.attendanceNote.trim()) privateNoteFieldsExcluded += 1;
      if (att.memberId && hiddenMemberIds.has(att.memberId)) {
        hiddenAttendeesExcluded += 1;
      }
    }
  }

  for (const res of workspace.resources) {
    if (res.privateNotes.trim()) privateNoteFieldsExcluded += 1;
  }

  return {
    hiddenMembersExcluded: hiddenMemberIds.size,
    privateAnnouncementsExcluded: workspace.announcements.filter((a) => !a.isPublic).length,
    privateEventsExcluded: workspace.events.filter((e) => !e.isPublic).length,
    privateResourcesExcluded: workspace.resources.filter((r) => !r.isPublic).length,
    hiddenAttendeesExcluded,
    privateNoteFieldsExcluded,
  };
}

/**
 * Strictly constructs a sanitized PublicGuildSnapshot using an EXPLICIT
 * ALLOWLIST of public fields. Never spreads workspace/member/event/resource
 * objects so private fields cannot leak even if new private properties are
 * added to the local workspace schema in the future.
 */
export function buildPublicGuildSnapshot(
  workspace: GuildWorkspace,
  overrideConfig?: PublishConfig,
  generatedAt: string = new Date().toISOString()
): PublicGuildSnapshot {
  const config: PublishConfig = overrideConfig
    ? {
        includeDescription: Boolean(overrideConfig.includeDescription),
        includeCategory: Boolean(overrideConfig.includeCategory),
        includeRegion: Boolean(overrideConfig.includeRegion),
        includeTimeZone: Boolean(overrideConfig.includeTimeZone),
        includeIconAndBanner: Boolean(overrideConfig.includeIconAndBanner),
        includeRoles: Boolean(overrideConfig.includeRoles),
        includeRoster: Boolean(overrideConfig.includeRoster),
        includeMemberAvatar: Boolean(overrideConfig.includeMemberAvatar),
        includeMemberStatus: Boolean(overrideConfig.includeMemberStatus),
        includeMemberPlayTimes: Boolean(overrideConfig.includeMemberPlayTimes),
        includeMemberBio: Boolean(overrideConfig.includeMemberBio),
        includeMemberProfileLinks: Boolean(overrideConfig.includeMemberProfileLinks),
        includeAnnouncements: Boolean(overrideConfig.includeAnnouncements),
        includeEvents: Boolean(overrideConfig.includeEvents),
        includeEventAttendanceCount: Boolean(overrideConfig.includeEventAttendanceCount),
        includeEventAttendeeNames: Boolean(overrideConfig.includeEventAttendeeNames),
        includeResources: Boolean(overrideConfig.includeResources),
      }
    : { ...DEFAULT_PUBLISH_CONFIG, ...workspace.publishConfig };

  const guild: PublicGuildMeta = {
    name: workspace.name,
  };
  if (config.includeDescription && workspace.description) {
    guild.description = workspace.description;
  }
  if (config.includeCategory && workspace.category) {
    guild.category = workspace.category;
  }
  if (config.includeRegion && workspace.region) {
    guild.region = workspace.region;
  }
  if (config.includeTimeZone && workspace.timeZone) {
    guild.timeZone = workspace.timeZone;
  }
  if (config.includeIconAndBanner) {
    guild.icon = workspace.icon;
    guild.banner = workspace.banner;
  }

  const roles: PublicRole[] = config.includeRoles
    ? [...workspace.roles]
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
        .map((role) => ({
          id: role.id,
          name: role.name,
          description: role.description,
          color: sanitizeColorHex(role.color),
          sortOrder: role.sortOrder,
        }))
    : [];

  const hiddenMemberIds = new Set(
    workspace.members.filter((m) => m.isHidden).map((m) => m.id)
  );

  const members: PublicMember[] = config.includeRoster
    ? workspace.members
        .filter((member) => !member.isHidden)
        .sort((a, b) => a.displayName.localeCompare(b.displayName))
        .map((member) => {
          const out: PublicMember = {
            id: member.id,
            displayName: member.displayName,
            roleId: member.roleId,
          };
          if (config.includeMemberAvatar && member.avatar) {
            out.avatar = member.avatar;
          }
          if (config.includeMemberStatus) {
            out.status = member.status;
          }
          if (config.includeMemberPlayTimes && member.preferredPlayTimes) {
            out.preferredPlayTimes = member.preferredPlayTimes;
          }
          if (config.includeMemberBio && member.bio) {
            out.bio = member.bio;
          }
          if (config.includeMemberProfileLinks) {
            const safeLinks: PublicProfileLink[] = [];
            for (const link of member.profileLinks) {
              const safeUrl = sanitizeHttpUrl(link.url);
              if (safeUrl) {
                safeLinks.push({
                  label: link.label,
                  url: safeUrl,
                });
              }
            }
            if (safeLinks.length > 0) {
              out.profileLinks = safeLinks;
            }
          }
          return out;
        })
    : [];

  const announcements: PublicAnnouncement[] = config.includeAnnouncements
    ? workspace.announcements
        .filter((ann) => ann.isPublic === true)
        .sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return b.publishedAt.localeCompare(a.publishedAt);
        })
        .map((ann) => ({
          id: ann.id,
          title: ann.title,
          body: ann.body,
          category: ann.category,
          pinned: Boolean(ann.pinned),
          publishedAt: ann.publishedAt,
        }))
    : [];

  const events: PublicEvent[] = config.includeEvents
    ? workspace.events
        .filter((ev) => ev.isPublic === true)
        .sort((a, b) => a.startAt.localeCompare(b.startAt))
        .map((ev) => {
          const out: PublicEvent = {
            id: ev.id,
            title: ev.title,
            startAt: ev.startAt,
            endAt: ev.endAt,
            timeZone: ev.timeZone,
            description: ev.description,
            capacity: ev.capacity,
          };

          if (config.includeEventAttendanceCount || config.includeEventAttendeeNames) {
            const visibleAttendance = ev.attendance.filter(
              (att) => !(att.memberId && hiddenMemberIds.has(att.memberId))
            );
            const summary: PublicAttendeeSummary = {
              going: visibleAttendance.filter((a) => a.status === 'going').length,
              maybe: visibleAttendance.filter((a) => a.status === 'maybe').length,
              waitlist: visibleAttendance.filter((a) => a.status === 'waitlist').length,
            };
            if (config.includeEventAttendeeNames) {
              summary.attendeeNames = visibleAttendance
                .filter(
                  (a): a is typeof a & { status: 'going' | 'maybe' | 'waitlist' } =>
                    a.status !== 'declined'
                )
                .map((a) => ({
                  displayName: a.displayName,
                  status: a.status,
                }));
            }
            out.attendance = summary;
          }

          return out;
        })
    : [];

  const resources: PublicResource[] = config.includeResources
    ? workspace.resources
        .filter((res) => res.isPublic === true)
        .reduce<PublicResource[]>((acc, res) => {
          const safeUrl = sanitizeHttpUrl(res.url);
          if (!safeUrl) {
            return acc;
          }
          acc.push({
            id: res.id,
            title: res.title,
            url: safeUrl,
            category: res.category,
            description: res.description,
            pinned: Boolean(res.pinned),
          });
          return acc;
        }, [])
        .sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return a.title.localeCompare(b.title);
        })
    : [];

  return {
    schemaVersion: 1,
    generatedAt,
    source: 'guildly-static-export',
    guild,
    roles,
    members,
    announcements,
    events,
    resources,
  };
}

export function serializePublicSnapshot(snapshot: PublicGuildSnapshot): string {
  return JSON.stringify(snapshot, null, 2);
}
