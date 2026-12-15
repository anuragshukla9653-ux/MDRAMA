import React, { useState, useEffect } from 'react';
import { caregiverAPI } from '../services/caregiver.api';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import { UserCheck, PlusCircle, Trash2, Mail, ShieldCheck, AlertTriangle, BellRing, CheckCircle2 } from 'lucide-react';

const Caregiver = () => {
  const [caregivers, setCaregivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [alertSending, setAlertSending] = useState(false);
  const [alertMsg, setAlertMsg] = useState(null);

  const [formData, setFormData] = useState({
    caregiverName: '',
    caregiverEmail: '',
    relationship: 'Family Member',
    canViewMedicines: true,
    canViewHealthRecords: true,
    receiveMissedDoseAlerts: true
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchCaregivers = async () => {
    setLoading(true);
    try {
      const res = await caregiverAPI.getCaregivers();
      if (res.success) setCaregivers(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCaregivers();
  }, []);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await caregiverAPI.addCaregiver({
        caregiverName: formData.caregiverName,
        caregiverEmail: formData.caregiverEmail,
        relationship: formData.relationship,
        permissions: {
          canViewMedicines: formData.canViewMedicines,
          canViewHealthRecords: formData.canViewHealthRecords,
          receiveMissedDoseAlerts: formData.receiveMissedDoseAlerts
        }
      });
      setSubmitting(false);
      if (res.success) {
        setModalOpen(false);
        fetchCaregivers();
      }
    } catch (err) {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Remove caregiver access link?')) {
      await caregiverAPI.deleteCaregiver(id);
      fetchCaregivers();
    }
  };

  const handleTestEmergencyAlert = async () => {
    setAlertSending(true);
    setAlertMsg(null);
    try {
      const res = await caregiverAPI.testEmergencyAlert();
      setAlertSending(false);
      if (res.success) {
        setAlertMsg({ type: 'success', text: res.message, data: res.data });
      } else {
        setAlertMsg({ type: 'error', text: res.message || 'Alert failed' });
      }
    } catch (err) {
      setAlertSending(false);
      setAlertMsg({ type: 'error', text: err.message || 'Server error' });
    }
  };

  if (loading) {
    return <Loader message="Fetching linked caregivers..." />;
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <UserCheck color="var(--accent-emerald)" size={28} />
            Caregiver & Doctor Access Support
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Link family members or healthcare providers to receive missed dose alerts & view vitals logs.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={handleTestEmergencyAlert}
            disabled={alertSending}
            className="btn btn-danger"
            style={{ fontSize: '0.85rem' }}
          >
            <BellRing size={16} />
            {alertSending ? 'Dispatching Emergency Alert...' : 'Test Emergency Caregiver SOS Alert'}
          </button>

          <button onClick={() => setModalOpen(true)} className="btn btn-primary">
            <PlusCircle size={18} /> Link Caregiver
          </button>
        </div>
      </div>

      {alertMsg && (
        <div className="glass-panel" style={{
          padding: '1.25rem',
          borderLeft: alertMsg.type === 'success' ? '4px solid var(--accent-emerald)' : '4px solid var(--accent-rose)',
          background: alertMsg.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: alertMsg.type === 'success' ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginBottom: '0.35rem' }}>
            <CheckCircle2 size={18} /> Emergency SOS Notification Dispatch Report
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>{alertMsg.text}</p>
          {alertMsg.data && (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <span>• Relative Contacted: <strong>{alertMsg.data.relativeNotified}</strong></span>
              <span>• Caregivers Contacted via Email/SMS: <strong>{alertMsg.data.caregiversNotifiedCount} Caregiver(s)</strong></span>
            </div>
          )}
        </div>
      )}

      {caregivers.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <UserCheck size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Caregivers Linked Yet</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem 0', fontSize: '0.9rem' }}>
            Grant read access to family or doctor for automatic emergency SMS/email missed dose notifications.
          </p>
          <button onClick={() => setModalOpen(true)} className="btn btn-primary">
            <PlusCircle size={18} /> Add Your First Caregiver
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}>
          {caregivers.map((cg) => (
            <div key={cg._id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{cg.caregiverName}</h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{cg.relationship}</span>
                </div>
                <button onClick={() => handleDelete(cg._id)} className="btn-secondary" style={{ padding: '0.35rem 0.5rem', color: 'var(--accent-rose)' }}>
                  <Trash2 size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <Mail size={15} color="var(--accent-primary)" /> {cg.caregiverEmail}
              </div>

              <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: cg.permissions?.canViewMedicines ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                  <ShieldCheck size={14} /> View Medicines Schedule
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: cg.permissions?.canViewHealthRecords ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                  <ShieldCheck size={14} /> View Health Vitals Log
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: cg.permissions?.receiveMissedDoseAlerts ? 'var(--accent-amber)' : 'var(--text-muted)' }}>
                  <AlertTriangle size={14} /> Missed Dose Emergency Alerts
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Link Caregiver or Doctor">
        <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>

          {/* Name + Relationship side by side */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="form-label" style={{ marginBottom: '0.3rem', display: 'block' }}>Name *</label>
              <input
                type="text"
                name="caregiverName"
                required
                className="input-field"
                placeholder="e.g. Dr. Ramesh"
                value={formData.caregiverName}
                onChange={handleChange}
                style={{ padding: '0.6rem 0.85rem', fontSize: '0.9rem' }}
              />
            </div>
            <div>
              <label className="form-label" style={{ marginBottom: '0.3rem', display: 'block' }}>Relationship</label>
              <select
                name="relationship"
                className="input-field"
                value={formData.relationship}
                onChange={handleChange}
                style={{ padding: '0.6rem 0.85rem', fontSize: '0.9rem' }}
              >
                <option value="Family Member">Family Member</option>
                <option value="Spouse">Spouse</option>
                <option value="Family Doctor">Family Doctor</option>
                <option value="Nurse / Assisting Staff">Nurse / Staff</option>
                <option value="Guardian">Guardian</option>
              </select>
            </div>
          </div>

          {/* Email full width */}
          <div>
            <label className="form-label" style={{ marginBottom: '0.3rem', display: 'block' }}>Caregiver Email *</label>
            <input
              type="email"
              name="caregiverEmail"
              required
              className="input-field"
              placeholder="caregiver@example.com"
              value={formData.caregiverEmail}
              onChange={handleChange}
              style={{ padding: '0.6rem 0.85rem', fontSize: '0.9rem' }}
            />
          </div>

          {/* Permissions */}
          <div style={{
            padding: '0.75rem',
            background: 'var(--bg-primary)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <span className="form-label" style={{ marginBottom: '0.1rem' }}>Permissions</span>
            {[
              { name: 'canViewMedicines', label: 'View medicine prescriptions' },
              { name: 'canViewHealthRecords', label: 'View vitals history' },
              { name: 'receiveMissedDoseAlerts', label: 'Receive missed dose alerts' }
            ].map(({ name, label }) => (
              <label key={name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name={name}
                  checked={formData[name]}
                  onChange={handleChange}
                />
                {label}
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.7rem', marginTop: '0.25rem' }}
          >
            {submitting ? 'Linking...' : '🔗 Grant Access & Link Caregiver'}
          </button>
        </form>
      </Modal>

    </div>
  );
};

export default Caregiver;
