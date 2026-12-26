import test from 'node:test';
import assert from 'node:assert/strict';
import { WEDDING_CONFIG } from '../config/weddingConfig';
import {
  buildGoogleMapsEmbedUrl,
  buildIcsCalendarContent,
  extractCoordsFromMapsUrl,
  formatBrideDisplay,
  formatGroomFatherLine,
  formatWeddingDate,
  formatWeddingTime,
  getKarachiCountdown,
  resolvePalette,
} from './weddingLogic';

test('formatWeddingDate formats YYYY-MM-DD accurately without UTC day shift', () => {
  assert.equal(formatWeddingDate('2027-01-21', 'long'), '21 January 2027');
  assert.equal(formatWeddingDate('2027-01-21', 'short-with-day'), '01/21/2027, Thursday');
  assert.equal(formatWeddingDate('2027-01-21', 'full'), 'Thursday, 21 January 2027');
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
    'https://maps.google.com/maps?q=24.910623,67.0354857&output=embed',
  );
  assert.deepEqual(extractCoordsFromMapsUrl(''), { lat: 24.910623, lng: 67.0354857 });
});

test('formatBrideDisplay preserves Daughter of prefix', () => {
  assert.equal(formatBrideDisplay('Daughter of Muhammad Ajaz'), 'Daughter of Muhammad Ajaz');
  assert.equal(formatBrideDisplay('Muhammad Ajaz'), 'Daughter of Muhammad Ajaz');
  assert.equal(formatBrideDisplay(''), '');
});

test('formatGroomFatherLine formats S/O line and (Late) suffix', () => {
  assert.equal(
    formatGroomFatherLine('Mehmood Ahmed', true),
    'S/O Mehmood Ahmed (Late)',
  );
  assert.equal(
    formatGroomFatherLine('Muhammad Aleem', false),
    'S/O Muhammad Aleem',
  );
  assert.equal(
    formatGroomFatherLine('S/O Mehmood Ahmed', true),
    'S/O Mehmood Ahmed (Late)',
  );
  assert.equal(formatGroomFatherLine('', true), '');
});

test('buildIcsCalendarContent converts 9:00 PM PKT to 16:00 UTC and puts Naveed first', () => {
  const ics = buildIcsCalendarContent(WEDDING_CONFIG);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20270121T160000Z'));
  assert.ok(ics.includes('Two Hearts\\, One Celebration — Barat and Walima'));
  assert.ok(ics.includes('Naveed Ahmed (S/O Mehmood Ahmed (Late)) weds Daughter of Muhammad Aleem'));
  assert.ok(ics.includes('Talha Aleem (S/O Muhammad Aleem) weds Daughter of Muhammad Ajaz (Late)'));
});

test('WEDDING_CONFIG uses Royal Plum and Pearl theme and /nasheed.mp3 at 40% volume', () => {
  const palette = resolvePalette(WEDDING_CONFIG);
  assert.equal(WEDDING_CONFIG.paletteId, 'plum-pearl');
  assert.equal(palette.bg, '#120B0E');
  assert.equal(palette.ink, '#F6EEE3');
  assert.equal(palette.accent, '#D9B76A');
  assert.equal(WEDDING_CONFIG.musicPath, '/nasheed.mp3');
  assert.equal(WEDDING_CONFIG.musicVolume, 0.4);
});
