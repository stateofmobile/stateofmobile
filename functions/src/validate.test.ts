// Run with `npm test` (Node strips the types itself).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from './validate.ts';

const ok = (body: unknown) => { const r = validate(body); assert.ok(r.ok, r.ok ? '' : r.error); return r; };
const rejects = (body: unknown) => assert.equal(validate(body).ok, false);

test('accepts a valid submission and keeps the email apart', () => {
  const r = ok({
    answers: { role: 'Other', role__other: ' Indie dev ', frameworks_used: ['Native Android', 'Flutter'], and_ui: 'Jetpack Compose', country: 'France' },
    notifyEmail: ' Me@Example.com ',
  });
  assert.deepEqual(r.answers, { role: 'Other', role__other: 'Indie dev', frameworks_used: ['Native Android', 'Flutter'], and_ui: 'Jetpack Compose', country: 'France' });
  assert.equal(r.email, 'me@example.com');
});

test('accepts an empty submission without email', () => { assert.equal(ok({ answers: {} }).email, undefined); });

test('rejects unknown questions and options', () => {
  rejects({ answers: { nope: 'x' } });
  rejects({ answers: { role: 'Astronaut' } });
  rejects({ answers: { frameworks_used: ['Native Android', 'Cobol'] } });
  rejects({ answers: { frameworks_used: 'Native Android' } });
});

test('rejects answers to sections and Other fields that do not apply', () => {
  rejects({ answers: { and_ui: 'Jetpack Compose' } });
  rejects({ answers: { frameworks_used: ['Flutter'], and_ui: 'Jetpack Compose' } });
  rejects({ answers: { role: 'Tech lead / architect', role__other: 'x' } });
});

test('enforces max, duplicates and text length', () => {
  rejects({ answers: { frameworks_used: ['Flutter', 'Flutter'] } });
  rejects({ answers: { country: 'x'.repeat(301) } });
  rejects({ answers: { country: '   ' } });
});

test('the email cannot hide inside the answers, and must look like one', () => {
  rejects({ answers: { notify_email: 'me@example.com' } });
  rejects({ answers: {}, notifyEmail: 'not an email' });
  rejects({ answers: {}, notifyEmail: 42 });
});

test('rejects malformed bodies', () => { rejects(null); rejects('x'); rejects({}); rejects({ answers: [] }); });
