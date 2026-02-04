import { Router } from 'express';
import * as taskController from '../../controllers/taskController';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createTaskValidator,
  updateTaskValidator,
  taskIdValidator,
} from '../../validators/task';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', taskController.listTasks);
router.get('/:id', validate(taskIdValidator), taskController.getTask);
router.post('/', validate(createTaskValidator), taskController.createTask);
router.patch('/:id', validate(updateTaskValidator), taskController.updateTask);
router.delete('/:id', validate(taskIdValidator), taskController.deleteTask);

export default router;
