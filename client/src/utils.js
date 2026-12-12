export const STATUSES = ['new', 'contacted', 'interested', 'follow-up', 'converted', 'lost'];
export const SOURCES = ['website', 'phone', 'referral', 'walk-in', 'social media', 'other'];
export const METHODS = ['call', 'whatsapp', 'email', 'meeting', 'sms', 'other'];

export const title = (value = '') =>
  value.replace(/(^|[-\s])\S/g, (char) => char.toUpperCase());

export function date(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function dateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function todayLabel() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2)
    .map((word) => word[0]?.toUpperCase()).join('');

export const mobileDigits = (value) => String(value || '').replace(/\D/g, '');

export const pendingFor = (lead) =>
  (lead.followUps || []).find((item) => item.status === 'pending');

export const allFollowUps = (leads) => leads.flatMap((lead) =>
  (lead.followUps || []).map((item) => ({
    ...item,
    leadId: lead._id,
    leadName: lead.name,
    course: lead.course,
    mobile: lead.mobile,
  }))
);

export const isOverdue = (followUp) =>
  followUp?.status === 'pending' && new Date(followUp.date).getTime() < Date.now();

export function periodRange(period) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  if (period === 'week') {
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  } else if (period === 'month') {
    start.setDate(1);
  }

  return { start, end: new Date() };
}

export function downloadCsv(leads, filename) {
  const headers = [
    'Name', 'Mobile', 'Email', 'Course / Service',
    'Source', 'Status', 'Remarks', 'Created At',
  ];

  const rows = leads.map((lead) => [
    lead.name,
    lead.mobile,
    lead.email,
    lead.course,
    lead.source,
    lead.status,
    lead.remarks,
    new Date(lead.createdAt).toISOString(),
  ]);

  function escape(value) {
    const safe = String(value ?? '').replace(/^[=+@-]/, (char) => `'${char}`);
    return `"${safe.replace(/"/g, '""')}"`;
  }

  const content = '\uFEFF' + [headers, ...rows]
    .map((row) => row.map(escape).join(','))
    .join('\r\n');

  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function toLocalInput(value) {
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
