import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../services/admin.api';
import { useAuth } from '../context/AuthContext';
import {
  Users, Activity, Pill, Heart, Bell, Send,
  ChevronRight, ArrowLeft, CheckCircle, AlertCircle,
  Droplet, Thermometer, Scale, TrendingUp, Clock, X
} from 'lucide-react';

// ─── tiny reusable stat tile ───────────────────────────────────────────────
const StatTile = ({ label, value, unit, color }) => (
  <div style={{
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-sm)',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  }}>
    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
    <span style={{ fontSize: '1.4rem', fontWeight: 700, color: color || 'var(--text-main)' }}>
      {value ?? '—'}
      {unit && <span style={{ fontSize: '0.8rem', fontWeight: 400, marginLeft: '0.25rem', color: 'var(--text-muted)' }}>{unit}</span>}
    </span>
  </div>
);

// ─── badge for medicine log status ─────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const map = {
    taken: { cls: 'badge-taken', label: 'Taken' },
    missed: { cls: 'badge-missed', label: 'Missed' },
    skipped: { cls: 'badge-skipped', label: 'Skipped' },
    pending: { cls: 'badge-pending', label: 'Pending' }
  };
  const s = map[status] || map.pending;
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
};

// ─────────────────────────────────────────────────────────────────────────────
const AdminPanel = () => {
  const { user } = useAuth();

  // view state: 'list' | 'detail'
  const [view, setView] = useState('list');
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');

  // notification modal state
  const [showNotify, setShowNotify] = useState(false);
  const [notifSubject, setNotifSubject] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifResult, setNotifResult] = useState(null);

  // fetch patient list
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await adminAPI.getLinkedPatients();
        setPatients(res.data || []);
      } catch (e) {
        setError(e?.message || 'Failed to load patients');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const openPatient = useCallback(async (patient) => {
    setSelectedPatient(patient);
    setView('detail');
    setOverview(null);
    setDetailLoading(true);
    try {
      const res = await adminAPI.getPatientOverview(patient._id);
      setOverview(res.data);
    } catch (e) {
      setError(e?.message || 'Failed to load patient overview');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const sendNotification = async () => {
    if (!notifSubject.trim() || !notifMessage.trim()) return;
    setNotifLoading(true);
    setNotifResult(null);
    try {
      const res = await adminAPI.sendNotification(selectedPatient._id, notifSubject, notifMessage);
      setNotifResult({ success: true, msg: res.message });
      setNotifSubject('');
      setNotifMessage('');
    } catch (e) {
      setNotifResult({ success: false, msg: e?.message || 'Failed to send notification' });
    } finally {
      setNotifLoading(false);
    }
  };

  const latestHealth = overview?.healthRecords?.[0];

  // ─── Patient List View ────────────────────────────────────────────────────
  if (view === 'list') {
    return (
      <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: 'var(--radius-sm)',
            background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Users size={22} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {user?.role === 'admin' ? 'Admin Panel' : 'Caregiver Dashboard'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Monitor patient health &amp; send alerts
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{ padding: '1rem', background: 'rgba(251,113,133,0.1)', border: '1px solid rgba(251,113,133,0.3)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-rose)', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        {/* Patient cards */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading patients…</div>
        ) : patients.length === 0 ? (
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Users size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No linked patients found</p>
            <p style={{ fontSize: '0.85rem' }}>
              {user?.role === 'caregiver'
                ? 'Ask a patient to add you as a caregiver using your registered email.'
                : 'No patients registered yet.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {patients.map((p) => (
              <button
                key={p._id}
                onClick={() => openPatient(p)}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  transition: 'border-color var(--transition-fast), background var(--transition-fast)'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--border-glow)';
                  e.currentTarget.style.background = 'var(--bg-secondary)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border-color)';
                  e.currentTarget.style.background = 'var(--bg-card)';
                }}
              >
                {/* Avatar + name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '50%',
                    background: 'rgba(99,102,241,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.2rem', fontWeight: 700, color: 'var(--accent-primary)',
                    flexShrink: 0
                  }}>
                    {p.name?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: '0.975rem', color: 'var(--text-main)', marginBottom: '0.15rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.email}</p>
                  </div>
                  <ChevronRight size={18} color="var(--text-dim)" />
                </div>

                {/* Meta row */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {p.age && (
                    <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem', background: 'var(--bg-primary)', borderRadius: '9999px', color: 'var(--text-muted)', border: '1px solid var(--border-color)' }}>
                      Age {p.age}
                    </span>
                  )}
                  {p.gender && p.gender !== 'unspecified' && (
                    <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem', background: 'var(--bg-primary)', borderRadius: '9999px', color: 'var(--text-muted)', border: '1px solid var(--border-color)', textTransform: 'capitalize' }}>
                      {p.gender}
                    </span>
                  )}
                  {p.phone && (
                    <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem', background: 'var(--bg-primary)', borderRadius: '9999px', color: 'var(--text-muted)', border: '1px solid var(--border-color)' }}>
                      {p.phone}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ─── Patient Detail View ──────────────────────────────────────────────────
  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Back + header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <button
          onClick={() => { setView('list'); setOverview(null); setNotifResult(null); }}
          className="btn btn-secondary"
          style={{ padding: '0.5rem 0.9rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <ArrowLeft size={15} /> All Patients
        </button>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)' }}>{selectedPatient?.name}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{selectedPatient?.email}</p>
        </div>
        <button
          onClick={() => setShowNotify(true)}
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}
        >
          <Bell size={16} /> Send Alert
        </button>
      </div>

      {detailLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading patient data…</div>
      ) : overview && (
        <>
          {/* Adherence stat */}
          <div className="glass-panel" style={{
            padding: '1.25rem',
            display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap',
            background: overview.adherenceRate >= 80
              ? 'rgba(52, 211, 153, 0.08)'
              : overview.adherenceRate >= 50
                ? 'rgba(251,191,36,0.08)'
                : 'rgba(251,113,133,0.08)',
            borderColor: overview.adherenceRate >= 80
              ? 'rgba(52,211,153,0.25)'
              : overview.adherenceRate >= 50
                ? 'rgba(251,191,36,0.25)'
                : 'rgba(251,113,133,0.25)'
          }}>
            <TrendingUp size={28} color={
              overview.adherenceRate >= 80 ? 'var(--accent-emerald)'
                : overview.adherenceRate >= 50 ? 'var(--accent-amber)'
                  : 'var(--accent-rose)'
            } />
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>30-Day Medication Adherence</p>
              <p style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1 }}>
                {overview.adherenceRate != null ? `${overview.adherenceRate}%` : 'N/A'}
              </p>
            </div>
            <div style={{ marginLeft: 'auto', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{overview.medicines?.length || 0}</span> active medicines
            </div>
          </div>

          {/* Latest vitals grid */}
          {latestHealth && (
            <div>
              <h3 style={{ fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.78rem' }}>
                Latest Health Vitals
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
                <StatTile label="Blood Pressure" value={latestHealth.bloodPressure?.systolic ? `${latestHealth.bloodPressure.systolic}/${latestHealth.bloodPressure.diastolic}` : null} unit="mmHg" color="var(--accent-rose)" />
                <StatTile label="Heart Rate" value={latestHealth.heartRate} unit="BPM" color="var(--accent-primary)" />
                <StatTile label="Blood Sugar" value={latestHealth.bloodSugar?.value} unit="mg/dL" color="var(--accent-cyan)" />
                <StatTile label="Temperature" value={latestHealth.temperature} unit="°F" color="var(--accent-amber)" />
                <StatTile label="Weight" value={latestHealth.weight} unit="kg" color="var(--accent-purple)" />
                <StatTile label="SpO₂" value={latestHealth.oxygenLevel} unit="%" color="var(--accent-emerald)" />
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                Recorded: {new Date(latestHealth.recordedAt).toLocaleString()}
              </p>
            </div>
          )}

          {/* Active medicines */}
          {overview.medicines?.length > 0 && (
            <div>
              <h3 style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Active Medicines ({overview.medicines.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {overview.medicines.map((med) => (
                  <div key={med._id} style={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.85rem 1rem',
                    display: 'flex', alignItems: 'center', gap: '0.85rem'
                  }}>
                    <Pill size={16} color="var(--accent-primary)" />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>{med.name}</p>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {med.dosage}{med.dosageUnit} · {med.frequency} · {med.times?.join(', ')}
                      </p>
                    </div>
                    {med.isActive !== false && (
                      <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.55rem', background: 'rgba(52,211,153,0.1)', color: 'var(--accent-emerald)', borderRadius: '9999px', border: '1px solid rgba(52,211,153,0.2)', fontWeight: 600 }}>Active</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent medication logs */}
          {overview.recentLogs?.length > 0 && (
            <div>
              <h3 style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Recent Medication Logs
              </h3>
              <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                {overview.recentLogs.slice(0, 10).map((log, i) => (
                  <div key={log._id} style={{
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    padding: '0.75rem 1rem',
                    borderBottom: i < 9 ? '1px solid var(--border-color)' : 'none'
                  }}>
                    <Clock size={14} color="var(--text-dim)" style={{ flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.medicineId?.name || 'Unknown'}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(log.takenAt || log.scheduledTime).toLocaleString()}
                      </p>
                    </div>
                    <StatusBadge status={log.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* ─── Send Notification Modal ─────────────────────────────────────── */}
      {showNotify && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '2rem', position: 'relative' }}>
            <button
              onClick={() => { setShowNotify(false); setNotifResult(null); }}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <Bell size={22} color="var(--accent-primary)" />
              <div>
                <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>Send Alert</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Notify all caregivers of <strong>{selectedPatient?.name}</strong>
                </p>
              </div>
            </div>

            {notifResult && (
              <div style={{
                padding: '0.75rem 1rem', marginBottom: '1rem', borderRadius: 'var(--radius-sm)',
                background: notifResult.success ? 'rgba(52,211,153,0.1)' : 'rgba(251,113,133,0.1)',
                border: `1px solid ${notifResult.success ? 'rgba(52,211,153,0.3)' : 'rgba(251,113,133,0.3)'}`,
                color: notifResult.success ? 'var(--accent-emerald)' : 'var(--accent-rose)',
                fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem'
              }}>
                {notifResult.success ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                {notifResult.msg}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Subject</label>
              <input
                className="input-field"
                placeholder="e.g. Missed dose alert"
                value={notifSubject}
                onChange={e => setNotifSubject(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea
                className="input-field"
                placeholder="Write your message to the caregivers…"
                value={notifMessage}
                onChange={e => setNotifMessage(e.target.value)}
                rows={4}
                style={{ resize: 'vertical' }}
              />
            </div>

            <button
              onClick={sendNotification}
              disabled={notifLoading || !notifSubject.trim() || !notifMessage.trim()}
              className="btn btn-primary"
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              <Send size={16} />
              {notifLoading ? 'Sending…' : 'Send Notification'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
