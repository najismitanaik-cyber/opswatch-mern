import { body, param } from 'express-validator';

export const incidentIdValidator = [
  param('id').isMongoId().withMessage('Invalid incident ID format'),
];

export const createIncidentValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Incident title is required')
    .isLength({ min: 4, max: 140 })
    .withMessage('Title must be 4-140 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Incident description is required')
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('service')
    .isMongoId()
    .withMessage('A valid service ID is required'),
  body('severity')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Severity must be low, medium, high, or critical'),
  body('status')
    .optional()
    .isIn(['open', 'investigating', 'resolved'])
    .withMessage('Status must be open, investigating, or resolved'),
  body('reportedBy')
    .trim()
    .notEmpty()
    .withMessage('Reporter name is required')
    .isLength({ max: 60 })
    .withMessage('Reporter name cannot exceed 60 characters'),
];

export const updateIncidentValidator = [
  ...incidentIdValidator,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 4, max: 140 })
    .withMessage('Title must be 4-140 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty')
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('severity')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Severity must be low, medium, high, or critical'),
  body('status')
    .optional()
    .isIn(['open', 'investigating', 'resolved'])
    .withMessage('Status must be open, investigating, or resolved'),
  body('resolutionNotes')
    .optional()
    .trim()
    .isLength({ max: 600 })
    .withMessage('Resolution notes cannot exceed 600 characters'),
];
