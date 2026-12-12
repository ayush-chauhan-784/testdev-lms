import { useState } from 'react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import Dialog from './Dialog.jsx';
import { SOURCES, STATUSES, title } from '../utils.js';

const empty = {
  name: '', mobile: '', email: '', course: '',
  source: 'website', status: 'new', remarks: '',
};

export default function LeadForm({ lead, onClose, onSave }) {
  const [form, setForm] = useState(
    lead ? Object.fromEntries(Object.keys(empty).map((key) => [key, lead[key] ?? ''])) : empty
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const change = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) return setError('Please enter the lead’s name.');
    if (form.mobile.replace(/\D/g, '').length < 7) return setError('Please enter a valid mobile number.');
    if (!form.course.trim()) return setError('Course or service is required.');
    setError(''); setSaving(true);
    try { await onSave(form); } catch (err) { setError(err.message); } finally { setSaving(false); }
  };
  return <Dialog
    title={lead ? 'Edit lead' : 'Add new lead'}
    subtitle={lead ? 'Update the lead information below.' : 'Capture the essentials. Everything else can come later.'}
    onClose={onClose}
    wide
  >
    <form className="form-body" onSubmit={submit}>
      {error && <div className="form-error" role="alert">
        {error}
      </div>}
      <div className="form-grid">
        <label className="field">
          <span>Full name <b>*</b></span>
          <input
            autoFocus
            name="name"
            value={form.name}
            onChange={change}
            placeholder="e.g. Aarav Sharma"
            maxLength={100}
            required
          />
        </label>
        <label className="field">
          <span>Mobile number <b>*</b></span>
          <input
            name="mobile"
            value={form.mobile}
            onChange={change}
            placeholder="e.g. +91 98765 43210"
            maxLength={24}
            inputMode="tel"
            required
          />
        </label>
        <label className="field">
          <span>Email address</span>
          <input
            name="email"
            value={form.email}
            onChange={change}
            type="email"
            placeholder="name@example.com"
            maxLength={150}
          />
        </label>
        <label className="field">
          <span>Course / service <b>*</b></span>
          <input
            name="course"
            value={form.course}
            onChange={change}
            placeholder="e.g. Website development"
            maxLength={120}
            required
          />
        </label>
        <label className="field">
          <span>Lead source</span>
          <select name="source" value={form.source} onChange={change}>
            {SOURCES.map((source) => (
              <option key={source} value={source}>{title(source)}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Lead status</span>
          <select name="status" value={form.status} onChange={change}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>{title(status)}</option>
            ))}
          </select>
        </label>
        <label className="field form-full">
          <span>Remarks</span>
          <textarea
            name="remarks"
            rows={3}
            value={form.remarks}
            onChange={change}
            placeholder="Any important details about this lead..."
            maxLength={1000}
          />
        </label>
      </div>
      <div className="dialog-footer">
        <span><b>*</b> Required fields</span>
        <div className="footer-actions">
          <button type="button" className="button button-outline" onClick={onClose}>Cancel</button>
          <button disabled={saving} type="submit" className="button button-dark">
            {saving ? <LoaderCircle className="spin" size={17} /> : <ArrowRight size={17} />}
            {lead ? 'Save changes' : 'Create lead'}
          </button>
        </div>
      </div>
    </form>
  </Dialog>;
}
