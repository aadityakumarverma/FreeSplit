import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { authenticate } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { fcmTokenSchema } from '../validations/auth.validation';

const router = Router();

router.use(authenticate);

router.post('/fcm-token', validateRequest(fcmTokenSchema), UserController.registerFcmToken);
router.delete('/fcm-token', UserController.unregisterFcmToken);
router.get('/search', UserController.searchUsers);

export default router;
