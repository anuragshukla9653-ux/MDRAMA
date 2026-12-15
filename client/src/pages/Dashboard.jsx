import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useMedicines } from '../hooks/useMedicines';
import { useHealth } from '../hooks/useHealth';
import HealthCard from '../components/HealthCard';
import ReminderCard from '../components/ReminderCard';
import GitHubMedHeatmap from '../components/GitHubMedHeatmap';
import Loader from '../components/Loader';
import {
  Heart,
  Activity,
  Droplet,
  Thermometer,
  Scale,
  Pill,
  TrendingUp,
  PlusCircle,
  CalendarCheck,
  BellRing
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { todayReminders, historyLogs, loading: medLoading, logAction } = useMedicines();
  const { records, summary, loading: healthLoading } = useHealth();

  const handleTake = (medicineId, scheduledTime) => {
    logAction(medicineId, scheduledTime, 'taken');
  };

  const handleSkip = (medicineId, scheduledTime) => {
    logAction(medicineId, scheduledTime, 'skipped');
  };

  // Calculate adherence percentage
  const takenCount = todayReminders.filter(r => r.status === 'taken').length;
  const totalDoses = todayReminders.length || 1;
  const adherenceRate = Math.round((takenCount / totalDoses) * 100);

  const latestHealth = summary?.latest || (records[0] || {});

  // Chart data setup from health records
  const chartData = records.slice(0, 7).reverse().map((r, i) => ({
    day: new Date(r.recordedAt).toLocaleDateString('en-US', { weekday: 'short' }),
    heartRate: r.heartRate || 72,
    systolic: r.bloodPressure?.systolic || 120,
    diastolic: r.bloodPressure?.diastolic || 80,
    bloodSugar: r.bloodSugar?.value || 110
  }));

  if (medLoading || healthLoading) {
    return <Loader message="Loading health dashboard metrics..." />;
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Welcome Banner */}
      <div className="glass-panel" style={{
        padding: '2rem',
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(6, 182, 212, 0.15))',
        border: '1px solid rgba(59, 130, 246, 0.3)',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.5rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <span style={{ fontSize: '1.5rem' }}>👋</span>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
              Good Day, {user?.name || 'Patient'}!
            </h1>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Here is your personalized medication schedule & vital health status for today.
          </p>
        </div>

        {/* Medication Adherence Widget */}
        <div style={{
          minWidth: '280px',
          background: 'var(--bg-card)',
          padding: '1.25rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Daily Medication Adherence</span>
            <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>{adherenceRate}%</span>
          </div>
          <div style={{
            width: '100%',
            height: '10px',
            background: 'var(--border-color)',
            borderRadius: '9999px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${adherenceRate}%`,
              height: '100%',
              background: 'linear-gradient(90deg, var(--accent-emerald), var(--accent-cyan))',
              transition: 'width 0.5s ease'
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            <span>Completed: {takenCount} doses</span>
            <span>Total: {todayReminders.length} scheduled</span>
          </div>
        </div>
      </div>

      {/* Health Vitals Summary Grid */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity color="var(--accent-cyan)" size={22} />
            Health Vitals Overview
          </h2>
          <Link to="/health/add" className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}>
            <PlusCircle size={15} /> Log New Vital
          </Link>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem'
        }}>
          <HealthCard
            title="Blood Pressure"
            value={latestHealth.bloodPressure?.systolic ? `${latestHealth.bloodPressure.systolic}/${latestHealth.bloodPressure.diastolic}` : '120/80'}
            unit="mmHg"
            icon={Heart}
            color="244, 63, 94"
            subtitle="Optimal Range"
          />
          <HealthCard
            title="Heart Rate"
            value={latestHealth.heartRate || 72}
            unit="BPM"
            icon={Activity}
            color="59, 130, 246"
            subtitle="Normal Resting Pulse"
          />
          <HealthCard
            title="Blood Sugar"
            value={latestHealth.bloodSugar?.value || 110}
            unit="mg/dL"
            icon={Droplet}
            color="6, 182, 212"
            subtitle={latestHealth.bloodSugar?.context || 'Fasting'}
          />
          <HealthCard
            title="Body Temperature"
            value={latestHealth.temperature || 98.6}
            unit="°F"
            icon={Thermometer}
            color="245, 158, 11"
            subtitle="Normal"
          />
          <HealthCard
            title="Weight"
            value={latestHealth.weight || 68.5}
            unit="kg"
            icon={Scale}
            color="139, 92, 246"
            subtitle="BMI: 22.4"
          />
        </div>
      </div>

      {/* GitHub-style Medicine Contribution Heatmap & Streaks */}
      <GitHubMedHeatmap logs={historyLogs} />

      {/* Main Grid: Schedule + Interactive Chart */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
        gap: '2rem'
      }}>
        {/* Today's Schedule */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CalendarCheck color="var(--accent-emerald)" size={20} />
              Today's Doses Schedule
            </h3>
            <Link to="/medicines" style={{ fontSize: '0.85rem', color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 600 }}>
              Manage All →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {todayReminders.length === 0 ? (
              <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No medicines scheduled for today.
              </div>
            ) : (
              todayReminders.map((rem, idx) => (
                <ReminderCard
                  key={idx}
                  reminder={rem}
                  onTake={handleTake}
                  onSkip={handleSkip}
                />
              ))
            )}
          </div>
        </div>

        {/* Health Analytics Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp color="var(--accent-purple)" size={20} />
              7-Day Vital Health Trends
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Heart Rate & Systolic BP</span>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem', height: '320px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorBPM" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorBP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} />
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} domain={[50, 160]} />
                <Tooltip
                  contentStyle={{
                    background: theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : '#ffffff',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    color: 'var(--text-main)'
                  }}
                />
                <Area type="monotone" dataKey="heartRate" name="Heart Rate (BPM)" stroke="#3b82f6" fillOpacity={1} fill="url(#colorBPM)" strokeWidth={2} />
                <Area type="monotone" dataKey="systolic" name="Systolic BP (mmHg)" stroke="#f43f5e" fillOpacity={1} fill="url(#colorBP)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
