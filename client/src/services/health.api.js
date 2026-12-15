import api from './api';

const MOCK_HEALTH_RECORDS = [
  {
    _id: 'hr_1',
    bloodPressure: { systolic: 120, diastolic: 80 },
    bloodSugar: { value: 110, context: 'fasting' },
    heartRate: 72,
    temperature: 98.6,
    weight: 68.5,
    oxygenLevel: 98,
    notes: 'Morning measurement before breakfast',
    recordedAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    _id: 'hr_2',
    bloodPressure: { systolic: 122, diastolic: 82 },
    bloodSugar: { value: 135, context: 'post_meal' },
    heartRate: 75,
    temperature: 98.4,
    weight: 68.7,
    oxygenLevel: 99,
    notes: 'After lunch reading',
    recordedAt: new Date(Date.now() - 3600000 * 26).toISOString()
  },
  {
    _id: 'hr_3',
    bloodPressure: { systolic: 118, diastolic: 79 },
    bloodSugar: { value: 105, context: 'fasting' },
    heartRate: 68,
    temperature: 98.6,
    weight: 69.0,
    oxygenLevel: 97,
    notes: 'Routine check',
    recordedAt: new Date(Date.now() - 3600000 * 50).toISOString()
  }
];

export const healthAPI = {
  getHealthRecords: async () => {
    try {
      const res = await api.get('/health');
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        return { success: true, data: MOCK_HEALTH_RECORDS };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  addHealthRecord: async (data) => {
    try {
      const res = await api.post('/health', data);
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        const newRecord = {
          ...data,
          _id: 'hr_' + Date.now(),
          recordedAt: new Date().toISOString()
        };
        MOCK_HEALTH_RECORDS.unshift(newRecord);
        return { success: true, message: 'Health metric logged', data: newRecord };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  deleteHealthRecord: async (id) => {
    try {
      const res = await api.delete(`/health/${id}`);
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        const index = MOCK_HEALTH_RECORDS.findIndex((record) => record._id === id);
        if (index !== -1) MOCK_HEALTH_RECORDS.splice(index, 1);
        return { success: true, message: 'Record deleted' };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  getSummary: async () => {
    try {
      const res = await api.get('/health/summary');
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        return {
          success: true,
          data: {
            latest: MOCK_HEALTH_RECORDS[0],
            totalEntries: MOCK_HEALTH_RECORDS.length
          }
        };
      }
      throw err.response?.data || { message: err.message };
    }
  }
};
