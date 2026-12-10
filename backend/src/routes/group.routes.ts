import { Router } from 'express';
import { GroupController } from '../controllers/GroupController';
import { authenticate } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { createGroupSchema, addMemberSchema, updateGroupSchema } from '../validations/group.validation';

const router = Router();

router.use(authenticate);

router.post('/', validateRequest(createGroupSchema), GroupController.createGroup);
router.get('/', GroupController.getUserGroups);
router.get('/:groupId', GroupController.getGroupById);
router.patch('/:groupId', validateRequest(updateGroupSchema), GroupController.updateGroup);
router.delete('/:groupId', GroupController.deleteGroup);
router.post('/:groupId/members', validateRequest(addMemberSchema), GroupController.addMember);
router.get('/:groupId/balances', GroupController.getGroupBalances);

export default router;
