import React, { useState, useEffect } from 'react';
import { Pill, BellRing, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { formatTime12Hour } from '../utils/formatTime';

const LiveNotificationModal = ({ isOpen, onClose, medicine, onAction }) => {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(false);
      // Synthesize gentle reminder chime using Web Audio API
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.8);
      } catch (e) {
        console.log('Audio playback initialized');
      }
    }
  }, [isOpen]);

  if (!isOpen || !medicine) return null;

  const handleAction = async (status) => {
    if (loading) return;
    setLoading(true);
    try {
      await onAction(medicine.medicineId || medicine._id, medicine.scheduledTime || '08:00', status);
    } finally {
      setLoading(false);
      onClose();
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.65)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: '1rem'
    }}>
      <div className="glass-panel pulse-card animate-fade-in" style={{
        width: '100%',
        maxWidth: '460px',
        padding: '2rem',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.25rem',
        background: 'var(--bg-card)',
        border: '1px solid var(--accent-primary)',
        borderRadius: 'var(--radius-lg)'
      }}>
        <div style={{
          width: '70px',
          height: '70px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 30px rgba(59, 130, 246, 0.6)',
          animation: 'bounce 1s infinite alternate'
        }}>
          <BellRing size={36} color="white" />
        </div>

        <div>
          <span className="badge badge-pending" style={{ marginBottom: '0.5rem' }}>
            💊 Reminder ({formatTime12Hour(medicine.scheduledTime || '08:00')})
          </span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0.25rem 0' }}>{medicine.name}</h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
            Dosage: {medicine.dosage} {medicine.dosageUnit || 'mg'}
          </p>
          {medicine.instructions && (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontStyle: 'italic' }}>
              Instruction: "{medicine.instructions}"
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: '1rem', width: '100%', marginTop: '0.5rem' }}>
          <button
            onClick={() => handleAction('taken')}
            disabled={loading}
            className="btn btn-success"
            style={{ flex: 1, padding: '0.8rem', fontSize: '1rem', opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Saving...
              </>
            ) : (
              <>
                <CheckCircle2 size={18} /> Take Medicine
              </>
            )}
          </button>

          <button
            onClick={() => handleAction('skipped')}
            disabled={loading}
            className="btn btn-secondary"
            style={{ flex: 1, padding: '0.8rem', fontSize: '1rem', opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            <XCircle size={18} /> Skip
          </button>
        </div>

        <button
          onClick={onClose}
          disabled={loading}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer' }}
        >
          Remind Me Later (Snooze 10 mins)
        </button>
      </div>

      <style>{`
        @keyframes bounce {
          from { transform: translateY(0); }
          to { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  );
};

export default LiveNotificationModal;
