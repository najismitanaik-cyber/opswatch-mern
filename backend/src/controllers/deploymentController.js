import { Deployment } from '../models/Deployment.js';
import { Service } from '../models/Service.js';

export async function getDeployments(req, res) {
  const { service, environment, status } = req.query;
  const filter = {};

  if (service) filter.service = service;
  if (environment) filter.environment = environment;
  if (status) filter.status = status;

  const deployments = await Deployment.find(filter)
    .populate('service', 'name owner')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, count: deployments.length, data: deployments });
}

export async function createDeployment(req, res) {
  const targetService = await Service.findById(req.body.service);
  if (!targetService) {
    return res.status(404).json({ success: false, message: 'Target service not found' });
  }

  const deployment = await Deployment.create(req.body);
  await deployment.populate('service', 'name owner');
  return res.status(201).json({ success: true, data: deployment });
}

export async function deleteDeployment(req, res) {
  const deleted = await Deployment.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Deployment not found' });
  }
  return res.json({ success: true, message: 'Deployment record deleted' });
}
