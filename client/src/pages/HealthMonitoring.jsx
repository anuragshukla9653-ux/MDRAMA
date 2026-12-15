import React, { useState } from 'react';
import { useHealth } from '../hooks/useHealth';
import HealthCard from '../components/HealthCard';
import Loader from '../components/Loader';
import { Activity, Heart, Droplet, Thermometer, Scale, PlusCircle, Save } from 'lucide-react';

const HealthMonitoring = () => {
  const { records, summary, loading, addRecord } = useHealth();
  const [formData, setFormData] = useState({
    systolic: '120',
    diastolic: '80',
    bloodSugar: '110',
    sugarContext: 'fasting',
    heartRate: '72',
    temperature: '98.6',
    weight: '68.5',
    oxygenLevel: '98',
    notes: ''
  });

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });

    const recordData = {
      bloodPressure: {
        systolic: Number(formData.systolic) || null,
        diastolic: Number(formData.diastolic) || null
      },
      bloodSugar: {
        value: Number(formData.bloodSugar) || null,
        context: formData.sugarContext
      },
      heartRate: Number(formData.heartRate) || null,
      temperature: Number(formData.temperature) || null,
      weight: Number(formData.weight) || null,
      oxygenLevel: Number(formData.oxygenLevel) || null,
      notes: formData.notes
    };

    const res = await addRecord(recordData);
    setSaving(false);

    if (res.success) {
      setMsg({ type: 'success', text: 'Health vitals logged successfully!' });
      setFormData({
        systolic: '',
        diastolic: '',
        bloodSugar: '',
        sugarContext: 'fasting',
        heartRate: '',
        temperature: '',
        weight: '',
        oxygenLevel: '',
        notes: ''
      });
    } else {
      setMsg({ type: 'error', text: res.message || 'Error logging health data' });
    }
  };

  const latest = summary?.latest || records[0] || {};

  if (loading) {
    return <Loader message="Fetching health vitals..." />;
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Activity color="var(--accent-cyan)" size={28} />
          Health Monitoring & Vitals
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
          Log daily biometrics, blood pressure, fasting blood sugar, and pulse readings.
        </p>
      </div>

      {/* Latest Vitals Summary */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem'
      }}>
        <HealthCard
          title="Blood Pressure"
          value={latest.bloodPressure?.systolic ? `${latest.bloodPressure.systolic}/${latest.bloodPressure.diastolic}` : '120/80'}
          unit="mmHg"
          icon={Heart}
          color="244, 63, 94"
          subtitle="Optimal Range"
        />
        <HealthCard
          title="Heart Rate"
          value={latest.heartRate || 72}
          unit="BPM"
          icon={Activity}
          color="59, 130, 246"
          subtitle="Resting Pulse"
        />
        <HealthCard
          title="Blood Sugar"
          value={latest.bloodSugar?.value || 110}
          unit="mg/dL"
          icon={Droplet}
          color="6, 182, 212"
          subtitle={latest.bloodSugar?.context || 'Fasting'}
        />
        <HealthCard
          title="Temperature"
          value={latest.temperature || 98.6}
          unit="°F"
          icon={Thermometer}
          color="245, 158, 11"
          subtitle="Normal Body Temp"
        />
      </div>

      {/* Log Form Panel */}
      <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PlusCircle color="var(--accent-emerald)" size={22} />
          Log New Vital Measurements
        </h2>

        {msg.text && (
          <div style={{
            padding: '0.75rem 1rem',
            background: msg.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
            border: `1px solid ${msg.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(244, 63, 94, 0.3)'}`,
            borderRadius: 'var(--radius-sm)',
            color: msg.type === 'success' ? 'var(--accent-emerald)' : 'var(--accent-rose)',
            fontSize: '0.875rem',
            marginBottom: '1.25rem'
          }}>
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            {/* Blood Pressure */}
            <div className="form-group">
              <label className="form-label">Blood Pressure (Systolic / Diastolic)</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="number"
                  name="systolic"
                  className="input-field"
                  placeholder="Systolic (120)"
                  value={formData.systolic}
                  onChange={handleChange}
                />
                <input
                  type="number"
                  name="diastolic"
                  className="input-field"
                  placeholder="Diastolic (80)"
                  value={formData.diastolic}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Blood Sugar */}
            <div className="form-group">
              <label className="form-label">Blood Glucose (mg/dL)</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="number"
                  name="bloodSugar"
                  className="input-field"
                  placeholder="e.g. 110"
                  value={formData.bloodSugar}
                  onChange={handleChange}
                />
                <select name="sugarContext" className="input-field" value={formData.sugarContext} onChange={handleChange}>
                  <option value="fasting">Fasting</option>
                  <option value="post_meal">Post Meal</option>
                  <option value="random">Random</option>
                </select>
              </div>
            </div>

            {/* Heart Rate */}
            <div className="form-group">
              <label className="form-label">Heart Rate (BPM)</label>
              <input
                type="number"
                name="heartRate"
                className="input-field"
                placeholder="e.g. 72"
                value={formData.heartRate}
                onChange={handleChange}
              />
            </div>

            {/* Temperature */}
            <div className="form-group">
              <label className="form-label">Body Temp (°F)</label>
              <input
                type="number"
                step="0.1"
                name="temperature"
                className="input-field"
                placeholder="e.g. 98.6"
                value={formData.temperature}
                onChange={handleChange}
              />
            </div>

            {/* Weight */}
            <div className="form-group">
              <label className="form-label">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                name="weight"
                className="input-field"
                placeholder="e.g. 68.5"
                value={formData.weight}
                onChange={handleChange}
              />
            </div>

            {/* Oxygen Level */}
            <div className="form-group">
              <label className="form-label">Oxygen SpO2 (%)</label>
              <input
                type="number"
                name="oxygenLevel"
                className="input-field"
                placeholder="e.g. 98"
                value={formData.oxygenLevel}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label">Notes / Symptoms</label>
            <input
              type="text"
              name="notes"
              className="input-field"
              placeholder="e.g. Felt good, normal morning check"
              value={formData.notes}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.8rem', marginTop: '1rem', fontSize: '1rem' }}
          >
            <Save size={18} />
            {saving ? 'Logging Vitals...' : 'Log Vital Measurements'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default HealthMonitoring;
