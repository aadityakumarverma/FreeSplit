import { Router } from 'express';
import { SyncController } from '../controllers/SyncController';
import { authenticate } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { pushSyncSchema } from '../validations/sync.validation';

const router = Router();

router.use(authenticate);

router.post('/push', validateRequest(pushSyncSchema), SyncController.push);
router.get('/pull', SyncController.pull);

export default router;
