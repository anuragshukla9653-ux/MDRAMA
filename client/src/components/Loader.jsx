import React from 'react';
import { Pill } from 'lucide-react';

const Loader = ({ fullScreen = false, message = 'Loading...' }) => {
  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div style={{
        width: '50px',
        height: '50px',
        borderRadius: '50%',
        border: '3px solid rgba(59, 130, 246, 0.2)',
        borderTopColor: 'var(--accent-primary)',
        animation: 'spin 1s linear infinite',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Pill size={24} color="var(--accent-primary)" />
      </div>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>{message}</p>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );

  if (fullScreen) {
    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999
      }}>
        {content}
      </div>
    );
  }

  return <div style={{ padding: '2rem 0', display: 'flex', justifyContent: 'center' }}>{content}</div>;
};

export default Loader;
