import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldOff, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_HOME = {
  patient: '/dashboard',
  caregiver: '/admin',
  admin: '/admin'
};

const Unauthorized = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleGoHome = () => {
    const home = ROLE_HOME[user?.role] || '/login';
    navigate(home, { replace: true });
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      background: 'var(--bg-primary)'
    }}>
      <div className="glass-panel animate-fade-in" style={{
        maxWidth: '460px',
        width: '100%',
        padding: '3rem 2.5rem',
        textAlign: 'center',
        borderRadius: 'var(--radius-lg)'
      }}>
        {/* Icon */}
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '20px',
          background: 'rgba(251, 113, 133, 0.12)',
          border: '1px solid rgba(251, 113, 133, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem auto'
        }}>
          <ShieldOff size={34} color="var(--accent-rose)" />
        </div>

        {/* Heading */}
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Access Denied
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '0.5rem' }}>
          You don't have permission to view this page.
        </p>
        {user && (
          <p style={{
            display: 'inline-block',
            fontSize: '0.78rem',
            padding: '0.25rem 0.75rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '9999px',
            color: 'var(--text-muted)',
            marginBottom: '2rem'
          }}>
            Signed in as <strong style={{ color: 'var(--text-main)' }}>{user.name}</strong>
            &nbsp;·&nbsp;
            <span style={{ textTransform: 'capitalize' }}>{user.role}</span>
          </p>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button
            onClick={handleGoHome}
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', gap: '0.5rem' }}
          >
            <ArrowLeft size={16} />
            Go to My Dashboard
          </button>
          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center', gap: '0.5rem', color: 'var(--accent-rose)' }}
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
