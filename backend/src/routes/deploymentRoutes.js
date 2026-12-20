import { Router } from 'express';
import {
  getDeployments,
  createDeployment,
  deleteDeployment,
} from '../controllers/deploymentController.js';
import {
  deploymentIdValidator,
  createDeploymentValidator,
} from '../validators/deploymentValidator.js';
import { validateRequest, asyncHandler } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', asyncHandler(getDeployments));
router.post('/', createDeploymentValidator, validateRequest, asyncHandler(createDeployment));
router.delete('/:id', deploymentIdValidator, validateRequest, asyncHandler(deleteDeployment));

export default router;
