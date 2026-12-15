import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { medicineAPI } from '../services/medicine.api';
import { Pill, Clock, Plus, Trash2, ArrowLeft, Save } from 'lucide-react';
import { formatTime12Hour } from '../utils/formatTime';

const AddMedicine = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    dosageUnit: 'mg',
    frequency: 'once_daily',
    instructions: '',
    stockCount: 30,
    lowStockThreshold: 5
  });

  const [times, setTimes] = useState(['08:00']);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddTime = () => {
    setTimes([...times, '12:00']);
  };

  const handleTimeChange = (index, value) => {
    const updated = [...times];
    updated[index] = value;
    setTimes(updated);
  };

  const handleRemoveTime = (index) => {
    if (times.length > 1) {
      setTimes(times.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const payload = {
        ...formData,
        dosageCount: Number(formData.dosage),
        stockCount: Number(formData.stockCount),
        lowStockThreshold: Number(formData.lowStockThreshold),
        times
      };

      const res = await medicineAPI.addMedicine(payload);
      setLoading(false);
      if (res.success) {
        navigate('/medicines');
      } else {
        setErrorMsg(res.message || 'Failed to schedule medicine');
      }
    } catch (err) {
      setLoading(false);
      setErrorMsg(err.message || 'Error creating schedule');
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '680px', margin: '0 auto' }}>
      <button
        onClick={() => navigate(-1)}
        className="btn-secondary"
        style={{ marginBottom: '1.5rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
      >
        <ArrowLeft size={16} /> Back to Medicines
      </button>

      <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'rgba(59, 130, 246, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-primary)'
          }}>
            <Pill size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Schedule New Medicine</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Set dosage, daily alarm slots, and stock inventory tracking.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div style={{
            padding: '0.75rem 1rem',
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--accent-rose)',
            fontSize: '0.875rem',
            marginBottom: '1.25rem'
          }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Medicine Name *</label>
            <input
              type="text"
              name="name"
              required
              className="input-field"
              placeholder="e.g. Paracetamol, Metformin, Metoprolol"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Dosage Quantity *</label>
              <input
                type="text"
                name="dosage"
                required
                className="input-field"
                placeholder="e.g. 500 or 1"
                value={formData.dosage}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Dosage Unit</label>
              <select name="dosageUnit" className="input-field" value={formData.dosageUnit} onChange={handleChange}>
                <option value="mg">mg</option>
                <option value="g">g</option>
                <option value="ml">ml</option>
                <option value="pill">pill</option>
                <option value="tablet">tablet</option>
                <option value="capsule">capsule</option>
                <option value="drops">drops</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Frequency</label>
            <select name="frequency" className="input-field" value={formData.frequency} onChange={handleChange}>
              <option value="once_daily">Once Daily</option>
              <option value="twice_daily">Twice Daily</option>
              <option value="thrice_daily">3 Times / Day</option>
              <option value="four_times_daily">4 Times / Day</option>
              <option value="as_needed">As Needed / SOS</option>
            </select>
          </div>

          {/* Alarm Time Slots */}
          <div className="form-group" style={{ margin: '1.5rem 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ margin: 0 }}>Daily Reminder Alarm Times *</label>
              <button
                type="button"
                onClick={handleAddTime}
                className="btn-secondary"
                style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }}
              >
                <Plus size={14} /> Add Time Slot
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {times.map((time, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <input
                      type="time"
                      required
                      className="input-field"
                      value={time}
                      onChange={(e) => handleTimeChange(idx, e.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                    />
                    <Clock size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-cyan)', minWidth: '75px', textAlign: 'center' }}>
                    {formatTime12Hour(time)}
                  </span>
                  {times.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTime(idx)}
                      className="btn-secondary"
                      style={{ padding: '0.65rem', color: 'var(--accent-rose)' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Special Instructions / Doctor Notes</label>
            <textarea
              name="instructions"
              className="input-field"
              rows="3"
              placeholder="e.g. Take after breakfast with warm water"
              value={formData.instructions}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Total Pills in Stock</label>
              <input
                type="number"
                name="stockCount"
                className="input-field"
                value={formData.stockCount}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Low Stock Warning Threshold</label>
              <input
                type="number"
                name="lowStockThreshold"
                className="input-field"
                value={formData.lowStockThreshold}
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.8rem', marginTop: '1rem', fontSize: '1rem' }}
          >
            <Save size={18} />
            {loading ? 'Saving Schedule...' : 'Save & Schedule Reminder'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddMedicine;
