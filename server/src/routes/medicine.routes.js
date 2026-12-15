import express from 'express';
import {
  getMedicines,
  getMedicineById,
  addMedicine,
  updateMedicine,
  deleteMedicine,
  getMedicineLogs,
  logMedicineAction
} from '../controllers/medicine.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getMedicines)
  .post(addMedicine);

router.get('/history/logs', getMedicineLogs);
router.post('/logs/action', logMedicineAction);

router.route('/:id')
  .get(getMedicineById)
  .put(updateMedicine)
  .delete(deleteMedicine);

export default router;
