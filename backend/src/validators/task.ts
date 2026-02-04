import { body, param } from 'express-validator';

export const createTaskValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('completed').optional().isBoolean(),
];

export const updateTaskValidator = [
  param('id').notEmpty().withMessage('Task ID is required'),
  body('title').optional().trim().notEmpty().isLength({ max: 200 }),
  body('description').optional().trim().isLength({ max: 2000 }),
  body('completed').optional().isBoolean(),
];

export const taskIdValidator = [param('id').notEmpty().withMessage('Task ID is required')];
