import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  debounce,
  formatMemoryUsage,
  formatResponseTime,
  formatTimestamp,
  formatTokensPerSecond,
  generateId,
  truncateText,
} from '../src/utils/helpers.ts';

test('generateId returns unique non-empty ids', () => {
  const ids = new Set(Array.from({ length: 100 }, () => generateId()));
  assert.equal(ids.size, 100);
  for (const id of ids) assert.ok(id.length > 0);
});

test('formatTimestamp handles invalid and future dates', () => {
  assert.equal(formatTimestamp(new Date('invalid')), 'Unknown time');
  assert.equal(formatTimestamp(new Date(Date.now() + 60_000)), 'Just now');
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  assert.equal(formatTimestamp(twoHoursAgo), '2h ago');
});

test('truncateText handles bounds and tiny limits', () => {
  assert.equal(truncateText('hello', 10), 'hello');
  assert.equal(truncateText('hello world', 8), 'hello...');
  assert.equal(truncateText('hello', 3), 'hel');
  assert.equal(truncateText('hello', 0), '');
  assert.equal(truncateText('hello', -5), '');
});

test('format helpers guard non-finite and negative values', () => {
  assert.equal(formatTokensPerSecond(12.34), '12.3 tok/s');
  assert.equal(formatTokensPerSecond(Number.NaN), '—');
  assert.equal(formatResponseTime(950), '950ms');
  assert.equal(formatResponseTime(1500), '1.5s');
  assert.equal(formatResponseTime(-1), '—');
  assert.equal(formatMemoryUsage(2 * 1024 * 1024), '2.0 MB');
  assert.equal(formatMemoryUsage(2 * 1024 * 1024 * 1024), '2.0 GB');
  assert.equal(formatMemoryUsage(Number.POSITIVE_INFINITY), '—');
});

test('debounce delays and can be cancelled', async () => {
  let calls = 0;
  const fn = debounce((value: number) => {
    calls += value;
  }, 10);
  fn(1);
  fn(2);
  fn.cancel();
  await new Promise(resolve => setTimeout(resolve, 25));
  assert.equal(calls, 0);

  fn(3);
  await new Promise(resolve => setTimeout(resolve, 25));
  assert.equal(calls, 3);
});
