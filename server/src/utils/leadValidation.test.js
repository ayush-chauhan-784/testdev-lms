import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeMobile, validateLead, validateInteraction, validateFollowUp } from './leadValidation.js';

const sample = { name: 'Alex Kumar', mobile: '+91 98765-43210', course: 'UI Design', source: 'referral', status: 'new' };

test('mobile cleanup supports spaces and punctuation', () => {
  assert.equal(normalizeMobile(sample.mobile), '919876543210');
});

test('valid lead data is normalized', () => {
  const { value, error } = validateLead(sample);
  assert.equal(error, undefined);
  assert.equal(value.mobileNormalized, '919876543210');
  assert.equal(value.source, 'referral');
});

test('rejects bad input', () => {
  assert.match(validateLead({ ...sample, mobile: 'abc' }).error, /mobile/);
  assert.match(validateLead({ ...sample, email: 'not-an-email' }).error, /email/);
  assert.match(validateLead({ ...sample, status: 'unknown' }).error, /status/);
});

test('interaction requires a method and note', () => {
  assert.match(validateInteraction({ method: 'call' }).error, /note/);
  assert.equal(validateInteraction({ method: 'call', message: 'Discussed pricing' }).value.method, 'call');
});

test('follow-up validation keeps future schedules and rejects past dates', () => {
  const future = new Date(Date.now() + 86_400_000).toISOString();
  const past = new Date(Date.now() - 86_400_000).toISOString();
  assert.equal(validateFollowUp({ date: future, note: 'Call back' }).value.note, 'Call back');
  assert.match(validateFollowUp({ date: past }).error, /future/);
});
