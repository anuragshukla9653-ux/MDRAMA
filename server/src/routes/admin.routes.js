import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { caregiverOrAdmin, adminOnly } from '../middleware/admin.middleware.js';
import {
  getLinkedPatients,
  getPatientOverview,
  sendPatientNotification,
  getAllUsers
} from '../controllers/admin.controller.js';

const router = express.Router();

// All admin routes require authentication
router.use(protect);

// Caregiver + Admin
router.get('/patients', caregiverOrAdmin, getLinkedPatients);
router.get('/patients/:patientId/overview', caregiverOrAdmin, getPatientOverview);
router.post('/patients/:patientId/notify', caregiverOrAdmin, sendPatientNotification);

// Admin only
router.get('/users', adminOnly, getAllUsers);

export default router;
