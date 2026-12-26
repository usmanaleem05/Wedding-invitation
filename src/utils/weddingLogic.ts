import {
  DEFAULT_WEDDING_CONFIG,
  PALETTE_PRESETS,
  STORAGE_KEYS,
  type PalettePreset,
  type RsvpSubmission,
  type WeddingConfig,
} from '../config/weddingConfig';

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  targetTimestamp: number;
}

export interface ValidationErrors {
  [fieldKey: string]: string;
}

/**
 * Formats YYYY-MM-DD safely without local/UTC off-by-one day shifting.
 */
export function formatWeddingDate(
  dateStr: string,
  style: 'long' | 'short-with-day' = 'long',
): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (Number.isNaN(utcDate.getTime())) return dateStr;

  const weekday = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  }).format(utcDate);

  const monthName = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    timeZone: 'UTC',
  }).format(utcDate);

  if (style === 'short-with-day') {
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${mm}/${dd}/${year}, ${weekday}`;
  }

  return `${day} ${monthName} ${year}`;
}

/**
 * Formats HH:mm (24h) to 12-hour clock like "9:00 PM".
 */
export function formatWeddingTime(timeStr: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) return timeStr;
  let hours = Number(match[1]);
  const minutes = match[2];
  if (hours < 0 || hours > 23) return timeStr;
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${period}`;
}

/**
 * Computes live countdown strictly in Asia/Karachi timezone (UTC+05:00).
 */
export function getKarachiCountdown(
  dateStr: string,
  timeStr: string,
  nowMs: number = Date.now(),
): CountdownParts {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())
    ? dateStr.trim()
    : DEFAULT_WEDDING_CONFIG.weddingDate;
  const safeTime = /^\d{1,2}:\d{2}$/.test(timeStr.trim())
    ? timeStr.trim().padStart(5, '0')
    : '21:00';

  const isoKarachi = `${safeDate}T${safeTime}:00+05:00`;
  const targetTimestamp = Date.parse(isoKarachi);

  if (Number.isNaN(targetTimestamp)) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: false,
      targetTimestamp: nowMs,
    };
  }

  const diff = targetTimestamp - nowMs;
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: true,
      targetTimestamp,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isPast: false, targetTimestamp };
}

/**
 * Ensures bride display follows the naming rule ("Daughter of [father's name]")
 * without ever asking for or inventing a personal name.
 */
export function formatBrideDisplay(raw: string): string {
  const trimmed = raw.trim().replace(/\s*\(late\)\s*$/i, '').trim();
  if (!trimmed) return '';
  if (/^daughter\s+of\b/i.test(trimmed)) return trimmed;
  if (/^بنتِ\s*/.test(trimmed)) return trimmed;
  return `Daughter of ${trimmed}`;
}

/**
 * Formats groom's father line as "S/O [Father's Name]" or "S/O [Father's Name] (Late)".
 */
export function formatGroomFatherLine(fatherName: string, isLate: boolean): string {
  const trimmed = fatherName.trim();
  if (!trimmed) return '';
  const cleaned = trimmed.replace(/^S\/O\s+/i, '');
  if (!cleaned) return '';
  const hasLate = /\(late\)$/i.test(cleaned);
  if (isLate && !hasLate) {
    return `S/O ${cleaned} (Late)`;
  }
  return `S/O ${cleaned}`;
}

/**
 * Extracts lat/lng coordinates from Google Maps URLs; falls back to configured defaults.
 */
export function extractCoordsFromMapsUrl(
  url: string,
  fallback = DEFAULT_WEDDING_CONFIG.defaultCoordinates,
): { lat: number; lng: number } {
  if (!url) return fallback;
  const atMatch = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(url);
  if (atMatch) {
    return { lat: Number(atMatch[1]), lng: Number(atMatch[2]) };
  }
  const qMatch = /[?&](?:q|ll)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(url);
  if (qMatch) {
    return { lat: Number(qMatch[1]), lng: Number(qMatch[2]) };
  }
  return fallback;
}

