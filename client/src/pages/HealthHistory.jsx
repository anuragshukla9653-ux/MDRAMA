import React from 'react';
import { useHealth } from '../hooks/useHealth';
import { useTheme } from '../context/ThemeContext';
import Loader from '../components/Loader';
import { History, Heart, Activity, Droplet, Trash2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const HealthHistory = () => {
  const { records, loading, deleteRecord } = useHealth();
  const { theme } = useTheme();

  if (loading) {
    return <Loader message="Fetching vitals history logs..." />;
  }

  const chartData = [...records].reverse().map((r) => ({
    time: new Date(r.recordedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit' }),
    systolic: r.bloodPressure?.systolic || 120,
    diastolic: r.bloodPressure?.diastolic || 80,
    heartRate: r.heartRate || 72,
    bloodSugar: r.bloodSugar?.value || 110
  }));

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <History color="var(--accent-purple)" size={28} />
          Health Records History & Analytics
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
          Historical trends, blood pressure graphs, and biometric logs.
        </p>
      </div>

      {/* Chart Visualization */}
      <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Blood Pressure & Glucose History Graph</h3>
        <div style={{ height: '300px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} />
              <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} />
              <YAxis stroke="var(--text-muted)" fontSize={11} />
              <Tooltip contentStyle={{ background: theme === 'dark' ? 'rgba(15,23,42,0.95)' : '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-main)' }} />
              <Line type="monotone" dataKey="systolic" name="Systolic BP" stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="diastolic" name="Diastolic BP" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="bloodSugar" name="Blood Sugar (mg/dL)" stroke="#06b6d4" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* History Table */}
      <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>All Logged Vitals Entries</h3>
        {records.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
            No health records logged yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '0.85rem' }}>Date & Time</th>
                  <th style={{ padding: '0.85rem' }}>Blood Pressure</th>
                  <th style={{ padding: '0.85rem' }}>Heart Rate</th>
                  <th style={{ padding: '0.85rem' }}>Blood Sugar</th>
                  <th style={{ padding: '0.85rem' }}>Temp</th>
                  <th style={{ padding: '0.85rem' }}>Weight</th>
                  <th style={{ padding: '0.85rem' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '0.85rem' }}>{new Date(r.recordedAt).toLocaleString()}</td>
                    <td style={{ padding: '0.85rem', fontWeight: 600, color: 'var(--accent-rose)' }}>
                      {r.bloodPressure?.systolic ? `${r.bloodPressure.systolic}/${r.bloodPressure.diastolic} mmHg` : '--'}
                    </td>
                    <td style={{ padding: '0.85rem' }}>{r.heartRate ? `${r.heartRate} BPM` : '--'}</td>
                    <td style={{ padding: '0.85rem' }}>{r.bloodSugar?.value ? `${r.bloodSugar.value} mg/dL (${r.bloodSugar.context})` : '--'}</td>
                    <td style={{ padding: '0.85rem' }}>{r.temperature ? `${r.temperature} °F` : '--'}</td>
                    <td style={{ padding: '0.85rem' }}>{r.weight ? `${r.weight} kg` : '--'}</td>
                    <td style={{ padding: '0.85rem' }}>
                      <button onClick={() => deleteRecord(r._id)} className="btn-secondary" style={{ padding: '0.3rem 0.5rem', color: 'var(--accent-rose)' }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default HealthHistory;
