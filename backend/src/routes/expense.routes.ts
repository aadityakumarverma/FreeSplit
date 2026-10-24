import { Router } from 'express';
import { ExpenseController } from '../controllers/ExpenseController';
import { authenticate } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { createExpenseSchema } from '../validations/expense.validation';

const router = Router();

router.use(authenticate);

router.post('/', validateRequest(createExpenseSchema), ExpenseController.createExpense);
router.get('/group/:groupId', ExpenseController.getGroupExpenses);
router.delete('/:expenseId', ExpenseController.deleteExpense);

export default router;
