import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Check, LoaderCircle, RefreshCw, X } from 'lucide-react';
import { api } from './api.js';
import Shell from './components/Shell.jsx';
import Login from './components/Login.jsx';
import LeadForm from './components/LeadForm.jsx';
import LeadDetail from './components/LeadDetail.jsx';
import ActionDialog from './components/ActionDialog.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Leads from './pages/Leads.jsx';
import FollowUps from './pages/FollowUps.jsx';
import Reports from './pages/Reports.jsx';

const pages = ['dashboard', 'leads', 'followups', 'reports'];

export default function App() {
  const [operator, setOperator] = useState(null);
  const [booting, setBooting] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [leads, setLeads] = useState([]);
  const [page, setPage] = useState(() => {
    const current = location.hash.slice(1);
    return pages.includes(current) ? current : 'dashboard';
  });
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [action, setAction] = useState(null);
  const [notice, setNotice] = useState('');

  const loadLeads = useCallback(async () => {
    try {
      const data = await api('/leads');
      setLeads(data.leads);
      setLoadError('');
    } catch (error) {
      setLoadError(error.message);
    }
  }, []);

  useEffect(() => {
    api('/auth/me')
      .then((data) => setOperator(data.operator))
      .catch(() => {})
      .finally(() => setBooting(false));

    function onSessionExpired() {
      setOperator(null);
      setSelectedId(null);
      setAction(null);
      setShowForm(false);
      setNotice('Your session has expired. Please sign in again.');
    }

    function onHashChange() {
      const next = location.hash.slice(1);
      if (pages.includes(next)) setPage(next);
    }

    window.addEventListener('lms-session-expired', onSessionExpired);
    window.addEventListener('hashchange', onHashChange);

    return () => {
      window.removeEventListener('lms-session-expired', onSessionExpired);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  useEffect(() => {
    if (!operator) return;
    setLoading(true);
    loadLeads().finally(() => setLoading(false));
  }, [operator, loadLeads]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  function navigate(next) {
    setPage(next);
    location.hash = next;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function login(username, password) {
    const data = await api('/auth/login', {
      method: 'POST',
      body: { username, password },
    });
    setOperator(data.operator);
  }

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // Clear the local session even if the server cannot be reached.
    }
    setOperator(null);
    setLeads([]);
    setSelectedId(null);
    navigate('dashboard');
  }

  function openNew() {
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(lead) {
    setEditingId(lead._id);
    setShowForm(true);
  }

  async function saveLead(form) {
    const data = editingId
      ? await api(`/leads/${editingId}`, { method: 'PUT', body: form })
      : await api('/leads', { method: 'POST', body: form });

    await loadLeads();
    setShowForm(false);
    setNotice(editingId ? 'Lead updated successfully.' : 'New lead created.');
    navigate('leads');
    setSelectedId(data.lead._id);
  }

  async function deleteLead(lead) {
    if (!window.confirm(`Delete ${lead.name}? This permanently removes the lead and its history.`)) {
      return;
    }

    try {
      await api(`/leads/${lead._id}`, { method: 'DELETE' });
      setSelectedId(null);
      await loadLeads();
      setNotice('Lead deleted.');
    } catch (error) {
      setNotice(error.message);
    }
  }

  function openAction(type, lead) {
    setAction({ type, leadId: lead._id });
  }

  function closeFollowUp(lead, followUp, type) {
    setAction({ type, leadId: lead._id, followUpId: followUp._id });
  }

  async function submitAction(body) {
    const { type, leadId, followUpId } = action;

    if (type === 'interaction') {
      await api(`/leads/${leadId}/interactions`, { method: 'POST', body });
    } else if (type === 'schedule') {
      await api(`/leads/${leadId}/followups`, { method: 'POST', body });
    } else {
      await api(`/leads/${leadId}/followups/${followUpId}`, { method: 'PATCH', body });
    }

    await loadLeads();
    setAction(null);
    setNotice(
      type === 'interaction'
        ? 'Interaction logged.'
        : type === 'schedule'
          ? 'Follow-up scheduled.'
          : 'Follow-up updated.'
    );
  }

  const selectedLead = leads.find((lead) => lead._id === selectedId);
  const editingLead = leads.find((lead) => lead._id === editingId);
  const actionLead = leads.find((lead) => lead._id === action?.leadId);

  if (booting) {
    return (
      <div className="loading-screen">
        <strong className="loading-brand">TestDev</strong>
        <LoaderCircle size={26} className="spin" />
      </div>
    );
  }

  if (!operator) {
    return (
      <>
        <Login onLogin={login} />
        {notice && (
          <div className="toast">
            <AlertCircle size={18} />
            {notice}
            <button onClick={() => setNotice('')} aria-label="Dismiss notification">
              <X size={17} />
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <Shell
        page={page}
        setPage={navigate}
        username={operator.username}
        onAdd={openNew}
        onLogout={logout}
      >
        {loadError && (
          <div className="load-error">
            <AlertCircle size={18} />
            <span>{loadError}</span>
            <button onClick={loadLeads}>
              <RefreshCw size={16} /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="page-loading">
            <LoaderCircle size={27} className="spin" /> Loading leads...
          </div>
        ) : loadError ? (
          <div className="empty-state">
            <strong>Your records could not be loaded</strong>
            <p>Check your server and MongoDB connection, then retry.</p>
          </div>
        ) : (
          <>
            {page === 'dashboard' && (
              <Dashboard
                leads={leads}
                onNavigate={navigate}
                onOpen={(lead) => setSelectedId(lead._id)}
                onAdd={openNew}
              />
            )}
            {page === 'leads' && (
              <Leads
                leads={leads}
                onOpen={(lead) => setSelectedId(lead._id)}
                onAdd={openNew}
              />
            )}
            {page === 'followups' && (
              <FollowUps
                leads={leads}
                onOpen={(lead) => setSelectedId(lead._id)}
                onCloseFollowUp={closeFollowUp}
                onNavigate={navigate}
              />
            )}
            {page === 'reports' && (
              <Reports
                leads={leads}
                onOpen={(lead) => setSelectedId(lead._id)}
              />
            )}
          </>
        )}
      </Shell>

      {selectedLead && (
        <LeadDetail
          lead={selectedLead}
          onClose={() => setSelectedId(null)}
          onEdit={openEdit}
          onDelete={deleteLead}
          onAction={openAction}
          onFollowUpAction={closeFollowUp}
        />
      )}

      {showForm && (
        <LeadForm
          lead={editingLead}
          onClose={() => setShowForm(false)}
          onSave={saveLead}
        />
      )}

      {action && actionLead && (
        <ActionDialog
          key={`${action.type}-${action.leadId}`}
          action={action.type}
          lead={actionLead}
          onClose={() => setAction(null)}
          onSubmit={submitAction}
        />
      )}

      {notice && (
        <div className="toast">
          <Check size={18} />
          {notice}
          <button onClick={() => setNotice('')} aria-label="Dismiss notification">
            <X size={17} />
          </button>
        </div>
      )}
    </>
  );
}
