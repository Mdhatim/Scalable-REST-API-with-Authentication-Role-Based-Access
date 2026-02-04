import { Router } from 'express';
import * as authController from '../../controllers/authController';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { registerValidator, loginValidator } from '../../validators/auth';

const router = Router();

router.post('/register', validate(registerValidator), authController.register);
router.post('/login', validate(loginValidator), authController.login);
router.get('/me', authenticate, authController.me);

export default router;
