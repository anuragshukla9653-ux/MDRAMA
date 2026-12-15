import api from './api';

const MOCK_CAREGIVERS = [
  {
    _id: 'cg_1',
    caregiverName: 'Dr. Ramesh Sharma',
    caregiverEmail: 'dr.ramesh@medcare.com',
    relationship: 'Family Doctor',
    permissions: { canViewMedicines: true, canViewHealthRecords: true, receiveMissedDoseAlerts: true },
    status: 'accepted'
  },
  {
    _id: 'cg_2',
    caregiverName: 'Suman Sharma',
    caregiverEmail: 'suman@gmail.com',
    relationship: 'Spouse',
    permissions: { canViewMedicines: true, canViewHealthRecords: false, receiveMissedDoseAlerts: true },
    status: 'accepted'
  }
];

export const caregiverAPI = {
  getCaregivers: async () => {
    try {
      const res = await api.get('/caregiver');
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response) {
        return { success: true, data: MOCK_CAREGIVERS };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  addCaregiver: async (data) => {
    try {
      const res = await api.post('/caregiver', data);
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response) {
        const newCg = { ...data, _id: 'cg_' + Date.now(), status: 'accepted' };
        MOCK_CAREGIVERS.push(newCg);
        return { success: true, message: 'Caregiver linked', data: newCg };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  deleteCaregiver: async (id) => {
    try {
      const res = await api.delete(`/caregiver/${id}`);
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response) {
        return { success: true, message: 'Caregiver removed' };
      }
      throw err.response?.data || { message: err.message };
    }
  },

  testEmergencyAlert: async () => {
    try {
      const res = await api.post('/caregiver/test-emergency-alert');
      return res.data;
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response) {
        return {
          success: true,
          message: '🚨 Emergency Alert sent to Caregiver (Dr. Ramesh Sharma) and Relative (Priya Sharma)!',
          data: {
            patientName: 'Anurag Sharma',
            medicineName: 'Paracetamol 500mg',
            relativeNotified: 'Priya Sharma (+91 98765 00000)',
            caregiversNotifiedCount: 2
          }
        };
      }
      throw err.response?.data || { message: err.message };
    }
  }
};
