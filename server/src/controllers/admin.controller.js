import { User } from '../models/user.model.js';
import { Medicine } from '../models/medicine.model.js';
import { HealthRecord } from '../models/healthRecord.model.js';
import { MedicineLog } from '../models/medicineLog.model.js';
import { Caregiver } from '../models/caregiver.model.js';
import { sendEmergencyCaregiverAlert } from '../services/notification.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

// ─────────────────────────────────────────────────────────────
// @desc    List all patients linked to this caregiver's email
// @route   GET /api/admin/patients
// @access  Caregiver | Admin
// ─────────────────────────────────────────────────────────────
export const getLinkedPatients = async (req, res) => {
  try {
    let patientIds = [];

    if (req.user.role === 'admin') {
      // Admin sees all patients
      const patients = await User.find({ role: 'patient' }).select('-password');
      return successResponse(res, 200, 'All patients fetched', patients);
    }

    // Caregiver: find by their registered email
    const links = await Caregiver.find({
      caregiverEmail: req.user.email
    });

    patientIds = links.map((l) => l.patientId);

    const patients = await User.find({ _id: { $in: patientIds } }).select('-password');
    return successResponse(res, 200, 'Linked patients fetched', patients);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get a specific patient's complete health overview
// @route   GET /api/admin/patients/:patientId/overview
// @access  Caregiver | Admin
// ─────────────────────────────────────────────────────────────
export const getPatientOverview = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Access check: caregiver must be linked to this patient
    if (req.user.role === 'caregiver') {
      const link = await Caregiver.findOne({
        patientId,
        caregiverEmail: req.user.email
      });
      if (!link) {
        return errorResponse(res, 403, 'You are not linked to this patient');
      }
    }

    const patient = await User.findById(patientId).select('-password');
    if (!patient) return errorResponse(res, 404, 'Patient not found');

    const medicines = await Medicine.find({ userId: patientId });
    const healthRecords = await HealthRecord.find({ userId: patientId })
      .sort({ recordedAt: -1 })
      .limit(10);
    const recentLogs = await MedicineLog.find({ userId: patientId })
      .sort({ takenAt: -1 })
      .limit(20)
      .populate('medicineId', 'name dosage dosageUnit');

    // Adherence stats
    const last30 = await MedicineLog.find({
      userId: patientId,
      takenAt: { $gte: new Date(Date.now() - 30 * 24 * 3600 * 1000) }
    });
    const taken = last30.filter((l) => l.status === 'taken').length;
    const adherenceRate = last30.length ? Math.round((taken / last30.length) * 100) : null;

    return successResponse(res, 200, 'Patient overview fetched', {
      patient,
      medicines,
      healthRecords,
      recentLogs,
      adherenceRate
    });
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Send a custom notification email to all caregivers of a patient
// @route   POST /api/admin/patients/:patientId/notify
// @access  Caregiver | Admin
// ─────────────────────────────────────────────────────────────
export const sendPatientNotification = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { subject, message } = req.body;

    if (!subject || !message) {
      return errorResponse(res, 400, 'Subject and message are required');
    }

    // Access check
    if (req.user.role === 'caregiver') {
      const link = await Caregiver.findOne({
        patientId,
        caregiverEmail: req.user.email
      });
      if (!link) {
        return errorResponse(res, 403, 'You are not linked to this patient');
      }
    }

    const patient = await User.findById(patientId);
    if (!patient) return errorResponse(res, 404, 'Patient not found');

    // Get all caregivers of this patient
    const caregivers = await Caregiver.find({ patientId });

    if (caregivers.length === 0) {
      return errorResponse(res, 400, 'No caregivers linked to this patient');
    }

    // Reuse existing notification infrastructure with a synthetic "medicine" object
    // that carries the custom message
    const syntheticMed = {
      name: subject,
      dosage: message,
      dosageUnit: ''
    };

    const sentAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    await sendEmergencyCaregiverAlert(patient, syntheticMed, sentAt, caregivers);

    return successResponse(res, 200, `Notification sent to ${caregivers.length} caregiver(s)`, {
      caregiversNotified: caregivers.length,
      patient: patient.name
    });
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get all users (admin only)
// @route   GET /api/admin/users
// @access  Admin
// ─────────────────────────────────────────────────────────────
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return successResponse(res, 200, 'All users fetched', users);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};
