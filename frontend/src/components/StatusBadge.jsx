const TONE_BY_VALUE = {
  // Service statuses
  healthy: 'success',
  degraded: 'warning',
  down: 'danger',

  // Incident statuses
  open: 'danger',
  investigating: 'warning',
  resolved: 'success',

  // Incident severities
  low: 'neutral',
  medium: 'info',
  high: 'warning',
  critical: 'danger',

  // Deployment statuses
  success: 'success',
  failed: 'danger',
  rolling_back: 'warning',

  // Environments
  development: 'neutral',
  staging: 'info',
  production: 'warning',
};

export function StatusBadge({ value }) {
  const tone = TONE_BY_VALUE[value] || 'neutral';
  const label = String(value || 'unknown').replace(/_/g, ' ');
  return <span className={`badge badge-${tone}`}>{label}</span>;
}
