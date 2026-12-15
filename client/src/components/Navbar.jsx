import React from 'react';
import { Bell, Sun, Moon, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Link } from 'react-router-dom';

const Navbar = ({ onToggleSidebar, onTriggerDemoAlarm }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header style={{
      height: '70px',
      borderBottom: '1px solid var(--border-color)',
      background: 'var(--bg-glass)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 2rem',
      position: 'sticky',
      top: 0,
      zIndex: 40,
      transition: 'background-color var(--transition-smooth), border-color var(--transition-smooth)'
    }}>
      <div className="navbar-heading" style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
        <button
          onClick={onToggleSidebar}
          className="mobile-menu-btn btn-secondary"
          style={{ padding: '0.4rem 0.6rem', display: 'none' }}
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, background: 'linear-gradient(90deg, #3b82f6, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Smart Health Monitor
          </h2>
          <span className="navbar-subtitle" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Real-time Medication & Vitals Tracking</span>
        </div>
      </div>

      <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Theme Mode Toggle Button */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          className="btn btn-secondary"
          style={{
            padding: '0.5rem 0.85rem',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            borderRadius: 'var(--radius-sm)'
          }}
        >
          {theme === 'dark' ? (
            <>
              <Sun size={17} color="#f59e0b" />
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Light</span>
            </>
          ) : (
            <>
              <Moon size={17} color="#3b82f6" />
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Dark</span>
            </>
          )}
        </button>

        {/* Interactive Trigger Demo Bell Alarm */}
        <button
          onClick={onTriggerDemoAlarm}
          title="Test Real-Time Medicine Reminder Alert"
          className="btn"
          aria-label="Test medicine reminder alarm"
          style={{
            background: 'rgba(245, 158, 11, 0.15)',
            color: 'var(--accent-amber)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            padding: '0.45rem 0.8rem',
            fontSize: '0.85rem'
          }}
        >
          <Bell size={16} />
          <span>Test Reminder Alarm</span>
        </button>

        <Link to="/profile" className="navbar-profile" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none', color: 'inherit' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.95rem',
            color: 'white'
          }}>
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user?.name || 'User'}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
              {user?.role || 'Patient'}
            </span>
          </div>
        </Link>
      </div>

    </header>
  );
};

export default Navbar;
