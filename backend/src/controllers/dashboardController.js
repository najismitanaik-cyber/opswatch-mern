import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';
import { Deployment } from '../models/Deployment.js';

export async function getDashboardSummary(req, res) {
  const [
    serviceStatusStats,
    incidentStatusStats,
    criticalOpenCount,
    recentIncidents,
    recentDeployments,
    uptimeStats,
  ] = await Promise.all([
    Service.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Incident.countDocuments({
      status: { $ne: 'resolved' },
      severity: { $in: ['high', 'critical'] },
    }),
    Incident.find()
      .populate('service', 'name environment')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Deployment.find()
      .populate('service', 'name')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Service.aggregate([
      {
        $group: {
          _id: null,
          avgUptime: { $avg: '$uptimePercent' },
          total: { $sum: 1 },
        },
      },
    ]),
  ]);

  const toMap = (rows) =>
    rows.reduce((acc, row) => {
      acc[row._id] = row.count;
      return acc;
    }, {});

  const svcMap = toMap(serviceStatusStats);
  const incMap = toMap(incidentStatusStats);
  const avgUptime = uptimeStats[0]?.avgUptime ?? 100;

  res.json({
    success: true,
    data: {
      services: {
        total: uptimeStats[0]?.total ?? 0,
        healthy: svcMap.healthy || 0,
        degraded: svcMap.degraded || 0,
        down: svcMap.down || 0,
        avgUptime: Number(avgUptime.toFixed(2)),
      },
      incidents: {
        open: incMap.open || 0,
        investigating: incMap.investigating || 0,
        resolved: incMap.resolved || 0,
        highOrCriticalActive: criticalOpenCount,
      },
      recentIncidents,
      recentDeployments,
    },
  });
}
