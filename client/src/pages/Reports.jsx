import { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Download, TrendingUp, Users } from 'lucide-react';
import StatusBadge from '../components/StatusBadge.jsx';
import { date, downloadCsv, periodRange, SOURCES, STATUSES, title } from '../utils.js';

const periods = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This week' },
  { key: 'month', label: 'This month' },
];

function buildChart(leads, period) {
  const now = new Date();
  if (period === 'today') {
    return Array.from({ length: 8 }, (_, index) => ({
      label: `${index * 3}:00`,
      value: leads.filter((lead) =>
        Math.floor(new Date(lead.createdAt).getHours() / 3) === index
      ).length,
    }));
  }
  if (period === 'week') {
    const start = periodRange('week').start;
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      return {
        label: day.toLocaleDateString('en-IN', { weekday: 'short' }),
        value: leads.filter((lead) => new Date(lead.createdAt).getDay() === day.getDay()).length,
      };
    });
  }
  const totalDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return Array.from({ length: Math.ceil(totalDays / 7) }, (_, index) => ({
    label: `${index * 7 + 1}–${Math.min((index + 1) * 7, totalDays)}`,
    value: leads.filter((lead) =>
      Math.floor((new Date(lead.createdAt).getDate() - 1) / 7) === index
    ).length,
  }));
}

export default function Reports({ leads, onOpen }) {
  const [period, setPeriod] = useState('week');
  const range = periodRange(period);
  const filtered = useMemo(() => leads.filter((lead) => {
    const day = new Date(lead.createdAt);
    return day >= range.start && day <= range.end;
  }), [leads, period]);
  const count = (status) => filtered.filter((lead) => lead.status === status).length;
  const converted = count('converted');
  const conversion = filtered.length ? Math.round((converted / filtered.length) * 100) : 0;
  const chart = buildChart(filtered, period);
  const max = Math.max(1, ...chart.map((bar) => bar.value));
  const startLabel = date(range.start);
  return <>
    <div className="page-head">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> THE BIGGER PICTURE</div>
        <h1>Reports & insights<span className="heading-dot">.</span></h1>
        <p>Understand where leads come from and how they're progressing.</p>
      </div>
      <button
        className="button button-dark"
        onClick={() => downloadCsv(filtered, `lead-report-${period}.csv`)}
        disabled={!filtered.length}
      ><Download size={17} /> Export report</button>
    </div>
    <div className="report-toolbar">
      <div className="segmented" role="group" aria-label="Report time period">
        {periods.map((item) => <button
          key={item.key}
          className={period === item.key ? 'segment-active' : ''}
          onClick={() => setPeriod(item.key)}
        >
          {item.label}
        </button>)}
      </div>
      <div className="report-range">{startLabel} — {date(range.end)}</div>
    </div>
    <div className="report-stat-grid">
      <div className="report-stat">
        <div>
          <span>New leads added</span>
          <Users size={18} />
        </div>
        <strong>{filtered.length}</strong>
        <small>Leads created in this period</small>
      </div>
      <div className="report-stat">
        <div>
          <span>Currently converted</span>
          <CheckCircle2 size={18} />
        </div>
        <strong>{converted}</strong>
        <small>Of leads created in this period</small>
      </div>
      <div className="report-stat report-stat-dark">
        <div>
          <span>Conversion rate</span>
          <TrendingUp size={18} />
        </div>
        <strong>{conversion}%</strong>
        <small>Converted / leads created</small>
      </div>
    </div>
    <div className="reports-grid">
      <section className="panel chart-panel">
        <div className="panel-header">
          <div>
            <div className="panel-kicker">LEAD INTAKE</div>
            <h2>{period === 'today' ? 'Today by hour' : period === 'week' ? 'This week by day' : 'This month by week'}</h2>
            <p>Number of new leads received.</p>
          </div>
          <BarChart3 size={20} color="#777" />
        </div>
        <div className="bar-chart">
          {chart.map((bar) => <div className="chart-column" key={bar.label}>
            <div className="chart-bar-area">
              <span className="bar-value">{bar.value || ''}</span>
              <div
                className="chart-bar"
                title={`${bar.value} leads`}
                style={{ height: `${bar.value ? Math.max(7, (bar.value / max) * 100) : 2}%` }}
              />
            </div>
            <span className="bar-label">{bar.label}</span>
          </div>)}
        </div>
      </section>
      <section className="panel breakdown-panel">
        <div className="panel-header">
          <div>
            <div className="panel-kicker">ACQUISITION CHANNELS</div>
            <h2>Lead sources</h2>
            <p>Where your new leads came from.</p>
          </div>
        </div>
        <div className="source-list">
          {SOURCES.map((source) => {
            const value = filtered.filter((lead) => lead.source === source).length;
            return <div className="source-row" key={source}>
              <div>
                <span>{title(source)}</span>
                <strong>{value}</strong>
              </div>
              <div className="source-track">
                <span style={{ width: `${filtered.length ? value / filtered.length * 100 : 0}%` }} />
              </div>
            </div>;
          })}
        </div>
      </section>
    </div>
    <div className="reports-grid reports-lower">
      <section className="panel breakdown-panel">
        <div className="panel-header">
          <div>
            <div className="panel-kicker">PROGRESS</div>
            <h2>Status breakdown</h2>
            <p>Current stages of leads created in this period.</p>
          </div>
        </div>
        <div className="report-status-list">
          {STATUSES.map((status) => <div key={status}>
            <StatusBadge status={status} />
            <strong>{count(status)}</strong>
          </div>)}
        </div>
      </section>
      <section className="panel breakdown-panel">
        <div className="panel-header">
          <div>
            <div className="panel-kicker">RECENT ACTIVITY</div>
            <h2>Latest leads in this period</h2>
            <p>Click a lead to view their history.</p>
          </div>
        </div>
        {filtered.length ? <div className="report-recent">
          {filtered.slice(0, 5).map((lead) => <button key={lead._id} onClick={() => onOpen(lead)}>
            <span><strong>{lead.name}</strong><small>{lead.course}</small></span>
            <StatusBadge status={lead.status} />
          </button>)}
        </div> : <p className="no-data">No leads added during this period.</p>}
      </section>
    </div>
    <p className="report-footnote">
      Report logic: leads are grouped by their creation date. Conversion rate measures
      how many leads created in that period currently have “Converted” status.
      All times use your local timezone.
    </p>
  </>;
}