export function buildGoogleMapsEmbedUrl(
  googleMapsLink: string,
  fallback = DEFAULT_WEDDING_CONFIG.defaultCoordinates,
): string {
  const { lat, lng } = extractCoordsFromMapsUrl(googleMapsLink, fallback);
  return `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateWeddingConfig(config: WeddingConfig): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!config.couple1.groomName.trim()) {
    errors['couple1.groomName'] = "Please enter Couple 1 groom's full name.";
  }
  if (!config.couple1.brideDisplay.trim()) {
    errors['couple1.brideDisplay'] = 'Please enter "Daughter of [father\'s name]".';
  }
  if (!config.couple2.groomName.trim()) {
    errors['couple2.groomName'] = "Please enter Couple 2 groom's full name.";
  }
  if (!config.couple2.brideDisplay.trim()) {
    errors['couple2.brideDisplay'] = 'Please enter "Daughter of [father\'s name]".';
  }
  if (!config.weddingDate.trim()) {
    errors.weddingDate = 'Please select the wedding date.';
  }
  if (!config.weddingTime.trim()) {
    errors.weddingTime = 'Please select the wedding time.';
  }
  if (!config.venueName.trim()) {
    errors.venueName = 'Please enter the venue name.';
  }
  if (!config.fullAddress.trim()) {
    errors.fullAddress = 'Please enter the full venue address.';
  }
  if (config.googleMapsLink.trim() && !isValidHttpUrl(config.googleMapsLink)) {
    errors.googleMapsLink = 'Please enter a valid Google Maps link starting with https://.';
  }
  if (config.extras.liveStreamLink && config.liveStreamUrl.trim() && !isValidHttpUrl(config.liveStreamUrl)) {
    errors.liveStreamUrl = 'Please enter a valid live stream URL starting with https://.';
  }
  if (config.extras.passwordProtection && !config.password.trim()) {
    errors.password = 'Please set a password or disable password protection.';
  }

  return errors;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

/**
 * Generates an RFC 5545 .ics calendar invite anchored in Asia/Karachi (+05:00).
 */
export function buildIcsCalendarContent(config: WeddingConfig): string {
  const safeTime = /^\d{1,2}:\d{2}$/.test(config.weddingTime.trim())
    ? config.weddingTime.trim().padStart(5, '0')
    : '21:00';
  const startMs = Date.parse(`${config.weddingDate}T${safeTime}:00+05:00`);
  const startDate = Number.isNaN(startMs) ? new Date('2027-01-21T16:00:00Z') : new Date(startMs);
  const endDate = new Date(startDate.getTime() + 4 * 60 * 60 * 1000);

  const couple1Father = formatGroomFatherLine(
    config.couple1.groomFatherName,
    config.couple1.groomFatherLate,
  );
  const couple2Father = formatGroomFatherLine(
    config.couple2.groomFatherName,
    config.couple2.groomFatherLate,
  );
  const couple1BrideLine = `${formatBrideDisplay(config.couple1.brideDisplay)}${config.couple1.brideFatherLate ? ' (Late)' : ''}`;
  const couple2BrideLine = `${formatBrideDisplay(config.couple2.brideDisplay)}${config.couple2.brideFatherLate ? ' (Late)' : ''}`;
  const summary = `${config.title}: ${config.couple1.groomName} & ${config.couple2.groomName}`;
  const descriptionLines = [
    config.bismillahEn,
    '',
    `${config.couple1.groomName}${couple1Father ? ` (${couple1Father})` : ''} weds ${couple1BrideLine}`,
    `${config.couple2.groomName}${couple2Father ? ` (${couple2Father})` : ''} weds ${couple2BrideLine}`,
    '',
    `Dress code: ${config.dressCode}`,
    config.hostFamilyName ? `Hosted by: ${config.hostFamilyName}` : '',
    config.googleMapsLink ? `Directions: ${config.googleMapsLink}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Two Hearts One Celebration//Double Wedding//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:double-wedding-${config.weddingDate.replace(/-/g, '')}@twohearts`,
    `DTSTAMP:${toIcsUtcStamp(new Date())}`,
    `DTSTART:${toIcsUtcStamp(startDate)}`,
    `DTEND:${toIcsUtcStamp(endDate)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(`${config.venueName}, ${config.fullAddress}`)}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function normalizeWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppRsvpUrl(
  config: WeddingConfig,
  rsvp: Pick<RsvpSubmission, 'attendingFor' | 'name' | 'guests' | 'message'>,
): string {
  const fallbackPhone =
    config.whatsappNumber || config.contacts[0]?.phone || config.contacts[1]?.phone || '';
  const digits = normalizeWhatsAppDigits(fallbackPhone);
  const attendingLabel =
    rsvp.attendingFor === 'Both'
      ? `Both Couples (${config.couple1.groomName} & ${config.couple2.groomName})`
      : rsvp.attendingFor === 'Couple 1'
        ? `Couple 1 (${config.couple1.groomName} weds ${config.couple1.brideDisplay})`
        : `Couple 2 (${config.couple2.groomName} weds ${config.couple2.brideDisplay})`;

  const messageLines = [
    `Assalamu Alaikum! RSVP for ${config.title}`,
    `Attending for: ${attendingLabel}`,
    `Name: ${rsvp.name.trim()}`,
    `Guests: ${rsvp.guests}`,
  ];
  if (rsvp.message.trim()) {
    messageLines.push(`Message: ${rsvp.message.trim()}`);
  }
  const encoded = encodeURIComponent(messageLines.join('\n'));
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function resolvePalette(config: WeddingConfig): PalettePreset {
  if (config.paletteId === 'custom') {
    const base = PALETTE_PRESETS[0];
    return {
      ...base,
      swatchAccent: config.customAccentColor || base.accent,
      accent: config.customAccentColor || base.accent,
    };
  }
  return PALETTE_PRESETS.find((p) => p.id === config.paletteId) ?? PALETTE_PRESETS[0];
}

export function getThemeClasses(theme: WeddingConfig['theme']): {
  cardRadius: string;
  buttonRadius: string;
  headingTracking: string;
  showCornerFlourishes: boolean;
  heroLayout: 'arch' | 'clean' | 'editorial';
} {
  switch (theme) {
    case 'Modern':
      return {
        cardRadius: 'rounded-lg',
        buttonRadius: 'rounded-md',
        headingTracking: 'tracking-tight',
        showCornerFlourishes: false,
        heroLayout: 'clean',
      };
    case 'Royal':
      return {
        cardRadius: 'rounded-2xl',
        buttonRadius: 'rounded-full',
        headingTracking: 'tracking-wide',
        showCornerFlourishes: true,
        heroLayout: 'arch',
      };
    case 'Floral':
      return {
        cardRadius: 'rounded-3xl',
        buttonRadius: 'rounded-full',
        headingTracking: 'tracking-normal',
        showCornerFlourishes: true,
        heroLayout: 'editorial',
      };
    case 'Minimal':
      return {
        cardRadius: 'rounded-none',
        buttonRadius: 'rounded-none',
        headingTracking: 'tracking-tight',
        showCornerFlourishes: false,
        heroLayout: 'clean',
      };
    case 'Traditional':
    default:
      return {
        cardRadius: 'rounded-xl',
        buttonRadius: 'rounded-full',
        headingTracking: 'tracking-normal',
        showCornerFlourishes: true,
        heroLayout: 'arch',
      };
  }
}

export function loadStoredConfig(): WeddingConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.config);
    if (!raw) return DEFAULT_WEDDING_CONFIG;
    const parsed = JSON.parse(raw) as Partial<WeddingConfig>;
    return {
      ...DEFAULT_WEDDING_CONFIG,
      ...parsed,
      couple1: {
        ...DEFAULT_WEDDING_CONFIG.couple1,
        ...(parsed.couple1 ?? {}),
      },
      couple2: {
        ...DEFAULT_WEDDING_CONFIG.couple2,
        ...(parsed.couple2 ?? {}),
      },
      extras: {
        ...DEFAULT_WEDDING_CONFIG.extras,
        ...(parsed.extras ?? {}),
      },
      contacts: [
        {
          ...DEFAULT_WEDDING_CONFIG.contacts[0],
          ...(parsed.contacts?.[0] ?? {}),
        },
        {
          ...DEFAULT_WEDDING_CONFIG.contacts[1],
          ...(parsed.contacts?.[1] ?? {}),
        },
      ],
      events:
        Array.isArray(parsed.events) && parsed.events.length > 0
          ? parsed.events
          : DEFAULT_WEDDING_CONFIG.events,
      gallery:
        Array.isArray(parsed.gallery) && parsed.gallery.length > 0
          ? parsed.gallery
          : DEFAULT_WEDDING_CONFIG.gallery,
    };
  } catch {
    return DEFAULT_WEDDING_CONFIG;
  }
}

export function saveStoredConfig(config: WeddingConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function loadStoredRsvps(): RsvpSubmission[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.rsvps);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RsvpSubmission[]) : [];
  } catch {
    return [];
  }
}

export function saveStoredRsvps(rsvps: RsvpSubmission[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.rsvps, JSON.stringify(rsvps));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHasGenerated(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.generated) === 'true';
  } catch {
    return false;
  }
}

export function saveHasGenerated(value: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.generated, value ? 'true' : 'false');
  } catch {
    // Ignore
  }
}
