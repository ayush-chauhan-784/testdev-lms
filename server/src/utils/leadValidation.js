import { SOURCES, STATUSES, METHODS } from './constants.js';

export const normalizeMobile = (mobile) => String(mobile ?? '').replace(/\D/g, '');
export const clean = (value) => String(value ?? '').trim();

export function validateLead(body = {}) {
  const lead = {
    name: clean(body.name),
    mobile: clean(body.mobile),
    email: clean(body.email).toLowerCase(),
    course: clean(body.course),
    source: clean(body.source || 'website').toLowerCase(),
    status: clean(body.status || 'new').toLowerCase(),
    remarks: clean(body.remarks),
  };
  lead.mobileNormalized = normalizeMobile(lead.mobile);

  if (lead.name.length < 2 || lead.name.length > 100) return { error: 'Name must be 2–100 characters.' };
  if (!/^[+\d\s()-]+$/.test(lead.mobile) || lead.mobileNormalized.length < 7 || lead.mobileNormalized.length > 15) {
    return { error: 'Enter a valid mobile number (7–15 digits).' };
  }
  if (lead.email && (lead.email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email))) {
    return { error: 'Enter a valid email address.' };
  }
  if (!lead.course || lead.course.length > 120) return { error: 'Course / service is required (max 120 characters).' };
  if (!SOURCES.includes(lead.source)) return { error: 'Choose a valid lead source.' };
  if (!STATUSES.includes(lead.status)) return { error: 'Choose a valid lead status.' };
  if (lead.remarks.length > 1000) return { error: 'Remarks must be under 1,000 characters.' };
  return { value: lead };
}

export function validateInteraction(body = {}) {
  const method = clean(body.method).toLowerCase();
  const message = clean(body.message);
  const status = clean(body.status).toLowerCase();
  if (!METHODS.includes(method)) return { error: 'Choose a communication method.' };
  if (!message || message.length > 1500) return { error: 'Write a note (max 1,500 characters).' };
  if (status && !STATUSES.includes(status)) return { error: 'Choose a valid status.' };
  return { value: { method, message, status } };
}

export function validateFollowUp(body = {}) {
  const date = new Date(body.date);
  const note = clean(body.note);
  if (!body.date || Number.isNaN(date.getTime()) || date.getTime() < Date.now() - 60_000) {
    return { error: 'Choose a future follow-up date and time.' };
  }
  if (note.length > 500) return { error: 'Follow-up note must be under 500 characters.' };
  return { value: { date, note } };
}
