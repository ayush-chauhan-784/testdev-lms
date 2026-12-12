import { ArrowRight, ArrowUpRight, CalendarClock, CheckCircle2, Clock3, Flag, Plus, UserRoundPlus, Users, TrendingUp } from 'lucide-react';
import StatusBadge from '../components/StatusBadge.jsx';
import { dateTime, initials, isOverdue, pendingFor, STATUSES, title, todayLabel } from '../utils.js';

export default function Dashboard({ leads, onNavigate, onOpen, onAdd }) {
  const pending = leads
    .flatMap((lead) => (lead.followUps || [])
      .filter((followUp) => followUp.status === 'pending')
      .map((followUp) => ({ ...followUp, lead })))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const overdue = pending.filter(isOverdue);
  const upcoming = pending.filter((item) =>
    !isOverdue(item) && new Date(item.date).getTime() <= Date.now() + 7 * 24 * 60 * 60 * 1000
  );
  const count = (status) => leads.filter((lead) => lead.status === status).length;
  const stats = [
    { label: 'Total leads', value: leads.length, icon: Users },
    { label: 'New leads', value: count('new'), icon: UserRoundPlus },
    { label: 'Interested', value: count('interested'), icon: TrendingUp },
    { label: 'Pending follow-ups', value: pending.length, icon: CalendarClock },
    { label: 'Converted', value: count('converted'), icon: CheckCircle2 },
    { label: 'Lost leads', value: count('lost'), icon: Flag },
    { label: 'Upcoming (7 days)', value: upcoming.length, icon: Clock3 },
    { label: 'Overdue', value: overdue.length, icon: CalendarClock },
  ];
  return <>

    <div className="page-head">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> DASHBOARD</div>
        <h1>Good to have you here<span className="heading-dot">.</span></h1>
        <p>Here’s what’s happening with your leads. <span className="muted-separator">/</span> {todayLabel()}</p>
      </div>
      <button className="button button-outline" onClick={() => onNavigate('reports')}>View reports <ArrowUpRight size={17} /></button>
    </div>
    <div className="stat-grid">
      {stats.map(({ label, value, icon: Icon }, i) => <div key={label} className={`stat-card ${i === 0 ? 'stat-featured' : ''}`}>
        <div className="stat-top">
          <span>{label}</span>
          <div className="stat-icon">
            <Icon size={19} strokeWidth={1.8} />
          </div>
        </div>
        <strong>{value.toLocaleString('en-IN')}</strong>
        <div className="stat-bottom">
          {label === 'Overdue' && value
            ? 'Needs your attention'
            : label === 'Total leads'
              ? 'Your complete lead list'
              : 'Live from your records'}
        </div>
      </div>)}
    </div>
    <div className="dashboard-layout">

      <section className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-kicker">YOUR PRIORITIES</div>
            <h2>Follow-ups to handle</h2>
            <p>Upcoming and overdue conversations in one place.</p>
          </div>
          <button className="text-button" onClick={() => onNavigate('followups')}>View all <ArrowRight size={16} /></button>
        </div>
        {pending.length ? <div className="task-list">
          {pending.slice(0, 5).map((item) => <button key={item._id} className="task-row" onClick={() => onOpen(item.lead)}>
            <div className="list-avatar">
              {initials(item.lead.name)}
            </div>
            <div className="task-main">
              <strong>{item.lead.name}</strong>
              <span>{item.lead.course}</span>
            </div>
            <div className="task-end">
              <time>{dateTime(item.date)}</time>
              <span className={`due-chip ${isOverdue(item) ? 'overdue' : ''}`}>{isOverdue(item) ? 'Overdue' : 'Upcoming'}</span>
            </div>
            <ArrowUpRight className="task-arrow" size={16} />
          </button>)}
        </div> : <div className="empty-state compact">
          <div className="empty-state-icon">
            <CheckCircle2 size={25} />
          </div>
          <strong>You're all caught up</strong>
          <p>No follow-ups scheduled yet.</p>
          <button className="text-button" onClick={() => onNavigate('leads')}>Go to your leads <ArrowRight size={16} /></button>
        </div>}
      </section>
      <section className="panel pipeline-panel">
        <div className="panel-header">
          <div>
            <div className="panel-kicker">LEAD HEALTH</div>
            <h2>Pipeline at a glance</h2>
            <p>Current lead status breakdown.</p>
          </div>
        </div>
        <div className="pipeline-list">
          {STATUSES.map((status) => {
            const value = count(status);
            const percent = leads.length ? (value / leads.length) * 100 : 0;
            return <div key={status} className="pipeline-item">
              <div className="pipeline-item-top">
                <span>{title(status)}</span>
                <strong>{value} <small>/ {Math.round(percent)}%</small></strong>
              </div>
              <div className="pipeline-track">
                <span style={{ width: `${percent}%` }} />
              </div>
            </div>;
          })}
        </div>
        <button className="text-button pipeline-link" onClick={() => onNavigate('leads')}>
          Explore all leads <ArrowUpRight size={16} />
        </button>
      </section>
    </div>
    <section className="panel recent-panel">
      <div className="panel-header">
        <div>
          <div className="panel-kicker">LATEST ENTRIES</div>
          <h2>Recently added leads</h2>
          <p>A quick look at your newest connections.</p>
        </div>
        <button className="text-button" onClick={() => onNavigate('leads')}>See all leads <ArrowRight size={16} /></button>
      </div>
      {leads.length ? <div className="recent-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>LEAD</th>
              <th>COURSE / SERVICE</th>
              <th>SOURCE</th>
              <th>STATUS</th>
              <th>FOLLOW-UP</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {leads.slice(0, 5).map((lead) => <tr
              key={lead._id}
              onClick={() => onOpen(lead)}
              tabIndex="0"
              onKeyDown={(event) => { if (event.key === 'Enter') onOpen(lead); }}
            >
              <td>
                <div className="name-cell">
                  <div className="list-avatar">
                    {initials(lead.name)}
                  </div>
                  <div>
                    <strong>{lead.name}</strong>
                    <small>{lead.mobile}</small>
                  </div>
                </div>
              </td>
              <td>
                {lead.course}
              </td>
              <td>
                {title(lead.source)}
              </td>
              <td>
                <StatusBadge status={lead.status} />
              </td>
              <td>
                {pendingFor(lead) ? dateTime(pendingFor(lead).date) : '—'}
              </td>
              <td>
                <ArrowUpRight size={17} />
              </td>
            </tr>)}
          </tbody>
        </table>
      </div> : <div className="empty-state compact">
        <div className="empty-state-icon">
          <UserRoundPlus size={25} />
        </div>
        <strong>Your journey starts here</strong>
        <p>Add your first lead to see activity.</p>
        <button className="button button-dark" onClick={onAdd}><Plus size={16} /> Add a lead</button>
      </div>}
    </section>
  </>;
}
