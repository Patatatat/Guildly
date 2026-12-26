import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createSampleGuildWorkspace } from '../src/data/sampleGuild';
import { buildPublicGuildSnapshot, serializePublicSnapshot } from '../src/lib/publicExport';

const sample = createSampleGuildWorkspace();
const snapshot = buildPublicGuildSnapshot(
  sample,
  sample.publishConfig,
  '2026-12-20T18:00:00.000Z'
);

const outputPath = resolve(process.cwd(), 'public/sample-public-guild.json');
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${serializePublicSnapshot(snapshot)}\n`, 'utf8');
console.log(`Wrote sanitized public snapshot to ${outputPath}`);
