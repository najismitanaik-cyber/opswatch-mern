import { Activity, AlertTriangle, CheckCircle2, Rocket, Server } from 'lucide-react';
import { StatusBadge } from './StatusBadge.jsx';

export function DashboardView({ summary, loading, onNavigate }) {
  if (loading && !summary) {
    return <div className="card empty-state">Loading dashboard metrics...</div>;
  }

  if (!summary) {
    return (
      <div className="card empty-state">
        Dashboard data unavailable. Ensure the backend API and MongoDB are running.
      </div>
    );
  }

  const { services, incidents, recentIncidents, recentDeployments } = summary;

  return (
    <div>
      <div className="section-header">
        <div>
          <h2>Operations Overview</h2>
          <p className="section-subtitle">
            Real-time health across registered services, active incidents, and recent releases.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-label">
            <span>Registered Services</span>
            <Server size={16} color="#38bdf8" />
          </div>
          <div className="stat-value">{services.total}</div>
          <div className="stat-meta">
            {services.healthy} healthy · {services.degraded} degraded · {services.down} down
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-label">
            <span>Average Uptime</span>
            <Activity size={16} color="#22c55e" />
          </div>
          <div className="stat-value">{services.avgUptime}%</div>
          <div className="stat-meta">Across all monitored environments</div>
        </div>

        <div className="card stat-card">
          <div className="stat-label">
            <span>Active Incidents</span>
            <AlertTriangle size={16} color="#f59e0b" />
          </div>
          <div className="stat-value">{incidents.open + incidents.investigating}</div>
          <div className="stat-meta">
            {incidents.highOrCriticalActive} high/critical active · {incidents.open} open
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-label">
            <span>Resolved Incidents</span>
            <CheckCircle2 size={16} color="#818cf8" />
          </div>
          <div className="stat-value">{incidents.resolved}</div>
          <div className="stat-meta">Total incidents closed</div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-title">
            <span>Recent Incidents</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('incidents')}
            >
              View all
            </button>
          </div>
          {recentIncidents.length === 0 ? (
            <div className="empty-state">No incidents recorded yet.</div>
          ) : (
            recentIncidents.map((inc) => (
              <div key={inc._id} className="list-item">
                <div>
                  <div style={{ fontWeight: 600 }}>{inc.title}</div>
                  <div className="muted" style={{ fontSize: '0.8rem' }}>
                    {inc.service?.name || 'Unknown service'} · Reported by {inc.reportedBy}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                  <StatusBadge value={inc.severity} />
                  <StatusBadge value={inc.status} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <div className="card-title">
            <span>Recent Deployments</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('deployments')}
            >
              View all
            </button>
          </div>
          {recentDeployments.length === 0 ? (
            <div className="empty-state">No deployments logged yet.</div>
          ) : (
            recentDeployments.map((dep) => (
              <div key={dep._id} className="list-item">
                <div>
                  <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Rocket size={14} color="#38bdf8" />
                    <span>{dep.service?.name || 'Unknown service'}</span>
                    <span className="mono muted">{dep.version}</span>
                  </div>
                  <div className="muted" style={{ fontSize: '0.8rem' }}>
                    By {dep.deployedBy} · {new Date(dep.createdAt).toLocaleString()}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                  <StatusBadge value={dep.environment} />
                  <StatusBadge value={dep.status} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
