import { useMemo, useState } from 'react';
import { ArrowUpRight, Download, FilterX, Plus, Search, SlidersHorizontal, Users } from 'lucide-react';
import StatusBadge from '../components/StatusBadge.jsx';
import { date, dateTime, downloadCsv, initials, pendingFor, SOURCES, STATUSES, title } from '../utils.js';

export default function Leads({ leads, onOpen, onAdd }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const filtered = useMemo(() => leads.filter((lead) => {
    const matches = [
      lead.name, lead.mobile, lead.email,
      lead.course, lead.source, lead.status,
    ].join(' ').toLowerCase().includes(query.trim().toLowerCase());
    const created = new Date(lead.createdAt);
    return matches && (!status || lead.status === status) && (!source || lead.source === source) &&
      (!from || created >= new Date(`${from}T00:00:00`)) && (!to || created <= new Date(`${to}T23:59:59.999`));
  }), [leads, query, status, source, from, to]);
  const hasFilters = !!(query || status || source || from || to);
  const clear = () => {
    setQuery('');
    setStatus('');
    setSource('');
    setFrom('');
    setTo('');
  };
  return <>
    <div className="page-head">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR DATABASE</div>
        <h1>Lead management<span className="heading-dot">.</span></h1>
        <p>All your connections, organized and easy to find.</p>
      </div>
      <button className="button button-dark" onClick={onAdd}><Plus size={17} /> Add lead</button>
    </div>
    <section className="panel leads-panel">
      <div className="panel-header leads-header">
        <div>
          <h2>All leads <span className="count-pill">{filtered.length}</span></h2>
          <p>Search, filter and manage your pipeline.</p>
        </div>
        <button
          className="button button-outline button-small"
          onClick={() => downloadCsv(filtered, 'leads-export.csv')}
          disabled={!filtered.length}
        ><Download size={16} /> Export CSV</button>
      </div>
      <div className="filter-bar">
        <div className="search-input">
          <Search size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, mobile, course..."
            aria-label="Search leads"
          />
        </div>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((item) => (
            <option key={item} value={item}>{title(item)}</option>
          ))}
        </select>
        <select aria-label="Filter by source" value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="">All sources</option>
          {SOURCES.map((item) => (
            <option key={item} value={item}>{title(item)}</option>
          ))}
        </select>
      </div>
      <div className="date-filter-row">
        <SlidersHorizontal size={16} />
        <span>Created between</span>
        <input
          type="date"
          aria-label="From date"
          value={from}
          max={to || undefined}
          onChange={(e) => setFrom(e.target.value)}
        />
        <span>and</span>
        <input
          type="date"
          aria-label="To date"
          value={to}
          min={from || undefined}
          onChange={(e) => setTo(e.target.value)}
        />
        {hasFilters && <button className="text-button reset-filters" onClick={clear}><FilterX size={15} /> Clear filters</button>}
      </div>
      {filtered.length ? <>
        <div className="table-scroll">
          <table className="data-table leads-table">
            <thead>
              <tr>
                <th>LEAD</th>
                <th>COURSE / SERVICE</th>
                <th>SOURCE</th>
                <th>STATUS</th>
                <th>NEXT FOLLOW-UP</th>
                <th>ADDED</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead) => <tr
                key={lead._id}
                tabIndex="0"
                onClick={() => onOpen(lead)}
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
                <td className="table-course">
                  {lead.course}
                </td>
                <td>
                  {title(lead.source)}
                </td>
                <td>
                  <StatusBadge status={lead.status} />
                </td>
                <td>
                  {pendingFor(lead) ? dateTime(pendingFor(lead).date) : <span className="empty-cell">Not scheduled</span>}
                </td>
                <td>
                  {date(lead.createdAt)}
                </td>
                <td>
                  <ArrowUpRight size={17} />
                </td>
              </tr>)}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          Showing <strong>{filtered.length}</strong> of <strong>{leads.length}</strong> leads
          <span>Click any row to view details</span>
        </div>
      </>
        : <div className="empty-state">
          <div className="empty-state-icon">
            <Users size={27} />
          </div>
          <strong>{hasFilters ? 'No matching leads' : 'No leads yet'}</strong>
          <p>{hasFilters ? 'Try a different keyword or reset the filters.' : 'Add your first lead to start building your pipeline.'}</p>
          <button className="button button-dark" onClick={hasFilters ? clear : onAdd}>
            {hasFilters ? 'Reset filters' : 'Add first lead'}
          </button>
        </div>}
    </section>
  </>;
}
