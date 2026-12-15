import React from 'react';
import { Activity, Heart, Thermometer, Scale, Droplet } from 'lucide-react';

const HealthCard = ({ title, value, unit, icon: Icon, color, subtitle }) => {
  return (
    <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)' }}>{title}</span>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '10px',
          background: `rgba(${color}, 0.15)`,
          border: `1px solid rgba(${color}, 0.3)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: `rgb(${color})`
        }}>
          <Icon size={20} />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{value || '--'}</h2>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>{unit}</span>
      </div>

      {subtitle && (
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {subtitle}
        </span>
      )}
    </div>
  );
};

export default HealthCard;
