import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampClawPosition,
  findNearestCapsule,
  getBirthdayCountdown,
  getElapsedDuration,
  padTwo,
  parseInitialPageFromSearch,
} from './birthdayMath';

test('getBirthdayCountdown computes exact days/hours/min/sec before Dec 3', () => {
  const dec1 = new Date(2026, 11, 1, 10, 30, 0, 0);
  const res = getBirthdayCountdown(dec1, 12, 3);
  assert.equal(res.isBirthdayToday, false);
  assert.equal(res.days, 1);
  assert.equal(res.hours, 13);
  assert.equal(res.minutes, 30);
  assert.equal(res.seconds, 0);
});

test('getBirthdayCountdown returns birthday active on Dec 3', () => {
  const dec3 = new Date(2026, 11, 3, 15, 0, 0, 0);
  const res = getBirthdayCountdown(dec3, 12, 3);
  assert.equal(res.isBirthdayToday, true);
  assert.equal(res.days, 0);
  assert.equal(res.hours, 0);
});

test('getBirthdayCountdown wraps to next year after Dec 3', () => {
  const dec5 = new Date(2026, 11, 5, 0, 0, 0, 0);
  const res = getBirthdayCountdown(dec5, 12, 3);
  assert.equal(res.isBirthdayToday, false);
  assert.equal(res.days, 363);
});

test('getElapsedDuration computes exact years, months, days, and totalDays', () => {
  const ref = new Date(2026, 11, 1, 12, 0, 0, 0);
  const elapsed = getElapsedDuration('2007-12-03', ref);
  assert.equal(elapsed.years, 18);
  assert.equal(elapsed.months, 11);
  assert.equal(elapsed.days, 28);
  assert.ok(elapsed.totalDays > 6900);
});

test('clampClawPosition bounds coordinates within cabinet limits', () => {
  assert.deepEqual(clampClawPosition({ x: 120, y: -90 }), { x: 78, y: -50 });
  assert.deepEqual(clampClawPosition({ x: -120, y: 90 }), { x: -78, y: 50 });
  assert.deepEqual(clampClawPosition({ x: 15, y: 10 }), { x: 15, y: 10 });
});

test('findNearestCapsule picks closest capsule by horizontal distance', () => {
  const capsules = [
    { id: 'a', x: -50, y: 0 },
    { id: 'b', x: 10, y: 0 },
    { id: 'c', x: 60, y: 0 },
  ];
  assert.equal(findNearestCapsule(18, capsules)?.id, 'b');
  assert.equal(findNearestCapsule(-40, capsules)?.id, 'a');
  assert.equal(findNearestCapsule(0, []), null);
});

test('padTwo pads single digits cleanly', () => {
  assert.equal(padTwo(3), '03');
  assert.equal(padTwo(12), '12');
  assert.equal(padTwo(-2), '00');
});

test('parseInitialPageFromSearch supports autostart and bounded page params', () => {
  assert.equal(parseInitialPageFromSearch('?autostart=1', 10), 1);
  assert.equal(parseInitialPageFromSearch('?page=5', 10), 5);
  assert.equal(parseInitialPageFromSearch('?page=99', 10), 0);
  assert.equal(parseInitialPageFromSearch('', 10), 0);
});
