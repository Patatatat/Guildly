import { describe, expect, it } from 'vitest';
import { createSampleGuildWorkspace } from '../data/sampleGuild';
import {
  buildPublicGuildSnapshot,
  serializePublicSnapshot,
  summarizeExclusions,
} from '../lib/publicExport';
import { generateStandalonePublicHtml } from '../lib/staticPageGenerator';
import { DEFAULT_PUBLISH_CONFIG } from '../types/workspace';

describe('publicExport privacy guarantees (strict allowlist)', () => {
  it('never leaks any private canary field into sanitized JSON or standalone HTML', () => {
    const canaries = {
      wsNotes: 'CANARY_WS_INTERNAL_NOTES_771',
      pubContact: 'CANARY_PUBLIC_MEMBER_PRIVATE_CONTACT_882',
      pubModNotes: 'CANARY_PUBLIC_MEMBER_MOD_NOTES_883',
      hiddenName: 'CANARY_HIDDEN_MEMBER_NAME_884',
      hiddenBio: 'CANARY_HIDDEN_MEMBER_BIO_885',
      hiddenLink: 'https://example.com/CANARY_HIDDEN_LINK_886',
      hiddenContact: 'CANARY_HIDDEN_CONTACT_887',
      hiddenModNotes: 'CANARY_HIDDEN_MOD_NOTES_888',
      privAnnTitle: 'CANARY_PRIVATE_ANN_TITLE_889',
      privAnnBody: 'CANARY_PRIVATE_ANN_BODY_890',
      privAnnNotes: 'CANARY_PRIVATE_ANN_NOTES_891',
      pubAnnNotes: 'CANARY_PUBLIC_ANN_INTERNAL_NOTES_892',
      privEvtTitle: 'CANARY_PRIVATE_EVENT_TITLE_893',
      privEvtDesc: 'CANARY_PRIVATE_EVENT_DESC_894',
      privEvtNotes: 'CANARY_PRIVATE_EVENT_NOTES_895',
      pubEvtNotes: 'CANARY_PUBLIC_EVENT_INTERNAL_NOTES_896',
      attNote: 'CANARY_ATTENDANCE_NOTE_897',
      privResTitle: 'CANARY_PRIVATE_RES_TITLE_898',
      privResUrl: 'https://example.com/CANARY_PRIVATE_RES_URL_899',
      privResNotes: 'CANARY_PRIVATE_RES_NOTES_900',
      pubResNotes: 'CANARY_PUBLIC_RES_PRIVATE_NOTES_901',
    };

    const workspace = createSampleGuildWorkspace();
    workspace.internalNotes = canaries.wsNotes;
    workspace.members[0].privateContact = canaries.pubContact;
    workspace.members[0].moderationNotes = canaries.pubModNotes;

    const hiddenMember = workspace.members.find((m) => m.isHidden)!;
    hiddenMember.displayName = canaries.hiddenName;
    hiddenMember.bio = canaries.hiddenBio;
    hiddenMember.profileLinks = [{ id: 'x', label: 'Secret', url: canaries.hiddenLink }];
    hiddenMember.privateContact = canaries.hiddenContact;
    hiddenMember.moderationNotes = canaries.hiddenModNotes;

    const publicAnn = workspace.announcements.find((a) => a.isPublic)!;
    publicAnn.internalNotes = canaries.pubAnnNotes;
    const privateAnn = workspace.announcements.find((a) => !a.isPublic)!;
    privateAnn.title = canaries.privAnnTitle;
    privateAnn.body = canaries.privAnnBody;
    privateAnn.internalNotes = canaries.privAnnNotes;

    const publicEvt = workspace.events.find((e) => e.isPublic)!;
    publicEvt.internalNotes = canaries.pubEvtNotes;
    publicEvt.attendance[0].attendanceNote = canaries.attNote;
    const hiddenAtt = publicEvt.attendance.find((a) => a.memberId === hiddenMember.id)!;
    hiddenAtt.displayName = canaries.hiddenName;

    const privateEvt = workspace.events.find((e) => !e.isPublic)!;
    privateEvt.title = canaries.privEvtTitle;
    privateEvt.description = canaries.privEvtDesc;
    privateEvt.internalNotes = canaries.privEvtNotes;

    const publicRes = workspace.resources.find((r) => r.isPublic)!;
    publicRes.privateNotes = canaries.pubResNotes;
    const privateRes = workspace.resources.find((r) => !r.isPublic)!;
    privateRes.title = canaries.privResTitle;
    privateRes.url = canaries.privResUrl;
    privateRes.privateNotes = canaries.privResNotes;

    // Even when attendee names are enabled, hidden members and private fields must stay excluded.
    const config = {
      ...DEFAULT_PUBLISH_CONFIG,
      includeEventAttendeeNames: true,
    };
    const snapshot = buildPublicGuildSnapshot(workspace, config, '2026-12-20T00:00:00.000Z');
    const jsonOutput = serializePublicSnapshot(snapshot);
    const htmlOutput = generateStandalonePublicHtml(snapshot);

    for (const [label, canary] of Object.entries(canaries)) {
      expect(jsonOutput, `JSON leaked ${label}`).not.toContain(canary);
      expect(htmlOutput, `HTML leaked ${label}`).not.toContain(canary);
    }

    const exclusions = summarizeExclusions(workspace);
    expect(exclusions.hiddenMembersExcluded).toBe(1);
    expect(exclusions.hiddenAttendeesExcluded).toBe(1);
    expect(exclusions.privateAnnouncementsExcluded).toBe(1);
    expect(exclusions.privateEventsExcluded).toBe(1);
    expect(exclusions.privateResourcesExcluded).toBe(1);
    expect(exclusions.privateNoteFieldsExcluded).toBeGreaterThan(5);
  });

  it('respects individual allowlist toggles and drops unchecked fields', () => {
    const workspace = createSampleGuildWorkspace();
    const snapshot = buildPublicGuildSnapshot(workspace, {
      ...DEFAULT_PUBLISH_CONFIG,
      includeDescription: false,
      includeMemberBio: false,
      includeMemberProfileLinks: false,
      includeEventAttendanceCount: false,
      includeEventAttendeeNames: false,
      includeResources: false,
    });

    expect(snapshot.guild.description).toBeUndefined();
    expect(snapshot.resources).toEqual([]);
    for (const member of snapshot.members) {
      expect(member.bio).toBeUndefined();
      expect(member.profileLinks).toBeUndefined();
    }
    for (const ev of snapshot.events) {
      expect(ev.attendance).toBeUndefined();
    }
  });

  it('strips unsafe non-http(s) URLs and escapes HTML injection payloads', () => {
    const workspace = createSampleGuildWorkspace();
    workspace.name = '<script>alert("xss")</script> Safe Guild';
    workspace.resources.push({
      id: 'res_evil',
      title: 'Evil Link',
      url: 'javascript:alert(1)',
      category: 'Other',
      description: 'Should be dropped',
      pinned: false,
      isPublic: true,
      privateNotes: '',
    });

    const snapshot = buildPublicGuildSnapshot(workspace);
    const jsonOutput = serializePublicSnapshot(snapshot);
    const htmlOutput = generateStandalonePublicHtml(snapshot);

    expect(jsonOutput).not.toContain('javascript:alert(1)');
    expect(htmlOutput).not.toContain('<script>alert("xss")</script>');
    expect(htmlOutput).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  });
});
