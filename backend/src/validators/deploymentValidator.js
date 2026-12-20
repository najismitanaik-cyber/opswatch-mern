import { body, param } from 'express-validator';

export const deploymentIdValidator = [
  param('id').isMongoId().withMessage('Invalid deployment ID format'),
];

export const createDeploymentValidator = [
  body('service').isMongoId().withMessage('A valid service ID is required'),
  body('version')
    .trim()
    .notEmpty()
    .withMessage('Version tag is required')
    .isLength({ max: 40 })
    .withMessage('Version cannot exceed 40 characters'),
  body('environment')
    .isIn(['development', 'staging', 'production'])
    .withMessage('Environment must be development, staging, or production'),
  body('status')
    .optional()
    .isIn(['success', 'failed', 'rolling_back'])
    .withMessage('Status must be success, failed, or rolling_back'),
  body('deployedBy')
    .trim()
    .notEmpty()
    .withMessage('Deployer name is required')
    .isLength({ max: 60 })
    .withMessage('Deployer name cannot exceed 60 characters'),
  body('commitHash')
    .optional()
    .trim()
    .isLength({ max: 40 })
    .withMessage('Commit hash cannot exceed 40 characters'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 400 })
    .withMessage('Notes cannot exceed 400 characters'),
];
