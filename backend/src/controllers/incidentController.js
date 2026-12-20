import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';

export async function getIncidents(req, res) {
  const { status, severity, service } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (service) filter.service = service;

  const incidents = await Incident.find(filter)
    .populate('service', 'name environment status')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, count: incidents.length, data: incidents });
}

export async function createIncident(req, res) {
  const targetService = await Service.findById(req.body.service);
  if (!targetService) {
    return res.status(404).json({ success: false, message: 'Target service not found' });
  }

  const payload = { ...req.body };
  if (payload.status === 'resolved') {
    payload.resolvedAt = new Date();
  }

  const incident = await Incident.create(payload);
  await incident.populate('service', 'name environment status');
  return res.status(201).json({ success: true, data: incident });
}

export async function updateIncident(req, res) {
  const existing = await Incident.findById(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Incident not found' });
  }

  const updates = { ...req.body };
  if (updates.status === 'resolved' && existing.status !== 'resolved') {
    updates.resolvedAt = new Date();
  } else if (updates.status && updates.status !== 'resolved') {
    updates.resolvedAt = null;
  }

  const updated = await Incident.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('service', 'name environment status');

  return res.json({ success: true, data: updated });
}

export async function deleteIncident(req, res) {
  const deleted = await Incident.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Incident not found' });
  }
  return res.json({ success: true, message: 'Incident deleted' });
}
