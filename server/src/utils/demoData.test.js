import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateLead } from './leadValidation.js';
import { METHODS, SOURCES, STATUSES } from './constants.js';

const file = new URL('../data/demoLeads.json', import.meta.url);
const leads = JSON.parse(readFileSync(fileURLToPath(file), 'utf8'));

test('demo dataset contains 25 leads', () => {
  assert.equal(leads.length, 25);
});

test('every demo lead passes the standard form validation', () => {
  for (const lead of leads) {
    const result = validateLead(lead);
    assert.equal(result.error, undefined, `${lead.name}: ${result.error}`);
  }
});

test('demo phone numbers are unique', () => {
  const phones = leads.map((lead) => validateLead(lead).value.mobileNormalized);
  assert.equal(new Set(phones).size, phones.length);
});

test('demo includes all lead statuses', () => {
  for (const status of STATUSES) assert.ok(leads.some((lead) => lead.status === status));
});

test('demo includes valid sources, contact methods and follow-up statuses', () => {
  const validFollowUps = ['pending', 'completed', 'cancelled', 'rescheduled'];
  for (const lead of leads) {
    assert.ok(SOURCES.includes(lead.source));
    if (lead.contact) assert.ok(METHODS.includes(lead.contact.method));
    for (const followUp of lead.followUps || []) {
      assert.ok(validFollowUps.includes(followUp.status));
      assert.ok(Number.isInteger(followUp.daysFromNow));
    }
  }
});

test('demo exercises past, future and finished follow-ups', () => {
  const followUps = leads.flatMap((lead) => lead.followUps || []);
  assert.ok(followUps.some((item) => item.status === 'pending' && item.daysFromNow < 0));
  assert.ok(followUps.some((item) => item.status === 'pending' && item.daysFromNow > 0));
  assert.ok(followUps.some((item) => item.status === 'completed'));
  assert.ok(followUps.some((item) => item.status === 'rescheduled'));
});
