import { body, param } from 'express-validator';

export const serviceIdValidator = [
  param('id').isMongoId().withMessage('Invalid service ID format'),
];

export const createServiceValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Service name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Service name must be 2-80 characters'),
  body('environment')
    .optional()
    .isIn(['development', 'staging', 'production'])
    .withMessage('Environment must be development, staging, or production'),
  body('status')
    .optional()
    .isIn(['healthy', 'degraded', 'down'])
    .withMessage('Status must be healthy, degraded, or down'),
  body('owner')
    .trim()
    .notEmpty()
    .withMessage('Owner/team is required')
    .isLength({ max: 60 })
    .withMessage('Owner cannot exceed 60 characters'),
  body('repoUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ require_protocol: true })
    .withMessage('Repository URL must include http:// or https://'),
  body('uptimePercent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Uptime must be between 0 and 100'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description cannot exceed 300 characters'),
];

export const updateServiceValidator = [
  ...serviceIdValidator,
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Service name must be 2-80 characters'),
  body('environment')
    .optional()
    .isIn(['development', 'staging', 'production'])
    .withMessage('Environment must be development, staging, or production'),
  body('status')
    .optional()
    .isIn(['healthy', 'degraded', 'down'])
    .withMessage('Status must be healthy, degraded, or down'),
  body('owner')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Owner cannot be empty')
    .isLength({ max: 60 })
    .withMessage('Owner cannot exceed 60 characters'),
  body('repoUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ require_protocol: true })
    .withMessage('Repository URL must include http:// or https://'),
  body('uptimePercent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Uptime must be between 0 and 100'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description cannot exceed 300 characters'),
];
