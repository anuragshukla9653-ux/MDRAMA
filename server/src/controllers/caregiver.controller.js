import { Caregiver } from '../models/caregiver.model.js';
import { User } from '../models/user.model.js';
import { sendEmergencyCaregiverAlert, sendSOSAlert } from '../services/notification.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

// @desc    Get caregivers for patient
// @route   GET /api/caregiver
// @access  Private
export const getCaregivers = async (req, res) => {
  try {
    const caregivers = await Caregiver.find({ patientId: req.user._id });
    return successResponse(res, 200, 'Caregivers list fetched', caregivers);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Add a caregiver link
// @route   POST /api/caregiver
// @access  Private
export const addCaregiver = async (req, res) => {
  try {
    const { caregiverEmail, caregiverName, relationship, permissions } = req.body;

    if (!caregiverEmail || !caregiverName) {
      return errorResponse(res, 400, 'Caregiver email and name are required');
    }

    const caregiver = await Caregiver.create({
      patientId: req.user._id,
      caregiverEmail: caregiverEmail.toLowerCase(),
      caregiverName,
      relationship: relationship || 'Caregiver',
      permissions: permissions || { canViewMedicines: true, canViewHealthRecords: true, receiveMissedDoseAlerts: true },
      status: 'accepted'
    });

    return successResponse(res, 201, 'Caregiver linked successfully', caregiver);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Remove caregiver
// @route   DELETE /api/caregiver/:id
// @access  Private
export const deleteCaregiver = async (req, res) => {
  try {
    const caregiver = await Caregiver.findOneAndDelete({ _id: req.params.id, patientId: req.user._id });
    if (!caregiver) {
      return errorResponse(res, 404, 'Caregiver association not found');
    }
    return successResponse(res, 200, 'Caregiver removed');
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Trigger test Emergency Alert to linked caregivers and emergency relative
// @route   POST /api/caregiver/test-emergency-alert
// @access  Private
export const triggerTestEmergencyAlert = async (req, res) => {
  try {
    const patient = await User.findById(req.user._id);
    const caregivers = await Caregiver.find({
      patientId: req.user._id,
      'permissions.receiveMissedDoseAlerts': true
    });

    const sampleMed = {
      name: 'Paracetamol 500mg (Emergency Test)',
      dosage: '500',
      dosageUnit: 'mg'
    };

    const currentTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const result = await sendEmergencyCaregiverAlert(patient, sampleMed, currentTimeStr, caregivers);

    return successResponse(res, 200, '🚨 Emergency Alert sent successfully to caregivers and emergency relative!', result);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Trigger SOS emergency alert to all linked caregivers via email
// @route   POST /api/caregiver/sos
// @access  Private
export const triggerSOS = async (req, res) => {
  try {
    const patient = await User.findById(req.user._id);
    if (!patient) return errorResponse(res, 404, 'Patient not found');

    // Fetch all caregivers linked to this patient
    const caregivers = await Caregiver.find({ patientId: req.user._id });

    if (caregivers.length === 0) {
      return errorResponse(res, 400, 'No caregivers linked. Please add a caregiver first.');
    }

    // Optional location info from request body
    const locationInfo = req.body.location || null;

    const result = await sendSOSAlert(patient, caregivers, locationInfo);

    return successResponse(
      res,
      200,
      `🆘 SOS alert sent to ${result.caregiversNotified} caregiver(s)!`,
      result
    );
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};
