import { HealthRecord } from '../models/healthRecord.model.js';
import { successResponse, errorResponse } from '../utils/response.js';

// @desc    Get all health records for user
// @route   GET /api/health
// @access  Private
export const getHealthRecords = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const records = await HealthRecord.find({ userId: req.user._id })
      .sort({ recordedAt: -1 })
      .limit(limit);

    return successResponse(res, 200, 'Health records retrieved successfully', records);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Add a new health record entry
// @route   POST /api/health
// @access  Private
export const addHealthRecord = async (req, res) => {
  try {
    const { bloodPressure, bloodSugar, heartRate, temperature, weight, oxygenLevel, notes, recordedAt } = req.body;

    const record = await HealthRecord.create({
      userId: req.user._id,
      bloodPressure: bloodPressure || { systolic: null, diastolic: null },
      bloodSugar: bloodSugar || { value: null, context: 'random' },
      heartRate: heartRate || null,
      temperature: temperature || null,
      weight: weight || null,
      oxygenLevel: oxygenLevel || null,
      notes: notes || '',
      recordedAt: recordedAt ? new Date(recordedAt) : new Date()
    });

    return successResponse(res, 201, 'Health metrics logged successfully', record);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Delete a health record
// @route   DELETE /api/health/:id
// @access  Private
export const deleteHealthRecord = async (req, res) => {
  try {
    const record = await HealthRecord.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!record) {
      return errorResponse(res, 404, 'Health record not found');
    }
    return successResponse(res, 200, 'Health record deleted');
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Get health stats summary for dashboard
// @route   GET /api/health/summary
// @access  Private
export const getHealthSummary = async (req, res) => {
  try {
    const latestRecord = await HealthRecord.findOne({ userId: req.user._id }).sort({ recordedAt: -1 });
    const count = await HealthRecord.countDocuments({ userId: req.user._id });

    return successResponse(res, 200, 'Health summary retrieved', {
      latest: latestRecord,
      totalEntries: count
    });
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};
