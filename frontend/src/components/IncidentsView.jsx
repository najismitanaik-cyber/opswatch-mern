import { useState } from 'react';
import { CheckCircle, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { Modal } from './Modal.jsx';
import { StatusBadge } from './StatusBadge.jsx';

export function IncidentsView({
  incidents,
  services,
  loading,
  filters,
  onFilterChange,
  onChanged,
  onError,
  onNotice,
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [resolveTarget, setResolveTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    service: '',
    severity: 'medium',
    reportedBy: '',
  });

  const [updateForm, setUpdateForm] = useState({
    status: 'investigating',
    resolutionNotes: '',
  });

  const openCreate = () => {
    setForm({
      title: '',
      description: '',
      service: services[0]?._id || '',
      severity: 'medium',
      reportedBy: '',
    });
    setFormError('');
    setCreateOpen(true);
  };

  const openUpdate = (inc) => {
    setResolveTarget(inc);
    setUpdateForm({
      status: inc.status === 'open' ? 'investigating' : inc.status,
      resolutionNotes: inc.resolutionNotes || '',
    });
    setFormError('');
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.createIncident(form);
      onNotice('Incident reported');
      setCreateOpen(false);
      await onChanged();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.updateIncident(resolveTarget._id, updateForm);
      onNotice(`Incident updated to "${updateForm.status}"`);
      setResolveTarget(null);
      await onChanged();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (inc) => {
    if (!window.confirm(`Delete incident "${inc.title}"?`)) return;
    try {
      await api.deleteIncident(inc._id);
      onNotice('Incident deleted');
      await onChanged();
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h2>Incidents</h2>
          <p className="section-subtitle">
            Track outages, triage severity, and document root-cause resolution notes.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreate}
          disabled={services.length === 0}
          title={services.length === 0 ? 'Register a service first' : undefined}
        >
          <Plus size={16} /> Report Incident
        </button>
      </div>

      <div className="toolbar">
        <select
          className="select"
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
        </select>
        <select
          className="select"
          value={filters.severity}
          onChange={(e) => onFilterChange({ ...filters, severity: e.target.value })}
        >
          <option value="">All severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          className="select"
          value={filters.service}
          onChange={(e) => onFilterChange({ ...filters, service: e.target.value })}
        >
          <option value="">All services</option>
          {services.map((svc) => (
            <option key={svc._id} value={svc._id}>
              {svc.name}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        {loading && incidents.length === 0 ? (
          <div className="empty-state">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="empty-state">No incidents found for the selected filters.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Incident</th>
                <th>Service</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Reporter</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((inc) => (
                <tr key={inc._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{inc.title}</div>
                    <div className="muted" style={{ fontSize: '0.78rem' }}>
                      {inc.description}
                    </div>
                    {inc.resolutionNotes && (
                      <div style={{ fontSize: '0.78rem', color: '#86efac', marginTop: '0.25rem' }}>
                        Resolution: {inc.resolutionNotes}
                      </div>
                    )}
                  </td>
                  <td>{inc.service?.name || '—'}</td>
                  <td>
                    <StatusBadge value={inc.severity} />
                  </td>
                  <td>
                    <StatusBadge value={inc.status} />
                  </td>
                  <td>{inc.reportedBy}</td>
                  <td>
                    <div className="actions-cell">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openUpdate(inc)}
                      >
                        <CheckCircle size={13} /> Update
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(inc)}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {createOpen && (
        <Modal title="Report New Incident" onClose={() => setCreateOpen(false)}>
          <form className="form-grid" onSubmit={handleCreate}>
            {formError && <div className="alert alert-error">{formError}</div>}

            <div className="field">
              <label htmlFor="inc-title">Title *</label>
              <input
                id="inc-title"
                className="input"
                required
                minLength={4}
                maxLength={140}
                placeholder="e.g. Elevated 502 errors on token refresh"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="inc-service">Affected Service *</label>
                <select
                  id="inc-service"
                  className="select"
                  required
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                >
                  {services.map((svc) => (
                    <option key={svc._id} value={svc._id}>
                      {svc.name} ({svc.environment})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="inc-severity">Severity</label>
                <select
                  id="inc-severity"
                  className="select"
                  value={form.severity}
                  onChange={(e) => setForm({ ...form, severity: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="inc-reporter">Reported By *</label>
              <input
                id="inc-reporter"
                className="input"
                required
                maxLength={60}
                placeholder="e.g. On-Call SRE"
                value={form.reportedBy}
                onChange={(e) => setForm({ ...form, reportedBy: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="inc-desc">Description *</label>
              <textarea
                id="inc-desc"
                className="textarea"
                required
                rows={3}
                maxLength={1000}
                placeholder="Describe impact, symptoms, and observed logs..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Create Incident'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {resolveTarget && (
        <Modal
          title={`Update Incident: ${resolveTarget.title}`}
          onClose={() => setResolveTarget(null)}
        >
          <form className="form-grid" onSubmit={handleUpdate}>
            {formError && <div className="alert alert-error">{formError}</div>}

            <div className="field">
              <label htmlFor="upd-status">Status</label>
              <select
                id="upd-status"
                className="select"
                value={updateForm.status}
                onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
              >
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="upd-notes">Resolution / Investigation Notes</label>
              <textarea
                id="upd-notes"
                className="textarea"
                rows={3}
                maxLength={600}
                placeholder="Document mitigation steps or root cause..."
                value={updateForm.resolutionNotes}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, resolutionNotes: e.target.value })
                }
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setResolveTarget(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Updating...' : 'Save Update'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
