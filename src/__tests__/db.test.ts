import { beforeEach, describe, expect, it } from 'vitest';
import { createSampleGuildWorkspace } from '../data/sampleGuild';
import {
  deleteWorkspace,
  listWorkspaces,
  replaceAllWorkspaces,
  saveWorkspace,
  seedIfEmpty,
} from '../lib/db';

describe('IndexedDB workspace persistence', () => {
  beforeEach(async () => {
    await replaceAllWorkspaces([]);
  });

  it('seeds sample guild when empty and does not duplicate on second run', async () => {
    const first = await seedIfEmpty(createSampleGuildWorkspace);
    expect(first).toHaveLength(1);
    const second = await seedIfEmpty(createSampleGuildWorkspace);
    expect(second).toHaveLength(1);
    expect(second[0].id).toBe(first[0].id);
  });

  it('saves, updates, lists, and deletes workspaces', async () => {
    const sample = createSampleGuildWorkspace();
    await saveWorkspace(sample);

    const updated = { ...sample, name: 'Renamed Vanguard' };
    await saveWorkspace(updated);

    const rows = await listWorkspaces();
    expect(rows).toHaveLength(1);
    expect(rows[0].name).toBe('Renamed Vanguard');

    await deleteWorkspace(sample.id);
    expect(await listWorkspaces()).toHaveLength(0);
  });
});
