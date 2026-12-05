// Shared test set T1–T8 + acceptance criteria AC1–AC6 for the code-based solution.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const rules = require('../src/rules.js');

const check = (start, duration, blocked = false) => rules.checkAvailability({ start, duration, blocked });
const snapshot = () => JSON.stringify(rules.ROOM.bookings);

test('T1 valid free interval 15:00 + 60 -> Available', () => {
  const r = check('15:00', '60');
  assert.equal(r.available, true);
  assert.equal(r.reasonCode, 'AVAILABLE');
});

test('T2 overlap 10:30 + 60 -> Unavailable (OVERLAP)', () => {
  const r = check('10:30', '60');
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'OVERLAP');
  assert.match(r.message, /Intro Physics Lecture/);
});

test('T3 blocked room 15:00 + 60 -> Unavailable (ROOM_BLOCKED)', () => {
  const r = check('15:00', '60', true);
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'ROOM_BLOCKED');
});

test('T4 duration 0 -> validation error', () => {
  const r = check('15:00', '0');
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'INVALID_DURATION');
});

test('T5 duration 121 -> validation error', () => {
  const r = check('15:00', '121');
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'INVALID_DURATION');
});

test('T6 past start 08:00 + 30 -> validation error', () => {
  const r = check('08:00', '30');
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'PAST_START');
});

test('T7 adjacent 11:00 + 120 (ends 13:00) -> Available', () => {
  const r = check('11:00', '120');
  assert.equal(r.available, true);
  assert.equal(r.reasonCode, 'AVAILABLE');
});

test('T8 booking data unchanged after all checks', () => {
  const before = snapshot();
  ['15:00', '10:30', '08:00', '11:00', 'abc', ''].forEach((s) => {
    ['60', '0', '121', '120', 'x'].forEach((d) => { check(s, d); check(s, d, true); });
  });
  assert.equal(snapshot(), before);
  assert.ok(Object.isFrozen(rules.ROOM.bookings));
});

// Extra edge cases for AC1, AC2, AC6
test('AC1 start equal to current time (09:00) is not in the future', () => {
  assert.equal(check('09:00', '30').reasonCode, 'PAST_START');
});

test('AC2 duration 120 is allowed, 1 is allowed, -5 is rejected', () => {
  assert.equal(check('15:00', '120').available, true);
  assert.equal(check('15:00', '1').available, true);
  assert.equal(check('15:00', '-5').reasonCode, 'INVALID_DURATION');
});

test('AC3 a booking ending exactly when another starts does not overlap (09:30 + 30)', () => {
  assert.equal(check('09:30', '30').available, true);
});

test('AC6 empty or malformed input gets an understandable message', () => {
  for (const [s, d] of [['', '60'], ['25:00', '60'], ['11:00', ''], ['11:00', '1.5'], ['<b>x</b>', '60']]) {
    const r = check(s, d);
    assert.equal(r.available, false);
    assert.equal(r.reasonCode, 'INVALID_INPUT');
    assert.ok(r.message.length > 10);
  }
});

test('Booking must end by 24:00', () => {
  assert.equal(check('23:30', '60').reasonCode, 'INVALID_INPUT');
});

test('Regression #2: duration 121 is rejected with a message that names 121 and the 120-minute limit', () => {
  const before = snapshot();
  const r = check('15:00', '121');
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'INVALID_DURATION');
  assert.match(r.message, /\b121 minutes\b/);
  assert.match(r.message, /\b120\b/);
  assert.equal(check('15:00', '120').available, true);
  assert.equal(snapshot(), before);
});

test('Regression #2: a huge duration from the URL is rejected without printing Infinity', () => {
  const r = check('15:00', '9'.repeat(400));
  assert.equal(r.reasonCode, 'INVALID_DURATION');
  assert.doesNotMatch(r.message, /Infinity|e\+/);
  assert.match(r.message, /\b120\b/);
});
