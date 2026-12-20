import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Cloud,
  LayoutDashboard,
  RefreshCw,
  Rocket,
  Server,
} from 'lucide-react';
import { api } from './api/client.js';
import { DashboardView } from './components/DashboardView.jsx';
import { ServicesView } from './components/ServicesView.jsx';
import { IncidentsView } from './components/IncidentsView.jsx';
import { DeploymentsView } from './components/DeploymentsView.jsx';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'services', label: 'Services', icon: Server },
  { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
  { id: 'deployments', label: 'Deployments', icon: Rocket },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [health, setHealth] = useState({ ok: false, label: 'Checking...' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [summary, setSummary] = useState(null);
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [deployments, setDeployments] = useState([]);

  const [serviceFilters, setServiceFilters] = useState({
    search: '',
    environment: '',
    status: '',
  });
  const [incidentFilters, setIncidentFilters] = useState({
    status: '',
    severity: '',
    service: '',
  });
  const [deploymentFilters, setDeploymentFilters] = useState({
    service: '',
    environment: '',
    status: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [healthRes, dashRes, svcRes, incRes, depRes] = await Promise.all([
        api.getHealth().catch((err) => ({ success: false, message: err.message })),
        api.getDashboardSummary(),
        api.getServices(serviceFilters),
        api.getIncidents(incidentFilters),
        api.getDeployments(deploymentFilters),
      ]);

      setHealth({
        ok: Boolean(healthRes?.success),
        label: healthRes?.success ? 'API & DB Online' : 'DB Disconnected',
      });
      setSummary(dashRes.data);
      setServices(svcRes.data);
      setIncidents(incRes.data);
      setDeployments(depRes.data);
    } catch (err) {
      setHealth({ ok: false, label: 'API Offline' });
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [serviceFilters, incidentFilters, deploymentFilters]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Cloud size={20} />
          </div>
          <div>
            <h1>OpsWatch</h1>
            <span>Cloud Service & Incident Tracker</span>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary navigation">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-tab ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <div className="health-pill" title="Backend & MongoDB connection status">
            <span className={`health-dot ${health.ok ? 'ok' : 'down'}`} />
            <span>{health.label}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadAll}
            disabled={loading}
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </header>

      <main className="main-content">
        {error && (
          <div className="alert alert-error">
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setError('')}
            >
              Dismiss
            </button>
          </div>
        )}

        {notice && (
          <div className="alert alert-success">
            <span>{notice}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setNotice('')}
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            summary={summary}
            loading={loading}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'services' && (
          <ServicesView
            services={services}
            loading={loading}
            filters={serviceFilters}
            onFilterChange={setServiceFilters}
            onChanged={loadAll}
            onError={setError}
            onNotice={setNotice}
          />
        )}

        {activeTab === 'incidents' && (
          <IncidentsView
            incidents={incidents}
            services={services}
            loading={loading}
            filters={incidentFilters}
            onFilterChange={setIncidentFilters}
            onChanged={loadAll}
            onError={setError}
            onNotice={setNotice}
          />
        )}

        {activeTab === 'deployments' && (
          <DeploymentsView
            deployments={deployments}
            services={services}
            loading={loading}
            filters={deploymentFilters}
            onFilterChange={setDeploymentFilters}
            onChanged={loadAll}
            onError={setError}
            onNotice={setNotice}
          />
        )}
      </main>
    </div>
  );
}
