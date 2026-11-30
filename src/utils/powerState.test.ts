import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cancelCountdown,
  completeShutdown,
  countChecklistProgress,
  createInitialPowerState,
  formatCountdown,
  initiateShutdown,
  powerOnSystem,
  resolveMaintenanceMessage,
  setAllChecklistItems,
  tickCountdown,
  toggleChecklistItemById,
  validateCustomMessage,
} from './powerState';

test('immediate shutdown (0s delay) transitions directly to maintenance mode', () => {
  const initial = createInitialPowerState();
  const next = initiateShutdown(initial, '2026-11-30T10:00:00.000Z');
  assert.equal(next.phase, 'maintenance');
  assert.equal(next.shutdownAtIso, '2026-11-30T10:00:00.000Z');
  assert.equal(next.history.length, 1);
  assert.equal(next.history[0].action, 'shutdown');
});

test('delayed shutdown enters countdown, ticks down, and completes into maintenance', () => {
  const initial = { ...createInitialPowerState(), delaySeconds: 5 as const };
  const counting = initiateShutdown(initial, '2026-11-30T10:00:00.000Z');
  assert.equal(counting.phase, 'countdown');
  assert.equal(counting.remainingSeconds, 5);

  let current = counting;
  for (let i = 0; i < 4; i++) {
    current = tickCountdown(current, '2026-11-30T10:00:04.000Z');
    assert.equal(current.phase, 'countdown');
  }
  assert.equal(current.remainingSeconds, 1);

  const done = tickCountdown(current, '2026-11-30T10:00:05.000Z');
  assert.equal(done.phase, 'maintenance');
  assert.equal(done.shutdownAtIso, '2026-11-30T10:00:05.000Z');
});

test('cancelling countdown returns to ready state and logs cancellation', () => {
  const initial = { ...createInitialPowerState(), delaySeconds: 10 as const };
  const counting = initiateShutdown(initial, '2026-11-30T10:00:00.000Z');
  const cancelled = cancelCountdown(counting, '2026-11-30T10:00:02.000Z');
  assert.equal(cancelled.phase, 'ready');
  assert.equal(cancelled.remainingSeconds, 0);
  assert.equal(cancelled.history[0].action, 'cancelled');
});

test('powerOnSystem restores ready state from maintenance', () => {
  const initial = createInitialPowerState();
  const down = completeShutdown(initial, '2026-11-30T10:00:00.000Z');
  assert.equal(down.phase, 'maintenance');
  const up = powerOnSystem(down, '2026-11-30T10:30:00.000Z');
  assert.equal(up.phase, 'ready');
  assert.equal(up.shutdownAtIso, null);
  assert.equal(up.history.length, 2);
  assert.equal(up.history[0].action, 'power_on');
});

test('checklist progress and toggle helpers update accurately', () => {
  const initial = createInitialPowerState();
  const initialProgress = countChecklistProgress(initial.checklist);
  assert.equal(initialProgress.completed, 2);
  assert.equal(initialProgress.total, 4);
  assert.equal(initialProgress.allDone, false);

  const toggled = toggleChecklistItemById(initial.checklist, 'eject_usb');
  assert.equal(countChecklistProgress(toggled).completed, 3);

  const allChecked = setAllChecklistItems(toggled, true);
  assert.equal(countChecklistProgress(allChecked).allDone, true);
});

test('custom message validation rejects empty custom input', () => {
  assert.ok(validateCustomMessage('custom', '   ') !== null);
  assert.equal(validateCustomMessage('custom', 'เปลี่ยน SSD ใหม่'), null);
  assert.equal(validateCustomMessage('system_update', ''), null);
  assert.equal(
    resolveMaintenanceMessage('custom', 'เปลี่ยน SSD ใหม่'),
    'เปลี่ยน SSD ใหม่'
  );
});

test('formatCountdown formats seconds cleanly with leading zeros', () => {
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(5), '00:05');
  assert.equal(formatCountdown(65), '01:05');
});
