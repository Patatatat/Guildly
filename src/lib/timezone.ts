export interface TimeZoneOption {
  value: string;
  label: string;
}

export const COMMON_TIME_ZONES: TimeZoneOption[] = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (Pacific)' },
  { value: 'America/Denver', label: 'America/Denver (Mountain)' },
  { value: 'America/Chicago', label: 'America/Chicago (Central)' },
  { value: 'America/New_York', label: 'America/New_York (Eastern)' },
  { value: 'America/Sao_Paulo', label: 'America/Sao_Paulo (Brasília)' },
  { value: 'Europe/London', label: 'Europe/London (UK)' },
  { value: 'Europe/Paris', label: 'Europe/Paris (Central Europe)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin (Central Europe)' },
  { value: 'Europe/Helsinki', label: 'Europe/Helsinki (Eastern Europe)' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai (Gulf)' },
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (India)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (Japan)' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney (AEST/AEDT)' },
  { value: 'Pacific/Auckland', label: 'Pacific/Auckland (New Zealand)' },
];

export function getBrowserTimeZone(): string {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimeZone(resolved) ? resolved : 'UTC';
  } catch {
    return 'UTC';
  }
}

export function isValidTimeZone(tz: string): boolean {
  if (!tz || typeof tz !== 'string') {
    return false;
  }
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function formatInTimeZone(isoString: string, timeZone: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  const safeTz = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: safeTz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

export function formatTimeOnlyInTimeZone(isoString: string, timeZone: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  const safeTz = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: safeTz,
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

export interface FormattedEventSchedule {
  eventZoneLabel: string;
  eventStartText: string;
  eventEndText: string;
  viewerZoneLabel: string;
  viewerStartText: string;
  showViewerZone: boolean;
}

export function formatEventDateTime(
  startIso: string,
  endIso: string,
  eventTimeZone: string,
  viewerTimeZone: string = getBrowserTimeZone()
): FormattedEventSchedule {
  const safeEventTz = isValidTimeZone(eventTimeZone) ? eventTimeZone : 'UTC';
  const safeViewerTz = isValidTimeZone(viewerTimeZone) ? viewerTimeZone : 'UTC';

  return {
    eventZoneLabel: safeEventTz,
    eventStartText: formatInTimeZone(startIso, safeEventTz),
    eventEndText: formatTimeOnlyInTimeZone(endIso, safeEventTz),
    viewerZoneLabel: safeViewerTz,
    viewerStartText: formatInTimeZone(startIso, safeViewerTz),
    showViewerZone: safeViewerTz !== safeEventTz,
  };
}

/**
 * Convert an ISO timestamp into a `YYYY-MM-DDTHH:mm` string representing the
 * wall-clock time in the target IANA time zone (for `<input type="datetime-local">`).
 */
export function isoToDateTimeLocalInZone(isoString: string, timeZone: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const safeTz = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const map = new Map(parts.map((part) => [part.type, part.value]));
  const hour = map.get('hour') === '24' ? '00' : map.get('hour') ?? '00';
  return `${map.get('year')}-${map.get('month')}-${map.get('day')}T${hour}:${map.get('minute')}`;
}

/**
 * Interpret a `YYYY-MM-DDTHH:mm` wall-clock string inside a specific IANA time zone
 * and convert it to a canonical UTC ISO string.
 */
export function dateTimeLocalInZoneToIso(localValue: string, timeZone: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(localValue.trim());
  if (!match) {
    return new Date(localValue).toISOString();
  }
  const safeTz = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  const [, y, m, d, hh, mm] = match;
  const targetUtcMs = Date.UTC(
    Number(y),
    Number(m) - 1,
    Number(d),
    Number(hh),
    Number(mm),
    0,
    0
  );

  // Two-pass offset resolution accurately handles DST boundaries in standard Intl APIs.
  let guess = targetUtcMs;
  for (let i = 0; i < 2; i += 1) {
    const represented = isoToDateTimeLocalInZone(new Date(guess).toISOString(), safeTz);
    const repMatch = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(represented);
    if (!repMatch) {
      break;
    }
    const repUtcMs = Date.UTC(
      Number(repMatch[1]),
      Number(repMatch[2]) - 1,
      Number(repMatch[3]),
      Number(repMatch[4]),
      Number(repMatch[5]),
      0,
      0
    );
    const diff = targetUtcMs - repUtcMs;
    guess += diff;
    if (diff === 0) {
      break;
    }
  }

  return new Date(guess).toISOString();
}

export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
