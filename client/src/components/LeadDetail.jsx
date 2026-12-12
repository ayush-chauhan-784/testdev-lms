import { useEffect } from 'react';
import {
  Activity, ArrowUpRight, CalendarClock, CalendarPlus2, Check, Clock3,
  Edit3, Mail, MessageSquareText, Phone, Plus, Trash2, X,
} from 'lucide-react';
import { date, dateTime, initials, pendingFor, isOverdue, title } from '../utils.js';
import StatusBadge from './StatusBadge.jsx';

const typeIcon = {
  created: Plus,
  updated: Edit3,
  status: Activity,
  interaction: MessageSquareText,
  followup: CalendarClock,
};

export default function LeadDetail({ lead, onClose, onEdit, onDelete, onAction, onFollowUpAction }) {
  useEffect(() => {
    const onEscape = (event) => { if (event.key === 'Escape' && !document.querySelector('.overlay')) onClose(); };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [onClose]);
  const upcoming = pendingFor(lead);
  return <div
    className="drawer-backdrop"
    onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    role="presentation"
  >
    <aside className="drawer" role="dialog" aria-modal="true" aria-label={`Details for ${lead.name}`}>
      <div className="drawer-head">
        <span>LEAD PROFILE</span>
        <button className="icon-button" onClick={onClose} aria-label="Close details">
          <X size={21} />
        </button>
      </div>
      <div className="drawer-body">
        <div className="detail-hero">
          <div className="detail-avatar">
            {initials(lead.name)}
          </div>
          <div>
            <h2>{lead.name}</h2>
            <div className="detail-meta">Added {date(lead.createdAt)} · <StatusBadge status={lead.status} /></div>
          </div>
        </div>
        <div className="detail-action-row">
          <button className="button button-dark" onClick={() => onAction('interaction', lead)}>
            <MessageSquareText size={16} /> Log interaction
          </button>
          <button className="button button-outline" onClick={() => onEdit(lead)}><Edit3 size={16} /> Edit</button>
        </div>
        <section className="detail-section">
          <div className="section-label">CONTACT INFORMATION</div>
          <div className="detail-info">
            <Phone size={17} />
            <div>
              <span>Mobile</span>
              <a href={`tel:${lead.mobile}`}>{lead.mobile}</a>
            </div>
          </div>
          <div className="detail-info">
            <Mail size={17} />
            <div>
              <span>Email</span>
              {lead.email ? <a href={`mailto:${lead.email}`}>{lead.email}</a> : <strong>Not added</strong>}
            </div>
          </div>
          <div className="detail-two-col">
            <div>
              <span>Course / service</span>
              <strong>{lead.course}</strong>
            </div>
            <div>
              <span>Source</span>
              <strong>{title(lead.source)}</strong>
            </div>
          </div>
          {lead.remarks && <div className="detail-remarks">
            <span>Remarks</span>
            <p>{lead.remarks}</p>
          </div>}
        </section>
        <section className="detail-section">
          <div className="section-label section-label-between">
            FOLLOW-UP
            <button onClick={() => onAction('schedule', lead)} className="text-button">
            <Plus size={15} />
            {upcoming ? 'Reschedule' : 'Schedule'}
            </button>
          </div>
          {upcoming ? <div className={`pending-card ${isOverdue(upcoming) ? 'pending-overdue' : ''}`}>
            <div className="pending-date-icon">
              <CalendarClock size={21} />
            </div>
            <div className="pending-card-content">
              <span>{isOverdue(upcoming) ? 'OVERDUE' : 'SCHEDULED'}</span>
              <strong>{dateTime(upcoming.date)}</strong>
              {upcoming.note && <p>{upcoming.note}</p>}
              <div className="pending-actions">
                <button onClick={() => onFollowUpAction(lead, upcoming, 'complete')}><Check size={14} /> Complete</button>
                <button onClick={() => onFollowUpAction(lead, upcoming, 'cancel')}>Cancel</button>
              </div>
            </div>
          </div>
            : <div className="empty-followup">
              <CalendarPlus2 size={21} />
              <span>No active follow-up</span>
              <button onClick={() => onAction('schedule', lead)}>Schedule now <ArrowUpRight size={14} /></button>
            </div>}
          {(lead.followUps || []).filter((f) => f.status !== 'pending').length > 0 && <div className="history-followups">
            {lead.followUps.filter((f) => f.status !== 'pending').slice(0, 4).map((f) => <div key={f._id}>
              <span>{dateTime(f.date)}</span>
              <strong>{title(f.status)}</strong>
            </div>)}
          </div>}
        </section>
        <section className="detail-section activity-section">
          <div className="section-label section-label-between">ACTIVITY HISTORY <span>{(lead.history || []).length} events</span></div>
          <div className="timeline">
            {(lead.history || []).map((entry) => {
              const Icon = typeIcon[entry.type] || Clock3;
              return <div className="timeline-item" key={entry._id}>
                <div className="timeline-icon">
                  <Icon size={14} />
                </div>
                <div className="timeline-copy">
                  <div className="timeline-title">
                    {title(entry.type === 'followup' ? 'Follow-up' : entry.type)}
                    {entry.method && <span>· {title(entry.method)}</span>}
                  </div>
                  <p>{entry.message}</p>
                  <time>{dateTime(entry.at)}</time>
                </div>
              </div>;
            })}
          </div>
        </section>
        <button className="delete-link" onClick={() => onDelete(lead)}><Trash2 size={16} /> Delete this lead</button>
      </div>
    </aside>
  </div>;
}
