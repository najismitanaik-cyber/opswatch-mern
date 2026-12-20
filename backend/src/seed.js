import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db.js';
import { Service } from './models/Service.js';
import { Incident } from './models/Incident.js';
import { Deployment } from './models/Deployment.js';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/opswatch';

async function seed() {
  await connectDatabase(MONGODB_URI);

  await Promise.all([
    Service.deleteMany({}),
    Incident.deleteMany({}),
    Deployment.deleteMany({}),
  ]);

  const services = await Service.insertMany([
    {
      name: 'auth-gateway',
      environment: 'production',
      status: 'healthy',
      owner: 'Platform SRE',
      uptimePercent: 99.98,
      repoUrl: 'https://github.com/opswatch-demo/auth-gateway',
      description: 'OAuth2/JWT authentication and session validation gateway.',
    },
    {
      name: 'billing-worker',
      environment: 'production',
      status: 'degraded',
      owner: 'Payments Team',
      uptimePercent: 98.75,
      repoUrl: 'https://github.com/opswatch-demo/billing-worker',
      description: 'Asynchronous invoice generation and webhook processor.',
    },
    {
      name: 'analytics-ingest',
      environment: 'staging',
      status: 'healthy',
      owner: 'Data Engineering',
      uptimePercent: 99.5,
      description: 'High-throughput telemetry event ingestion pipeline.',
    },
    {
      name: 'notification-service',
      environment: 'development',
      status: 'down',
      owner: 'Core Infrastructure',
      uptimePercent: 94.2,
      description: 'Email and Slack alert dispatcher for on-call engineers.',
    },
  ]);

  const [authSvc, billingSvc, analyticsSvc, notifySvc] = services;

  await Incident.insertMany([
    {
      title: 'Webhook retry queue backlog in billing-worker',
      description:
        'Stripe webhook processing latency spiked above 4s causing retry queue buildup.',
      service: billingSvc._id,
      severity: 'high',
      status: 'investigating',
      reportedBy: 'On-Call SRE',
    },
    {
      title: 'SMTP relay connection timeout in dev',
      description:
        'Outbound SMTP relay credentials expired in development environment.',
      service: notifySvc._id,
      severity: 'critical',
      status: 'open',
      reportedBy: 'CI Monitor',
    },
    {
      title: 'Elevated 502 errors on token refresh',
      description:
        'Intermittent 502 responses observed during rolling pod restart.',
      service: authSvc._id,
      severity: 'medium',
      status: 'resolved',
      reportedBy: 'Platform SRE',
      resolutionNotes:
        'Adjusted preStop lifecycle hook and increased readiness probe threshold.',
      resolvedAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
    },
  ]);

  await Deployment.insertMany([
    {
      service: authSvc._id,
      version: 'v2.4.1',
      environment: 'production',
      status: 'success',
      deployedBy: 'GitHub Actions',
      commitHash: 'a1b2c3d',
      notes: 'Added graceful shutdown hook for zero-downtime rollouts.',
    },
    {
      service: billingSvc._id,
      version: 'v1.9.0',
      environment: 'production',
      status: 'rolling_back',
      deployedBy: 'A. Sharma',
      commitHash: 'f9e8d7c',
      notes: 'Rolled back due to increased queue latency.',
    },
    {
      service: analyticsSvc._id,
      version: 'v3.1.0-rc2',
      environment: 'staging',
      status: 'success',
      deployedBy: 'CI/CD Pipeline',
      commitHash: '4d5e6f7',
      notes: 'Batch compression enabled for telemetry payloads.',
    },
  ]);

  console.log('Seeded 4 services, 3 incidents, and 3 deployments.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
