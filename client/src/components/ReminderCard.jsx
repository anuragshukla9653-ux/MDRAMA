import React, { useState } from 'react';
import { Clock, CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { formatTime12Hour } from '../utils/formatTime';

const ReminderCard = ({ reminder, onTake, onSkip }) => {
  const [actionLoading, setActionLoading] = useState(false);

  const getBadge = (status) => {
    switch (status) {
      case 'taken':
        return <span className="badge badge-taken"><CheckCircle2 size={13} /> Taken</span>;
      case 'missed':
        return <span className="badge badge-missed"><AlertCircle size={13} /> Missed</span>;
      case 'skipped':
        return <span className="badge badge-skipped"><XCircle size={13} /> Skipped</span>;
      default:
        return <span className="badge badge-pending"><Clock size={13} /> Scheduled</span>;
    }
  };

  const handleTakeClick = async () => {
    if (actionLoading || reminder.status !== 'pending') return;
    setActionLoading(true);
    try {
      await onTake(reminder.medicineId, reminder.scheduledTime);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSkipClick = async () => {
    if (actionLoading || reminder.status !== 'pending') return;
    setActionLoading(true);
    try {
      await onSkip(reminder.medicineId, reminder.scheduledTime);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{
      padding: '1.25rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem',
      borderLeft: reminder.status === 'taken' ? '4px solid var(--accent-emerald)' : '4px solid var(--accent-amber)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{
          padding: '0.6rem 0.85rem',
          borderRadius: '10px',
          background: 'rgba(59, 130, 246, 0.15)',
          color: 'var(--accent-primary)',
          fontWeight: 700,
          fontSize: '0.95rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          minWidth: '85px'
        }}>
          <span>{formatTime12Hour(reminder.scheduledTime)}</span>
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{reminder.name}</h4>
            {getBadge(reminder.status)}
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Dosage: {reminder.dosage} {reminder.dosageUnit} {reminder.instructions ? `• ${reminder.instructions}` : ''}
          </p>
        </div>
      </div>

      {reminder.status === 'pending' && (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={handleTakeClick}
            disabled={actionLoading}
            className="btn btn-success"
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem', opacity: actionLoading ? 0.7 : 1, cursor: actionLoading ? 'not-allowed' : 'pointer' }}
          >
            {actionLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Saving...
              </>
            ) : (
              <>
                <CheckCircle2 size={16} /> Mark Taken
              </>
            )}
          </button>

          <button
            onClick={handleSkipClick}
            disabled={actionLoading}
            className="btn btn-secondary"
            style={{ padding: '0.45rem 0.75rem', fontSize: '0.85rem', opacity: actionLoading ? 0.7 : 1, cursor: actionLoading ? 'not-allowed' : 'pointer' }}
          >
            Skip
          </button>
        </div>
      )}
    </div>
  );
};

export default ReminderCard;
