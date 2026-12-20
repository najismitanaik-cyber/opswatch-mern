import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { Modal } from './Modal.jsx';
import { StatusBadge } from './StatusBadge.jsx';

export function DeploymentsView({
  deployments,
  services,
  loading,
  filters,
  onFilterChange,
  onChanged,
  onError,
  onNotice,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    service: '',
    version: '',
    environment: 'production',
    status: 'success',
    deployedBy: '',
    commitHash: '',
    notes: '',
  });

  const openCreate = () => {
    setForm({
      service: services[0]?._id || '',
      version: '',
      environment: services[0]?.environment || 'production',
      status: 'success',
      deployedBy: '',
      commitHash: '',
      notes: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.createDeployment(form);
      onNotice(`Logged deployment ${form.version}`);
      setModalOpen(false);
      await onChanged();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (dep) => {
    if (!window.confirm(`Delete deployment record ${dep.version}?`)) return;
    try {
      await api.deleteDeployment(dep._id);
      onNotice('Deployment record deleted');
      await onChanged();
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h2>Deployments</h2>
          <p className="section-subtitle">
            Audit release history, commit hashes, and rollbacks across environments.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreate}
          disabled={services.length === 0}
          title={services.length === 0 ? 'Register a service first' : undefined}
        >
          <Plus size={16} /> Log Deployment
        </button>
      </div>

      <div className="toolbar">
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
        <select
          className="select"
          value={filters.environment}
          onChange={(e) => onFilterChange({ ...filters, environment: e.target.value })}
        >
          <option value="">All environments</option>
          <option value="production">Production</option>
          <option value="staging">Staging</option>
          <option value="development">Development</option>
        </select>
        <select
          className="select"
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
        >
          <option value="">All statuses</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
          <option value="rolling_back">Rolling Back</option>
        </select>
      </div>

      <div className="table-wrap">
        {loading && deployments.length === 0 ? (
          <div className="empty-state">Loading deployments...</div>
        ) : deployments.length === 0 ? (
          <div className="empty-state">No deployments recorded yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Version</th>
                <th>Environment</th>
                <th>Status</th>
                <th>Deployed By</th>
                <th>Timestamp</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deployments.map((dep) => (
                <tr key={dep._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{dep.service?.name || '—'}</div>
                    {dep.notes && (
                      <div className="muted" style={{ fontSize: '0.78rem' }}>
                        {dep.notes}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="mono">{dep.version}</span>
                    {dep.commitHash && (
                      <div className="mono muted" style={{ fontSize: '0.72rem' }}>
                        #{dep.commitHash}
                      </div>
                    )}
                  </td>
                  <td>
                    <StatusBadge value={dep.environment} />
                  </td>
                  <td>
                    <StatusBadge value={dep.status} />
                  </td>
                  <td>{dep.deployedBy}</td>
                  <td className="muted" style={{ fontSize: '0.8rem' }}>
                    {new Date(dep.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(dep)}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title="Log New Deployment" onClose={() => setModalOpen(false)}>
          <form className="form-grid" onSubmit={handleCreate}>
            {formError && <div className="alert alert-error">{formError}</div>}

            <div className="form-row">
              <div className="field">
                <label htmlFor="dep-service">Service *</label>
                <select
                  id="dep-service"
                  className="select"
                  required
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                >
                  {services.map((svc) => (
                    <option key={svc._id} value={svc._id}>
                      {svc.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="dep-version">Version Tag *</label>
                <input
                  id="dep-version"
                  className="input"
                  required
                  maxLength={40}
                  placeholder="e.g. v2.4.0"
                  value={form.version}
                  onChange={(e) => setForm({ ...form, version: e.target.value })}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="dep-env">Environment</label>
                <select
                  id="dep-env"
                  className="select"
                  value={form.environment}
                  onChange={(e) => setForm({ ...form, environment: e.target.value })}
                >
                  <option value="production">Production</option>
                  <option value="staging">Staging</option>
                  <option value="development">Development</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="dep-status">Status</label>
                <select
                  id="dep-status"
                  className="select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="success">Success</option>
                  <option value="failed">Failed</option>
                  <option value="rolling_back">Rolling Back</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="dep-by">Deployed By *</label>
                <input
                  id="dep-by"
                  className="input"
                  required
                  maxLength={60}
                  placeholder="e.g. GitHub Actions"
                  value={form.deployedBy}
                  onChange={(e) => setForm({ ...form, deployedBy: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="dep-commit">Commit Hash (optional)</label>
                <input
                  id="dep-commit"
                  className="input"
                  maxLength={40}
                  placeholder="e.g. a1b2c3d"
                  value={form.commitHash}
                  onChange={(e) => setForm({ ...form, commitHash: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="dep-notes">Release Notes (optional)</label>
              <textarea
                id="dep-notes"
                className="textarea"
                rows={2}
                maxLength={400}
                placeholder="Key changes or rollback reason..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Logging...' : 'Log Deployment'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
