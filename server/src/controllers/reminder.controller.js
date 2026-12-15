import { Medicine } from '../models/medicine.model.js';
import { MedicineLog } from '../models/medicineLog.model.js';
import { successResponse, errorResponse } from '../utils/response.js';

// @desc    Get today's active reminder schedule with status
// @route   GET /api/reminders/today
// @access  Private
export const getTodayReminders = async (req, res) => {
  try {
    const medicines = await Medicine.find({ userId: req.user._id, status: 'active' });
    
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    // Get today's logs
    const logs = await MedicineLog.find({
      userId: req.user._id,
      scheduledTime: { $gte: startOfDay, $lte: endOfDay }
    });

    const reminders = [];

    medicines.forEach(med => {
      med.times.forEach(timeStr => {
        // match with existing log
        const matchingLog = logs.find(log => {
          const logDate = new Date(log.scheduledTime);
          const logHours = String(logDate.getHours()).padStart(2, '0');
          const logMinutes = String(logDate.getMinutes()).padStart(2, '0');
          const logTimeStr = `${logHours}:${logMinutes}`;
          return log.medicineId.toString() === med._id.toString() && logTimeStr === timeStr;
        });

        reminders.push({
          medicineId: med._id,
          name: med.name,
          dosage: med.dosage,
          dosageUnit: med.dosageUnit,
          instructions: med.instructions,
          scheduledTime: timeStr,
          status: matchingLog ? matchingLog.status : 'pending',
          logId: matchingLog ? matchingLog._id : null,
          stockCount: med.stockCount,
          lowStockThreshold: med.lowStockThreshold
        });
      });
    });

    // Sort by scheduled time string
    reminders.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

    return successResponse(res, 200, "Today's reminder schedule fetched", reminders);
  } catch (error) {
    return errorResponse(res, 500, error.message);
  }
};
