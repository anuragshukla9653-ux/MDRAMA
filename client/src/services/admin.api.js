import api from './api';

export const adminAPI = {
  // Get all patients linked to the logged-in caregiver (or all for admin)
  getLinkedPatients: async () => {
    const res = await api.get('/admin/patients');
    return res.data;
  },

  // Full health overview for a single patient
  getPatientOverview: async (patientId) => {
    const res = await api.get(`/admin/patients/${patientId}/overview`);
    return res.data;
  },

  // Send a custom notification email to all caregivers of a patient
  sendNotification: async (patientId, subject, message) => {
    const res = await api.post(`/admin/patients/${patientId}/notify`, { subject, message });
    return res.data;
  },

  // (Admin only) all users
  getAllUsers: async () => {
    const res = await api.get('/admin/users');
    return res.data;
  }
};
