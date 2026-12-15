import { useState, useEffect, useCallback } from 'react';
import { medicineAPI } from '../services/medicine.api';

export const useMedicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [todayReminders, setTodayReminders] = useState([]);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    try {
      const [medRes, remRes, histRes] = await Promise.all([
        medicineAPI.getMedicines(),
        medicineAPI.getTodayReminders(),
        medicineAPI.getHistoryLogs()
      ]);

      if (medRes.success) setMedicines(medRes.data || []);
      if (remRes.success) setTodayReminders(remRes.data || []);
      if (histRes && histRes.success) setHistoryLogs(histRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load medicine schedule');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await medicineAPI.getHistoryLogs();
      if (res.success) setHistoryLogs(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const logAction = async (medicineId, scheduledTime, status, notes = '') => {
    try {
      await medicineAPI.logAction({ medicineId, scheduledTime, status, notes });
      await fetchMedicines(); // Refresh UI
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  return {
    medicines,
    todayReminders,
    historyLogs,
    loading,
    error,
    refreshMedicines: fetchMedicines,
    fetchHistory,
    logAction
  };
};
