import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';
import { Deployment } from '../models/Deployment.js';

export async function getServices(req, res) {
  const { environment, status, search } = req.query;
  const filter = {};

  if (environment) filter.environment = environment;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { owner: { $regex: search, $options: 'i' } },
    ];
  }

  const services = await Service.find(filter).sort({ updatedAt: -1 }).lean();
  res.json({ success: true, count: services.length, data: services });
}

export async function getServiceById(req, res) {
  const service = await Service.findById(req.params.id).lean();
  if (!service) {
    return res.status(404).json({ success: false, message: 'Service not found' });
  }
  return res.json({ success: true, data: service });
}

export async function createService(req, res) {
  const service = await Service.create(req.body);
  res.status(201).json({ success: true, data: service });
}

export async function updateService(req, res) {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!service) {
    return res.status(404).json({ success: false, message: 'Service not found' });
  }
  return res.json({ success: true, data: service });
}

export async function deleteService(req, res) {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) {
    return res.status(404).json({ success: false, message: 'Service not found' });
  }

  // Clean up dependent incidents and deployments so no orphan references remain.
  const [deletedIncidents, deletedDeployments] = await Promise.all([
    Incident.deleteMany({ service: service._id }),
    Deployment.deleteMany({ service: service._id }),
  ]);

  return res.json({
    success: true,
    message: 'Service and associated records deleted',
    deleted: {
      incidents: deletedIncidents.deletedCount,
      deployments: deletedDeployments.deletedCount,
    },
  });
}
