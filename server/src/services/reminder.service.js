import { Medicine } from '../models/medicine.model.js';
import { MedicineLog } from '../models/medicineLog.model.js';
import { Caregiver } from '../models/caregiver.model.js';
import { User } from '../models/user.model.js';
import { sendNotificationAlert, sendEmergencyCaregiverAlert } from './notification.service.js';

export const checkAndTriggerReminders = async () => {
  try {
    const now = new Date();
    const currentHours = String(now.getHours()).padStart(2, '0');
    const currentMinutes = String(now.getMinutes()).padStart(2, '0');
    const currentTimeStr = `${currentHours}:${currentMinutes}`;

    // Find active medicines matching current minute schedule
    const activeMedicines = await Medicine.find({
      status: 'active',
      times: currentTimeStr
    }).populate('userId', 'name email phone emergencyContact');

    for (const med of activeMedicines) {
      if (!med.userId) continue;

      const startOfDay = new Date(now.setHours(0, 0, 0, 0));
      const endOfDay = new Date(now.setHours(23, 59, 59, 999));

      const existingLog = await MedicineLog.findOne({
        medicineId: med._id,
        userId: med.userId._id,
        scheduledTime: { $gte: startOfDay, $lte: endOfDay }
      });

      if (!existingLog) {
        await MedicineLog.create({
          userId: med.userId._id,
          medicineId: med._id,
          scheduledTime: new Date(),
          status: 'pending'
        });

        // Find linked caregivers
        const caregivers = await Caregiver.find({
          patientId: med.userId._id,
          'permissions.canViewMedicines': true,
          status: 'accepted'
        });

        // Trigger routine patient and caregiver reminder email
        await sendNotificationAlert(med.userId, med, currentTimeStr, caregivers);
      }
    }

    // Check for Missed Doses and alert Caregivers & Emergency Relatives
    await checkMissedDosesAndAlertCaregivers();

  } catch (error) {
    console.error('Error in reminder service check:', error.message);
  }
};

/**
 * Scan for pending doses older than 15 minutes that haven't been taken,
 * mark them as 'missed', and notify caregivers & emergency relatives!
 */
export const checkMissedDosesAndAlertCaregivers = async () => {
  try {
    const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);

    // Find logs that are still 'pending' and scheduled older than 15 mins ago
    const pendingLogs = await MedicineLog.find({
      status: 'pending',
      createdAt: { $lte: fifteenMinsAgo }
    }).populate('medicineId').populate('userId');

    for (const log of pendingLogs) {
      if (!log.userId || !log.medicineId) continue;

      // Mark log as missed
      log.status = 'missed';
      await log.save();

      // Find linked caregivers with alert permissions
      const caregivers = await Caregiver.find({
        patientId: log.userId._id,
        'permissions.receiveMissedDoseAlerts': true,
        status: 'accepted'
      });

      const timeStr = new Date(log.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // Dispatch urgent emergency alert to caregivers and emergency relative
      await sendEmergencyCaregiverAlert(log.userId, log.medicineId, timeStr, caregivers);
    }
  } catch (error) {
    console.error('Error checking missed doses:', error.message);
  }
};
