import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_WEDDING_CONFIG } from '../config/weddingConfig';
import {
  buildGoogleMapsEmbedUrl,
  buildIcsCalendarContent,
  buildWhatsAppRsvpUrl,
  extractCoordsFromMapsUrl,
  formatBrideDisplay,
  formatGroomFatherLine,
  formatWeddingDate,
  formatWeddingTime,
  getKarachiCountdown,
  normalizeWhatsAppDigits,
  validateWeddingConfig,
} from './weddingLogic';

test('formatWeddingDate formats YYYY-MM-DD accurately without UTC day shift', () => {
  assert.equal(formatWeddingDate('2027-01-21', 'long'), '21 January 2027');
  assert.equal(formatWeddingDate('2027-01-21', 'short-with-day'), '01/21/2027, Thursday');
});

test('formatWeddingTime converts 24h time to 12h clock', () => {
  assert.equal(formatWeddingTime('21:00'), '9:00 PM');
  assert.equal(formatWeddingTime('00:30'), '12:30 AM');
  assert.equal(formatWeddingTime('12:15'), '12:15 PM');
});

test('getKarachiCountdown computes difference strictly in Asia/Karachi (+05:00)', () => {
  // 2027-01-21 21:00 PKT == 2027-01-21 16:00:00Z
  const nowExactMinus = Date.parse('2027-01-20T14:58:50Z'); // 1d 1h 1m 10s before target
  const result = getKarachiCountdown('2027-01-21', '21:00', nowExactMinus);
  assert.equal(result.isPast, false);
  assert.equal(result.days, 1);
  assert.equal(result.hours, 1);
  assert.equal(result.minutes, 1);
  assert.equal(result.seconds, 10);

  const past = getKarachiCountdown('2027-01-21', '21:00', Date.parse('2027-01-22T00:00:00Z'));
  assert.equal(past.isPast, true);
  assert.equal(past.days, 0);
});

test('extractCoordsFromMapsUrl parses @lat,lng and builds embed URL', () => {
  const url = 'https://www.google.com/maps/place/Al+Hammad+Banquet/@24.910623,67.0354857,17z';
  assert.deepEqual(extractCoordsFromMapsUrl(url), { lat: 24.910623, lng: 67.0354857 });
  assert.equal(
    buildGoogleMapsEmbedUrl(url),
    'https://maps.google.com/maps?q=24.910623,67.0354857&z=16&output=embed',
  );
  // Fallback when empty
  assert.deepEqual(extractCoordsFromMapsUrl(''), { lat: 24.910623, lng: 67.0354857 });
});

test('formatBrideDisplay preserves Daughter of prefix', () => {
  assert.equal(formatBrideDisplay('Daughter of Muhammad Ajaz'), 'Daughter of Muhammad Ajaz');
  assert.equal(formatBrideDisplay('Muhammad Ajaz'), 'Daughter of Muhammad Ajaz');
  assert.equal(formatBrideDisplay(''), '');
});

test('formatGroomFatherLine formats S/O line and (Late) suffix', () => {
  assert.equal(
    formatGroomFatherLine('Muhammad Mehmood', true),
    'S/O Muhammad Mehmood (Late)',
  );
  assert.equal(
    formatGroomFatherLine('Muhammad Aleem', false),
    'S/O Muhammad Aleem',
  );
  assert.equal(
    formatGroomFatherLine('S/O Muhammad Mehmood', true),
    'S/O Muhammad Mehmood (Late)',
  );
  assert.equal(formatGroomFatherLine('', true), '');
});

test('validateWeddingConfig passes for defaults and catches missing required fields', () => {
  assert.deepEqual(validateWeddingConfig(DEFAULT_WEDDING_CONFIG), {});

  const invalid = {
    ...DEFAULT_WEDDING_CONFIG,
    couple1: { ...DEFAULT_WEDDING_CONFIG.couple1, groomName: '' },
    extras: { ...DEFAULT_WEDDING_CONFIG.extras, passwordProtection: true },
    password: '',
    googleMapsLink: 'not-a-url',
  };
  const errors = validateWeddingConfig(invalid);
  assert.ok(errors['couple1.groomName']);
  assert.ok(errors.password);
  assert.ok(errors.googleMapsLink);
});

test('buildIcsCalendarContent converts 9:00 PM PKT to 16:00 UTC and puts Naveed first', () => {
  const ics = buildIcsCalendarContent(DEFAULT_WEDDING_CONFIG);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20270121T160000Z'));
  assert.ok(ics.includes('Naveed Ahmed (S/O Muhammad Mehmood (Late)) weds Daughter of Muhammad Aleem'));
  assert.ok(ics.includes('Talha Aleem (S/O Muhammad Aleem) weds Daughter of Muhammad Ajaz (Late)'));
});

test('normalizeWhatsAppDigits and buildWhatsAppRsvpUrl format Pakistani numbers properly', () => {
  assert.equal(normalizeWhatsAppDigits('0300-1234567'), '923001234567');
  assert.equal(normalizeWhatsAppDigits('+92 321 7654321'), '923217654321');
  const waUrl = buildWhatsAppRsvpUrl(
    { ...DEFAULT_WEDDING_CONFIG, whatsappNumber: '+92 300 1112233' },
    { attendingFor: 'Both', name: 'Usman', guests: 3, message: 'Mubarak!' },
  );
  assert.ok(waUrl.startsWith('https://wa.me/923001112233?text='));
  assert.ok(decodeURIComponent(waUrl).includes('Guests: 3'));
});
