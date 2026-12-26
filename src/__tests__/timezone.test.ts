import { describe, expect, it } from 'vitest';
import {
  dateTimeLocalInZoneToIso,
  formatEventDateTime,
  isoToDateTimeLocalInZone,
  isValidTimeZone,
} from '../lib/timezone';

describe('timezone utilities', () => {
  it('validates IANA time zone identifiers', () => {
    expect(isValidTimeZone('America/Los_Angeles')).toBe(true);
    expect(isValidTimeZone('Asia/Tokyo')).toBe(true);
    expect(isValidTimeZone('UTC')).toBe(true);
    expect(isValidTimeZone('Invalid/Zone_XYZ')).toBe(false);
  });

  it('preserves event time zone and computes viewer local display separately', () => {
    const startIso = '2027-01-09T03:00:00.000Z';
    const endIso = '2027-01-09T05:00:00.000Z';
    const schedule = formatEventDateTime(startIso, endIso, 'America/Los_Angeles', 'Asia/Tokyo');

    expect(schedule.eventZoneLabel).toBe('America/Los_Angeles');
    expect(schedule.viewerZoneLabel).toBe('Asia/Tokyo');
    expect(schedule.showViewerZone).toBe(true);
    expect(schedule.eventStartText).toContain('PST');
    expect(schedule.eventStartText).toContain('7:00 PM');
    expect(schedule.viewerStartText).toContain('12:00 PM');
  });

  it('round-trips datetime-local input values in a specific IANA zone', () => {
    const localInput = '2027-01-15T19:30';
    const iso = dateTimeLocalInZoneToIso(localInput, 'Europe/London');
    expect(iso).toBe('2027-01-15T19:30:00.000Z');
    expect(isoToDateTimeLocalInZone(iso, 'Europe/London')).toBe(localInput);

    const tokyoIso = dateTimeLocalInZoneToIso('2027-01-15T19:30', 'Asia/Tokyo');
    expect(tokyoIso).toBe('2027-01-15T10:30:00.000Z');
    expect(isoToDateTimeLocalInZone(tokyoIso, 'Asia/Tokyo')).toBe('2027-01-15T19:30');
  });
});
