import express from 'express';
import {
  getCaregivers,
  addCaregiver,
  deleteCaregiver,
  triggerTestEmergencyAlert,
  triggerSOS
} from '../controllers/caregiver.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getCaregivers)
  .post(addCaregiver);

router.post('/test-emergency-alert', triggerTestEmergencyAlert);
router.post('/sos', triggerSOS);
router.delete('/:id', deleteCaregiver);

export default router;
