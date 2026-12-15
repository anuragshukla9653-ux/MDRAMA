import React from 'react';
import { Pill, Clock, AlertTriangle, Edit2, Trash2 } from 'lucide-react';
import { formatTime12Hour } from '../utils/formatTime';

const MedicineCard = ({ medicine, onDelete, onEdit }) => {
  const isLowStock = medicine.stockCount <= (medicine.lowStockThreshold || 5);

  return (
    <div className="glass-panel" style={{ padding: '1.25rem', position: 'relative', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'rgba(59, 130, 246, 0.15)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-primary)'
          }}>
            <Pill size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{medicine.name}</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {medicine.dosage} {medicine.dosageUnit}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {onEdit && (
            <button onClick={() => onEdit(medicine)} className="btn-secondary" style={{ padding: '0.35rem 0.5rem' }}>
              <Edit2 size={14} />
            </button>
          )}
          {onDelete && (
            <button onClick={() => onDelete(medicine._id)} className="btn-secondary" style={{ padding: '0.35rem 0.5rem', color: 'var(--accent-rose)' }}>
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.25rem' }}>
        {medicine.times.map((time, idx) => (
          <span key={idx} style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            padding: '0.25rem 0.6rem',
            background: 'var(--bg-secondary)',
            borderRadius: '6px',
            fontSize: '0.8rem',
            color: 'var(--text-main)',
            border: '1px solid var(--border-color)'
          }}>
            <Clock size={12} color="var(--accent-cyan)" /> {formatTime12Hour(time)}
          </span>
        ))}
      </div>

      {medicine.instructions && (
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
          "{medicine.instructions}"
        </p>
      )}

      <div style={{
        display: 'flex',
        justify: 'space-between',
        alignItems: 'center',
        paddingTop: '0.75rem',
        borderTop: '1px solid var(--border-color)',
        marginTop: '0.25rem'
      }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Stock: <strong style={{ color: isLowStock ? 'var(--accent-rose)' : 'var(--text-main)' }}>{medicine.stockCount} pills</strong>
        </div>
        {isLowStock && (
          <span className="badge badge-missed" style={{ fontSize: '0.7rem' }}>
            <AlertTriangle size={12} /> Low Stock Alert
          </span>
        )}
      </div>
    </div>
  );
};

export default MedicineCard;
