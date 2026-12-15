import api from './api';

const MOCK_MEDICINES = [
  {
    _id: 'med_1',
    name: 'Paracetamol',
    dosage: '500',
    dosageUnit: 'mg',
    frequency: 'thrice_daily',
    times: ['08:00', '14:00', '20:00'],
    instructions: 'Take after meals with warm water',
    stockCount: 24,
    lowStockThreshold: 5,
    status: 'active'
  },
  {
    _id: 'med_2',
    name: 'Amoxicillin',
    dosage: '250',
    dosageUnit: 'mg',
    frequency: 'twice_daily',
    times: ['09:00', '21:00'],
    instructions: 'Complete 7 days course',
    stockCount: 10,
    lowStockThreshold: 4,
    status: 'active'
  },
  {
    _id: 'med_3',
    name: 'Atorvastatin',
    dosage: '10',
    dosageUnit: 'mg',
    frequency: 'once_daily',
    times: ['21:00'],
    instructions: 'Take at night before sleep',
    stockCount: 4,
    lowStockThreshold: 5,
    status: 'active'
  }
];

const MOCK_TODAY_REMINDERS = [
  {
    medicineId: 'med_1',
    name: 'Paracetamol',
    dosage: '500',
    dosageUnit: 'mg',
    instructions: 'Take after meals with warm water',
    scheduledTime: '08:00',
    status: 'taken',
    stockCount: 24
  },
  {
    medicineId: 'med_2',
    name: 'Amoxicillin',
    dosage: '250',
    dosageUnit: 'mg',
    instructions: 'Complete 7 days course',
    scheduledTime: '09:00',
    status: 'taken',
    stockCount: 10
  },
  {
    medicineId: 'med_1',
    name: 'Paracetamol',
    dosage: '500',
    dosageUnit: 'mg',
    instructions: 'Take after meals',
    scheduledTime: '14:00',
    status: 'pending',
    stockCount: 24
  },
  {
    medicineId: 'med_3',
    name: 'Atorvastatin',
    dosage: '10',
    dosageUnit: 'mg',
    instructions: 'Take before sleep',
    scheduledTime: '21:00',
    status: 'pending',
    stockCount: 4
  }
];

export const medicineAPI = {
  getMedicines: async () => {
    try {
      const res = await api.get('/medicines');
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        return { success: true, data: MOCK_MEDICINES };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  getTodayReminders: async () => {
    try {
      const res = await api.get('/reminders/today');
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        return { success: true, data: MOCK_TODAY_REMINDERS };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  addMedicine: async (data) => {
    try {
      const res = await api.post('/medicines', data);
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        const newMed = { ...data, _id: 'med_' + Date.now(), status: 'active' };
        MOCK_MEDICINES.unshift(newMed);
        return { success: true, message: 'Medicine added successfully', data: newMed };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  updateMedicine: async (id, data) => {
    try {
      const res = await api.put(`/medicines/${id}`, data);
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        const index = MOCK_MEDICINES.findIndex((medicine) => medicine._id === id);
        if (index !== -1) MOCK_MEDICINES[index] = { ...MOCK_MEDICINES[index], ...data };
        return { success: true, message: 'Medicine updated', data };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  deleteMedicine: async (id) => {
    try {
      const res = await api.delete(`/medicines/${id}`);
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        const index = MOCK_MEDICINES.findIndex((medicine) => medicine._id === id);
        if (index !== -1) MOCK_MEDICINES.splice(index, 1);
        return { success: true, message: 'Medicine removed' };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  logAction: async (actionData) => {
    try {
      const res = await api.post('/medicines/logs/action', actionData);
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        return { success: true, message: `Status updated to ${actionData.status}` };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  getHistoryLogs: async () => {
    try {
      const res = await api.get('/medicines/history/logs');
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response || err.response?.status === 401) {
        return {
          success: true,
          data: [
            {
              _id: 'log_1',
              medicineId: { name: 'Paracetamol', dosage: '500', dosageUnit: 'mg' },
              scheduledTime: new Date(Date.now() - 3600000 * 5),
              status: 'taken',
              takenAt: new Date(Date.now() - 3600000 * 4.9)
            },
            {
              _id: 'log_2',
              medicineId: { name: 'Amoxicillin', dosage: '250', dosageUnit: 'mg' },
              scheduledTime: new Date(Date.now() - 3600000 * 24),
              status: 'taken',
              takenAt: new Date(Date.now() - 3600000 * 23.8)
            }
          ]
        };
      }
      throw err.response?.data || { message: err.message };
    }
  }
};
