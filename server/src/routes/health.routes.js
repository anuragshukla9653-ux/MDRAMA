import express from 'express';
import {
  getHealthRecords,
  addHealthRecord,
  deleteHealthRecord,
  getHealthSummary
} from '../controllers/health.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getHealthRecords)
  .post(addHealthRecord);

router.get('/summary', getHealthSummary);
router.delete('/:id', deleteHealthRecord);

export default router;
