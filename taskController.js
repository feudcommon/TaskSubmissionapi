const { body, param, query, validationResult } = require('express-validator');
const { VALID_STATUSES, VALID_PRIORITIES } = require('./taskStore');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const createTaskRules = [
  body('title')
    .trim().notEmpty().withMessage('Title is required')
    .isLength({ min: 1, max: 200 }).withMessage('Title must be 1–200 characters'),
  body('description')
    .optional().trim().isLength({ max: 2000 }).withMessage('Description max 2000 characters'),
  body('priority')
    .optional().isIn(VALID_PRIORITIES).withMessage(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}`),
  body('dueDate')
    .optional({ nullable: true }).isISO8601().withMessage('dueDate must be a valid ISO 8601 date'),
  body('tags')
    .optional().isArray().withMessage('Tags must be an array')
    .custom(tags => tags.every(t => typeof t === 'string' && t.length <= 50))
    .withMessage('Each tag must be a string under 50 chars'),
  handleValidation,
];

const updateTaskRules = [
  param('id').isUUID().withMessage('Invalid task ID'),
  body('title')
    .optional().trim().isLength({ min: 1, max: 200 }).withMessage('Title must be 1–200 characters'),
  body('description')
    .optional().trim().isLength({ max: 2000 }).withMessage('Description max 2000 characters'),
  body('priority')
    .optional().isIn(VALID_PRIORITIES).withMessage(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}`),
  body('status')
    .optional().isIn(VALID_STATUSES).withMessage(`Status must be one of: ${VALID_STATUSES.join(', ')}`),
  body('dueDate')
    .optional({ nullable: true }).isISO8601().withMessage('dueDate must be a valid ISO 8601 date'),
  body('tags')
    .optional().isArray().withMessage('Tags must be an array')
    .custom(tags => tags.every(t => typeof t === 'string' && t.length <= 50))
    .withMessage('Each tag must be a string under 50 chars'),
  handleValidation,
];

const idParamRule = [
  param('id').isUUID().withMessage('Invalid task ID'),
  handleValidation,
];

const listQueryRules = [
  query('status').optional().isIn(VALID_STATUSES).withMessage(`Invalid status`),
  query('priority').optional().isIn(VALID_PRIORITIES).withMessage(`Invalid priority`),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1–100'),
  query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'dueDate', 'priority', 'title']).withMessage('Invalid sortBy field'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('Order must be asc or desc'),
  handleValidation,
];

module.exports = { createTaskRules, updateTaskRules, idParamRule, listQueryRules };