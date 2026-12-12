import { useState } from 'react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import Dialog from './Dialog.jsx';
import { METHODS, STATUSES, title, toLocalInput } from '../utils.js';

export default function ActionDialog({ action, lead, onClose, onSubmit }) {
  const isInteraction = action === 'interaction';
  const isSchedule = action === 'schedule';
  const [method, setMethod] = useState('call');
  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');
  const [time, setTime] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    return toLocalInput(tomorrow);
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const heading = isInteraction
    ? 'Log interaction'
    : isSchedule ? 'Schedule follow-up'
      : action === 'complete' ? 'Complete follow-up' : 'Cancel follow-up';
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (isInteraction && !note.trim()) return setError('Please enter your communication notes.');
    if (isSchedule && new Date(time).getTime() <= Date.now()) return setError('Choose a future date and time.');
    setSaving(true);
    try {
      let payload;
      if (isInteraction) {
        payload = { method, message: note, status };
      } else if (isSchedule) {
        payload = { date: new Date(time).toISOString(), note };
      } else {
        payload = { status: action === 'complete' ? 'completed' : 'cancelled', note };
      }
      await onSubmit(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  return <Dialog title={heading} subtitle={`For ${lead?.name || 'this lead'}`} onClose={onClose}>
    <form className="form-body" onSubmit={submit}>
      {error && <div className="form-error" role="alert">
        {error}
      </div>}
      <div className="form-grid single-column">
        {isInteraction && <>
          <label className="field">
            <span>Communication method</span>
            <select value={method} onChange={(event) => setMethod(event.target.value)}>
              {METHODS.map((item) => (
                <option key={item} value={item}>{title(item)}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Update status (optional)</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">Keep current status ({title(lead.status)})</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>{title(item)}</option>
              ))}
            </select>
          </label>
        </>}
        {isSchedule && <label className="field">
          <span>Follow-up date & time <b>*</b></span>
          <input
            type="datetime-local"
            value={time}
            min={toLocalInput(new Date())}
            onChange={(event) => setTime(event.target.value)}
            required
          />
        </label>}
        <label className="field">
          <span>{isInteraction ? 'Conversation notes *' : isSchedule ? 'Follow-up reminder' : 'Closing note (optional)'}</span>
          <textarea
            autoFocus={!isSchedule}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={4}
            maxLength={isInteraction ? 1500 : 500}
            placeholder={isInteraction
              ? 'What did you discuss? What is the next step?'
              : isSchedule
                ? 'What should you discuss during this follow-up?'
                : 'Add a short note about the outcome...'}
            required={isInteraction}
          />
        </label>
      </div>
      <div className="dialog-footer dialog-footer-right">
        <button type="button" className="button button-outline" onClick={onClose}>Cancel</button>
        <button disabled={saving} className="button button-dark" type="submit">
          {saving ? <LoaderCircle className="spin" size={17} /> : <ArrowRight size={17} />}
          {isInteraction ? 'Save interaction' : isSchedule ? 'Schedule' : 'Confirm'}
        </button>
      </div>
    </form>
  </Dialog>;
}
