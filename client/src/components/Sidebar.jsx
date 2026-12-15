import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Pill,
  PlusCircle,
  History,
  Activity,
  UserCheck,
  User,
  LogOut,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// ─── Role-based nav item definitions ────────────────────────────────────────
const PATIENT_NAV = [
  { label: 'Dashboard',       path: '/dashboard',       icon: LayoutDashboard },
  { label: 'My Medicines',    path: '/medicines',       icon: Pill,        end: true },
  { label: 'Add Medicine',    path: '/medicines/add',   icon: PlusCircle,  end: true },
  { label: 'Medication Logs', path: '/medicine-history',icon: History,     end: true },
  { label: 'Health Vitals',   path: '/health',          icon: Activity,    end: true },
  { label: 'Health History',  path: '/health/history',  icon: History,     end: true },
  { label: 'Caregivers',      path: '/caregiver',       icon: UserCheck,   end: true },
];

const CAREGIVER_NAV = [
  { label: 'Caregiver Panel', path: '/admin', icon: ShieldCheck, end: true, accent: 'var(--accent-emerald)' },
];

const ADMIN_NAV = [
  { label: 'Admin Panel',     path: '/admin', icon: ShieldCheck, end: true, accent: 'var(--accent-amber)' },
];

// Profile is shown for all roles
const PROFILE_NAV = { label: 'My Profile', path: '/profile', icon: User, end: true };

const Sidebar = ({ isOpen, onClose }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Build nav list based on role
  let navItems = [];
  if (user?.role === 'admin') {
    navItems = [...ADMIN_NAV, PROFILE_NAV];
  } else if (user?.role === 'caregiver') {
    navItems = [...CAREGIVER_NAV, PROFILE_NAV];
  } else {
    // patient (default)
    navItems = [...PATIENT_NAV, PROFILE_NAV];
  }

  return (
    <>
    {isOpen && <button className="sidebar-backdrop" aria-label="Close navigation menu" onClick={onClose} />}
    <aside style={{
      width: 'min(280px, 86vw)',
      maxWidth: '260px',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      background: 'var(--bg-sidebar)',
      backdropFilter: 'blur(16px)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 50,
      transform: isOpen ? 'translateX(0)' : undefined,
      visibility: undefined,
      transition: 'transform var(--transition-smooth), background-color var(--transition-smooth)'
    }} className={`app-sidebar${isOpen ? ' is-open' : ''}`}>
      {/* Brand Header */}
      <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '10px',
          background: 'var(--accent-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 0 1px rgba(99, 102, 241, 0.3)'
        }}>
          <Pill size={22} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.2 }}>SmartHealth</h1>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            {user?.role === 'admin' ? 'Admin Console' : user?.role === 'caregiver' ? 'Caregiver Portal' : 'Medicine & Health Suite'}
          </span>
        </div>
      </div>

      {/* Role Badge */}
      <div style={{ padding: '0.65rem 1rem', borderBottom: '1px solid var(--border-color)' }}>
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          fontSize: '0.7rem',
          fontWeight: 700,
          padding: '0.2rem 0.6rem',
          borderRadius: '9999px',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          background: user?.role === 'admin'
            ? 'rgba(251,191,36,0.12)'
            : user?.role === 'caregiver'
              ? 'rgba(52,211,153,0.12)'
              : 'rgba(99,102,241,0.12)',
          color: user?.role === 'admin'
            ? 'var(--accent-amber)'
            : user?.role === 'caregiver'
              ? 'var(--accent-emerald)'
              : 'var(--accent-primary)',
          border: `1px solid ${user?.role === 'admin'
            ? 'rgba(251,191,36,0.25)'
            : user?.role === 'caregiver'
              ? 'rgba(52,211,153,0.25)'
              : 'rgba(99,102,241,0.25)'}`
        }}>
          {user?.role === 'admin' && <ShieldCheck size={11} />}
          {user?.role === 'caregiver' && <ShieldCheck size={11} />}
          {user?.role || 'Patient'}
        </span>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.3rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {user?.name}
        </p>
      </div>

      {/* Nav Links */}
      <nav style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const activeColor = item.accent || 'var(--accent-primary)';
          const activeBg = item.accent
            ? item.accent === 'var(--accent-emerald)' ? 'rgba(52,211,153,0.1)' : 'rgba(251,191,36,0.1)'
            : 'rgba(99, 102, 241, 0.1)';

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onClose}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-sm)',
                textDecoration: 'none',
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.9rem',
                transition: 'all var(--transition-fast)',
                color: isActive ? activeColor : 'var(--text-muted)',
                background: isActive ? activeBg : 'transparent',
                borderLeft: isActive ? `3px solid ${activeColor}` : '3px solid transparent'
              })}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Emergency Contact (patient only) */}
      {user?.role === 'patient' && (
        <div style={{ padding: '1rem', margin: '0 1rem 1rem 1rem', background: 'rgba(244, 63, 94, 0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(244, 63, 94, 0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-rose)', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            <ShieldAlert size={14} /> Emergency Contact
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-main)', fontWeight: 600 }}>{user?.emergencyContact?.name || 'Not set'}</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.emergencyContact?.phone || 'Add in Profile'}</p>
        </div>
      )}

      {/* Logout */}
      <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--accent-rose)',
            fontWeight: 600,
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
    </>
  );
};

export default Sidebar;
