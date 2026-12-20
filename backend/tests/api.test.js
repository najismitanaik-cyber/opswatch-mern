import 'dotenv/config';
import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';
import { Service } from '../src/models/Service.js';
import { Incident } from '../src/models/Incident.js';
import { Deployment } from '../src/models/Deployment.js';

const TEST_URI =
  process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/opswatch_test';

const app = createApp();

describe('OpsWatch API Integration Tests', () => {
  before(async () => {
    process.env.NODE_ENV = 'test';
    await connectDatabase(TEST_URI);
  });

  beforeEach(async () => {
    await Promise.all([
      Service.deleteMany({}),
      Incident.deleteMany({}),
      Deployment.deleteMany({}),
    ]);
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('GET /api/health reports database connected', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/services rejects invalid payload with 400', async () => {
    const res = await request(app).post('/api/services').send({ name: 'A' });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
  });

  it('supports full Service -> Incident -> Deployment -> Dashboard workflow', async () => {
    const svcRes = await request(app).post('/api/services').send({
      name: 'auth-gateway',
      environment: 'production',
      status: 'healthy',
      owner: 'Platform Team',
      uptimePercent: 99.95,
    });
    assert.equal(svcRes.status, 201);
    const serviceId = svcRes.body.data._id;

    const incRes = await request(app).post('/api/incidents').send({
      title: 'Elevated 502 errors on token refresh',
      description: 'Observed intermittent 502 responses from upstream auth pods.',
      service: serviceId,
      severity: 'high',
      reportedBy: 'On-Call SRE',
    });
    assert.equal(incRes.status, 201);
    const incidentId = incRes.body.data._id;

    const resolveRes = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .send({
        status: 'resolved',
        resolutionNotes: 'Scaled auth pods and increased upstream timeout.',
      });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.data.status, 'resolved');
    assert.ok(resolveRes.body.data.resolvedAt);

    const depRes = await request(app).post('/api/deployments').send({
      service: serviceId,
      version: 'v2.3.1',
      environment: 'production',
      status: 'success',
      deployedBy: 'CI/CD Pipeline',
      commitHash: 'a1b2c3d',
    });
    assert.equal(depRes.status, 201);

    const dashRes = await request(app).get('/api/dashboard/summary');
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.data.services.total, 1);
    assert.equal(dashRes.body.data.incidents.resolved, 1);
    assert.equal(dashRes.body.data.recentDeployments.length, 1);

    const delRes = await request(app).delete(`/api/services/${serviceId}`);
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.deleted.incidents, 1);
    assert.equal(delRes.body.deleted.deployments, 1);
  });

  it('returns 404 when creating an incident for a nonexistent service', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).post('/api/incidents').send({
      title: 'Missing service test',
      description: 'Should fail cleanly with 404.',
      service: fakeId,
      reportedBy: 'Tester',
    });
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it('returns 409 on duplicate service name and 400 on invalid ObjectId', async () => {
    const payload = {
      name: 'billing-worker',
      environment: 'production',
      status: 'healthy',
      owner: 'Payments Team',
    };

    const first = await request(app).post('/api/services').send(payload);
    assert.equal(first.status, 201);

    const duplicate = await request(app).post('/api/services').send(payload);
    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.body.success, false);

    const badId = await request(app).get('/api/services/not-a-valid-id');
    assert.equal(badId.status, 400);
    assert.equal(badId.body.success, false);
  });

  it('tracks resolvedAt through incident status transitions', async () => {
    const svcRes = await request(app).post('/api/services').send({
      name: 'auth-gateway',
      environment: 'production',
      status: 'healthy',
      owner: 'Platform Team',
    });
    assert.equal(svcRes.status, 201);
    const serviceId = svcRes.body.data._id;

    // Create open incident — resolvedAt should be null
    const createRes = await request(app).post('/api/incidents').send({
      title: 'Intermittent latency',
      description: 'P95 latency above SLO',
      service: serviceId,
      severity: 'high',
      reportedBy: 'On-Call SRE',
    });
    assert.equal(createRes.status, 201);
    const incidentId = createRes.body.data._id;
    assert.equal(createRes.body.data.resolvedAt, null);

    // Move to investigating — resolvedAt stays null
    const investigatingRes = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .send({ status: 'investigating' });
    assert.equal(investigatingRes.status, 200);
    assert.equal(investigatingRes.body.data.resolvedAt, null);

    // Move to resolved — resolvedAt should be set
    const resolvedRes = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .send({ status: 'resolved', resolutionNotes: 'Restarted deployment' });
    assert.equal(resolvedRes.status, 200);
    assert.equal(resolvedRes.body.data.status, 'resolved');
    assert.ok(resolvedRes.body.data.resolvedAt);

    // Reopen — resolvedAt should be cleared
    const reopenedRes = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .send({ status: 'open' });
    assert.equal(reopenedRes.status, 200);
    assert.equal(reopenedRes.body.data.resolvedAt, null);
  });
});
