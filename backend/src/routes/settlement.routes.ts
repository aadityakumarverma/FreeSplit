import { Router } from 'express';
import { SettlementController } from '../controllers/SettlementController';
import { authenticate } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { createSettlementSchema } from '../validations/settlement.validation';

const router = Router();

router.use(authenticate);

router.post('/', validateRequest(createSettlementSchema), SettlementController.createSettlement);
router.get('/group/:groupId', SettlementController.getGroupSettlements);
router.delete('/:settlementId', SettlementController.deleteSettlement);

export default router;
