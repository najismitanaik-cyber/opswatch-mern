import { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { Modal } from './Modal.jsx';
import { StatusBadge } from './StatusBadge.jsx';

const EMPTY_FORM = {
  name: '',
  environment: 'production',
  status: 'healthy',
  owner: '',
  uptimePercent: '99.9',
  repoUrl: '',
  description: '',
};

export function ServicesView({ services, loading, filters, onFilterChange, onChanged, onError, onNotice }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const openCreate = () => {
    setEditingService(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (svc) => {
    setEditingService(svc);
    setForm({
      name: svc.name,
      environment: svc.environment,
      status: svc.status,
      owner: svc.owner,
      uptimePercent: String(svc.uptimePercent ?? 99.9),
      repoUrl: svc.repoUrl || '',
      description: svc.description || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      const payload = {
        ...form,
        uptimePercent: Number(form.uptimePercent),
      };
      if (editingService) {
        await api.updateService(editingService._id, payload);
        onNotice(`Updated service "${payload.name}"`);
      } else {
        await api.createService(payload);
        onNotice(`Created service "${payload.name}"`);
      }
      setModalOpen(false);
      await onChanged();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (svc) => {
    if (!window.confirm(`Delete "${svc.name}" and all its linked incidents & deployments?`)) {
      return;
    }
    try {
      const res = await api.deleteService(svc._id);
      onNotice(
        `Deleted "${svc.name}" (${res.deleted.incidents} incidents, ${res.deleted.deployments} deployments removed)`
      );
      await onChanged();
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h2>Services Registry</h2>
          <p className="section-subtitle">
            Manage cloud microservices, owners, environments, and SLA uptime.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Register Service
        </button>
      </div>

      <div className="toolbar">
        <input
          className="input"
          placeholder="Search by service name or owner..."
          value={filters.search}
          onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
        />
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
          <option value="healthy">Healthy</option>
          <option value="degraded">Degraded</option>
          <option value="down">Down</option>
        </select>
      </div>

      <div className="table-wrap">
        {loading && services.length === 0 ? (
          <div className="empty-state">Loading services...</div>
        ) : services.length === 0 ? (
          <div className="empty-state">No services match your filters. Register one to get started.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Environment</th>
                <th>Status</th>
                <th>Owner</th>
                <th>Uptime</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((svc) => (
                <tr key={svc._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{svc.name}</div>
                    {svc.description && (
                      <div className="muted" style={{ fontSize: '0.78rem' }}>
                        {svc.description}
                      </div>
                    )}
                  </td>
                  <td>
                    <StatusBadge value={svc.environment} />
                  </td>
                  <td>
                    <StatusBadge value={svc.status} />
                  </td>
                  <td>{svc.owner}</td>
                  <td className="mono">{Number(svc.uptimePercent).toFixed(2)}%</td>
                  <td>
                    <div className="actions-cell">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEdit(svc)}
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(svc)}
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

      {modalOpen && (
        <Modal
          title={editingService ? `Edit ${editingService.name}` : 'Register New Service'}
          onClose={() => setModalOpen(false)}
        >
          <form className="form-grid" onSubmit={handleSubmit}>
            {formError && <div className="alert alert-error">{formError}</div>}

            <div className="field">
              <label htmlFor="svc-name">Service Name *</label>
              <input
                id="svc-name"
                className="input"
                required
                minLength={2}
                maxLength={80}
                placeholder="e.g. auth-gateway"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="svc-env">Environment</label>
                <select
                  id="svc-env"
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
                <label htmlFor="svc-status">Health Status</label>
                <select
                  id="svc-status"
                  className="select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="healthy">Healthy</option>
                  <option value="degraded">Degraded</option>
                  <option value="down">Down</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="svc-owner">Owner / Team *</label>
                <input
                  id="svc-owner"
                  className="input"
                  required
                  maxLength={60}
                  placeholder="e.g. Platform SRE"
                  value={form.owner}
                  onChange={(e) => setForm({ ...form, owner: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="svc-uptime">Uptime (%)</label>
                <input
                  id="svc-uptime"
                  className="input"
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  value={form.uptimePercent}
                  onChange={(e) => setForm({ ...form, uptimePercent: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="svc-repo">Repository URL (optional)</label>
              <input
                id="svc-repo"
                className="input"
                type="url"
                placeholder="https://github.com/org/service"
                value={form.repoUrl}
                onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="svc-desc">Description</label>
              <textarea
                id="svc-desc"
                className="textarea"
                rows={2}
                maxLength={300}
                placeholder="Brief summary of what this service handles..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                {submitting ? 'Saving...' : editingService ? 'Save Changes' : 'Create Service'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
