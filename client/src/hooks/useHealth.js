import { useState, useEffect, useCallback } from 'react';
import { healthAPI } from '../services/health.api';

export const useHealth = () => {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHealthData = useCallback(async () => {
    setLoading(true);
    try {
      const [recordsRes, summaryRes] = await Promise.all([
        healthAPI.getHealthRecords(),
        healthAPI.getSummary()
      ]);

      if (recordsRes.success) setRecords(recordsRes.data || []);
      if (summaryRes.success) setSummary(summaryRes.data || null);
    } catch (err) {
      setError(err.message || 'Failed to fetch health record data');
    } finally {
      setLoading(false);
    }
  }, []);

  const addRecord = async (recordData) => {
    try {
      const res = await healthAPI.addHealthRecord(recordData);
      if (res.success) {
        await fetchHealthData();
        return { success: true };
      }
      return { success: false, message: res.message };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const deleteRecord = async (id) => {
    try {
      await healthAPI.deleteHealthRecord(id);
      await fetchHealthData();
      return true;
    } catch (err) {
      return false;
    }
  };

  useEffect(() => {
    fetchHealthData();
  }, [fetchHealthData]);

  return {
    records,
    summary,
    loading,
    error,
    refreshHealth: fetchHealthData,
    addRecord,
    deleteRecord
  };
};
