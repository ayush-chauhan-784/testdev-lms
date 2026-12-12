import { useMemo, useState } from 'react';
import { ArrowRight, CalendarClock, Check, Clock3, ListChecks, PhoneCall } from 'lucide-react';
import { allFollowUps, dateTime, initials, isOverdue, title } from '../utils.js';

const tabs = [
  { key: 'pending', label: 'Pending' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
  { key: 'all', label: 'All history' },
];

export default function FollowUps({ leads, onOpen, onCloseFollowUp, onNavigate }) {
  const [tab, setTab] = useState('pending');
  const all = useMemo(() => allFollowUps(leads), [leads]);
  const pending = all.filter((f) => f.status === 'pending');
  const overdue = pending.filter(isOverdue);
  const completed = all.filter((f) => f.status === 'completed');
  const filtered = all
    .filter((item) => tab === 'all' || (tab === 'overdue' ? isOverdue(item) : item.status === tab))
    .sort((a, b) => {
      if (tab === 'completed' || tab === 'all') {
        return new Date(b.closedAt || b.date) - new Date(a.closedAt || a.date);
      }
      return new Date(a.date) - new Date(b.date);
    });
  const cards = [
    { label: 'Pending follow-ups', value: pending.length, icon: CalendarClock },
    { label: 'Overdue', value: overdue.length, icon: Clock3 },
    { label: 'Completed', value: completed.length, icon: ListChecks },
  ];
  const tabCounts = {
    pending: pending.length,
    overdue: overdue.length,
    completed: completed.length,
    all: all.length,
  };
  return <>
    <div className="page-head">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> STAY CONNECTED</div>
        <h1>Follow-up tracker<span className="heading-dot">.</span></h1>
        <p>Never lose a conversation or miss the next step.</p>
      </div>
      <button className="button button-outline" onClick={() => onNavigate('leads')}>All leads <ArrowRight size={17} /></button>
    </div>
    <div className="mini-stat-grid">
      {cards.map(({ icon: Icon, label, value }) => <div className="mini-stat" key={label}>
        <div>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
        <div className="mini-stat-icon">
          <Icon size={22} />
        </div>
      </div>)}
    </div>
    <section className="panel followup-panel">
      <div className="panel-header">
        <div>
          <div className="panel-kicker">YOUR SCHEDULE</div>
          <h2>Follow-up activity</h2>
          <p>Track what is planned, due and completed.</p>
        </div>
      </div>
      <div className="tab-row" role="tablist" aria-label="Follow-up status">
        {tabs.map((item) => <button
          key={item.key}
          role="tab"
          aria-selected={tab === item.key}
          className={`tab-button ${tab === item.key ? 'tab-active' : ''}`}
          onClick={() => setTab(item.key)}
        >
          {item.label}
          <span>{tabCounts[item.key]}</span>
        </button>)}
      </div>
      {filtered.length ? <div className="followup-list">
        {filtered.map((item) => {
          const lead = leads.find((l) => l._id === item.leadId);
          if (!lead) return null;
          return <div className="followup-row" key={item._id}>
            <div className="list-avatar">
              {initials(item.leadName)}
            </div>
            <div className="followup-person">
              <button onClick={() => onOpen(lead)}>
                {item.leadName}
              </button>
              <span>{item.course} · {item.mobile}</span>
              {item.note && <p>{item.note}</p>}
            </div>
            <div className="followup-time">
              <strong>{dateTime(item.date)}</strong>
              <span className={`due-chip ${isOverdue(item) ? 'overdue' : ''}`}>
                {isOverdue(item) ? 'Overdue' : item.status === 'pending' ? 'Upcoming' : title(item.status)}
              </span>
            </div>
            {item.status === 'pending' && <div className="followup-buttons">
              <button
                className="button button-outline button-small"
                onClick={() => onCloseFollowUp(lead, item, 'complete')}
              ><Check size={15} /> Complete</button>
              <button className="icon-button" onClick={() => onOpen(lead)} aria-label={`Open ${lead.name}`}>
                <ArrowRight size={17} />
              </button>
            </div>}
          </div>;
        })}
      </div>
        : <div className="empty-state">
          <div className="empty-state-icon">
            <PhoneCall size={27} />
          </div>
          <strong>
            {tab === 'overdue'
              ? 'Nothing overdue'
              : tab === 'pending' ? 'No pending follow-ups' : 'No follow-ups here'}
          </strong>
          <p>{tab === 'overdue' ? 'Great — your scheduled tasks are on track.' : 'Schedule follow-ups from an individual lead profile.'}</p>
          <button className="text-button" onClick={() => onNavigate('leads')}>Browse leads <ArrowRight size={16} /></button>
        </div>}
    </section>
  </>;
}
