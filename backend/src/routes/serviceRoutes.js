import { Router } from 'express';
import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from '../controllers/serviceController.js';
import {
  serviceIdValidator,
  createServiceValidator,
  updateServiceValidator,
} from '../validators/serviceValidator.js';
import { validateRequest, asyncHandler } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', asyncHandler(getServices));
router.get('/:id', serviceIdValidator, validateRequest, asyncHandler(getServiceById));
router.post('/', createServiceValidator, validateRequest, asyncHandler(createService));
router.patch('/:id', updateServiceValidator, validateRequest, asyncHandler(updateService));
router.delete('/:id', serviceIdValidator, validateRequest, asyncHandler(deleteService));

export default router;
