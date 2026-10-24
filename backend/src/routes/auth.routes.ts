import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { validateRequest } from '../middlewares/validate.middleware';
import { googleLoginSchema, refreshTokenSchema } from '../validations/auth.validation';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.post('/google', validateRequest(googleLoginSchema), AuthController.googleLogin);
router.post('/refresh-token', validateRequest(refreshTokenSchema), AuthController.refreshToken);
router.get('/profile', authenticate, AuthController.getProfile);

export default router;
