import { Router } from 'express';
import {
  getIncidents,
  createIncident,
  updateIncident,
  deleteIncident,
} from '../controllers/incidentController.js';
import {
  incidentIdValidator,
  createIncidentValidator,
  updateIncidentValidator,
} from '../validators/incidentValidator.js';
import { validateRequest, asyncHandler } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', asyncHandler(getIncidents));
router.post('/', createIncidentValidator, validateRequest, asyncHandler(createIncident));
router.patch('/:id', updateIncidentValidator, validateRequest, asyncHandler(updateIncident));
router.delete('/:id', incidentIdValidator, validateRequest, asyncHandler(deleteIncident));

export default router;
