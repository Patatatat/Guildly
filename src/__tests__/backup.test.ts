import { describe, expect, it } from 'vitest';
import { createSampleGuildWorkspace } from '../data/sampleGuild';
import { parseAndValidateBackup, serializeBackup } from '../lib/backup';

describe('backup export and import validation', () => {
  it('round-trips valid versioned backups accurately', () => {
    const sample = createSampleGuildWorkspace();
    const json = serializeBackup([sample]);
    const parsed = parseAndValidateBackup(json);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.workspaces).toHaveLength(1);
    expect(parsed.workspaces[0].name).toBe(sample.name);
    expect(parsed.workspaces[0].members).toHaveLength(sample.members.length);
    expect(parsed.workspaces[0].events).toHaveLength(sample.events.length);
  });

  it('rejects malformed JSON safely', () => {
    const result = parseAndValidateBackup('{not valid json');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/invalid json/i);
    }
  });

  it('rejects unsupported schemaVersion and wrong app headers', () => {
    const wrongApp = parseAndValidateBackup(
      JSON.stringify({ app: 'OtherApp', schemaVersion: 1, workspaces: [{}] })
    );
    expect(wrongApp.ok).toBe(false);

    const wrongVersion = parseAndValidateBackup(
      JSON.stringify({ app: 'Guildly', schemaVersion: 99, workspaces: [{ name: 'Test' }] })
    );
    expect(wrongVersion.ok).toBe(false);
  });

  it('rejects prototype pollution keys', () => {
    const poisoned = '{"app":"Guildly","schemaVersion":1,"workspaces":[{"name":"Test","__proto__":{"polluted":true}}]}';
    const result = parseAndValidateBackup(poisoned);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/unsafe/i);
    }
  });

  it('drops unsafe javascript: URLs with warnings during import', () => {
    const sample = createSampleGuildWorkspace();
    sample.resources.push({
      id: 'res_bad',
      title: 'Bad Protocol',
      url: 'javascript:alert(1)',
      category: 'Other',
      description: 'unsafe',
      pinned: false,
      isPublic: true,
      privateNotes: '',
    });

    const parsed = parseAndValidateBackup(serializeBackup([sample]));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.workspaces[0].resources.some((r) => r.id === 'res_bad')).toBe(false);
    expect(parsed.warnings.length).toBeGreaterThan(0);
  });
});
