import { Medicine } from '../models/medicine.model.js';
import { MedicineLog } from '../models/medicineLog.model.js';
import { Caregiver } from '../models/caregiver.model.js';
import { sendSkippedDoseCaregiverAlert } from '../services/notification.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

// @desc    Get all medicines for logged in user
// @route   GET /api/medicines
// @access  Private
export const getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return successResponse(res, 200, 'Medicines fetched successfully', medicines);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Get single medicine details
// @route   GET /api/medicines/:id
// @access  Private
export const getMedicineById = async (req, res) => {
  try {
    const medicine = await Medicine.findOne({ _id: req.params.id, userId: req.user._id });
    if (!medicine) {
      return errorResponse(res, 404, 'Medicine not found');
    }
    return successResponse(res, 200, 'Medicine details retrieved', medicine);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Add a new medicine schedule
// @route   POST /api/medicines
// @access  Private
export const addMedicine = async (req, res) => {
  try {
    const { name, dosage, dosageUnit, frequency, times, startDate, endDate, instructions, stockCount, lowStockThreshold } = req.body;

    if (!name || !dosage || !times || !Array.isArray(times) || times.length === 0) {
      return errorResponse(res, 400, 'Please provide medicine name, dosage, and at least one time');
    }

    const medicine = await Medicine.create({
      userId: req.user._id,
      name,
      dosage,
      dosageUnit: dosageUnit || 'mg',
      frequency: frequency || 'once_daily',
      times,
      startDate: startDate || new Date(),
      endDate: endDate || null,
      instructions: instructions || '',
      stockCount: stockCount !== undefined ? stockCount : 30,
      lowStockThreshold: lowStockThreshold !== undefined ? lowStockThreshold : 5,
      status: 'active'
    });

    return successResponse(res, 201, 'Medicine scheduled successfully', medicine);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Update medicine record
// @route   PUT /api/medicines/:id
// @access  Private
export const updateMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOne({ _id: req.params.id, userId: req.user._id });
    if (!medicine) {
      return errorResponse(res, 404, 'Medicine not found');
    }

    Object.assign(medicine, req.body);
    const updated = await medicine.save();
    return successResponse(res, 200, 'Medicine updated successfully', updated);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Delete medicine record
// @route   DELETE /api/medicines/:id
// @access  Private
export const deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!medicine) {
      return errorResponse(res, 404, 'Medicine not found');
    }
    // Also delete associated logs
    await MedicineLog.deleteMany({ medicineId: req.params.id });

    return successResponse(res, 200, 'Medicine removed successfully');
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Get medicine history / logs
// @route   GET /api/medicines/history/logs
// @access  Private
export const getMedicineLogs = async (req, res) => {
  try {
    const logs = await MedicineLog.find({ userId: req.user._id })
      .populate('medicineId', 'name dosage dosageUnit instructions')
      .sort({ scheduledTime: -1 })
      .limit(100);

    return successResponse(res, 200, 'Medication history logs fetched', logs);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};

// @desc    Log medication action (Taken / Missed / Skipped)
// @route   POST /api/medicines/logs/action
// @access  Private
export const logMedicineAction = async (req, res) => {
  try {
    const { medicineId, scheduledTime, status, notes } = req.body;

    if (!medicineId || !status) {
      return errorResponse(res, 400, 'Please provide medicineId and status');
    }

    const medicine = await Medicine.findOne({ _id: medicineId, userId: req.user._id });
    if (!medicine) {
      return errorResponse(res, 404, 'Medicine not found');
    }

    let slotTime = '';
    let targetDate = new Date();

    if (typeof scheduledTime === 'string' && scheduledTime.includes(':') && !scheduledTime.includes('T')) {
      slotTime = scheduledTime.trim();
      const parts = slotTime.split(':').map(Number);
      if (!isNaN(parts[0]) && !isNaN(parts[1])) {
        targetDate.setHours(parts[0], parts[1], 0, 0);
      }
    } else if (scheduledTime) {
      const d = new Date(scheduledTime);
      if (!isNaN(d.getTime())) {
        targetDate = d;
        slotTime = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      }
    }

    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Find logs for today for this medicine
    const logsToday = await MedicineLog.find({
      userId: req.user._id,
      medicineId,
      scheduledTime: { $gte: startOfDay, $lte: endOfDay }
    });

    // Match exact slot
    const existingLog = logsToday.find(log => {
      if (slotTime && log.slotTime === slotTime) return true;
      const d = new Date(log.scheduledTime);
      const logSlot = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      return slotTime ? logSlot === slotTime : true;
    });

    // If this specific dose slot is already marked as taken or skipped, do not repeat action or decrement stock twice!
    if (existingLog && (existingLog.status === 'taken' || existingLog.status === 'skipped')) {
      return successResponse(res, 200, `Dose for ${slotTime || 'this time'} already recorded as ${existingLog.status}`, existingLog);
    }

    let log;
    if (existingLog) {
      existingLog.status = status;
      existingLog.takenAt = status === 'taken' ? new Date() : null;
      existingLog.slotTime = slotTime || existingLog.slotTime;
      existingLog.notes = notes || existingLog.notes;
      log = await existingLog.save();
    } else {
      log = await MedicineLog.create({
        userId: req.user._id,
        medicineId,
        scheduledTime: targetDate,
        slotTime,
        takenAt: status === 'taken' ? new Date() : null,
        status,
        notes: notes || ''
      });
    }

    // Decrement stock only ONCE when status is 'taken'
    if (status === 'taken' && medicine.stockCount > 0) {
      medicine.stockCount -= 1;
      await medicine.save();
    }

    // If status is 'skipped', notify linked caregivers
    if (status === 'skipped') {
      try {
        const caregivers = await Caregiver.find({
          patientId: req.user._id,
          'permissions.receiveMissedDoseAlerts': true,
          status: 'accepted'
        });
        const timeStr = targetDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        await sendSkippedDoseCaregiverAlert(req.user, medicine, timeStr, caregivers);
      } catch (cgErr) {
        console.warn('Caregiver notification error on skip:', cgErr.message);
      }
    }

    return successResponse(res, 201, `Medication logged as ${status}`, log);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};
