import React, { useMemo } from 'react';
import { Flame, Trophy, CheckCircle2, Award, Calendar } from 'lucide-react';

const GitHubMedHeatmap = ({ logs = [] }) => {
  const { gridWeeks, currentStreak, longestStreak, totalTaken, totalLogged, adherenceRate } = useMemo(() => {
    // Map date YYYY-MM-DD -> { taken, skipped, missed, total }
    const dayMap = {};

    logs.forEach(log => {
      const d = new Date(log.scheduledTime || log.createdAt);
      if (isNaN(d.getTime())) return;
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

      if (!dayMap[dateKey]) {
        dayMap[dateKey] = { taken: 0, skipped: 0, missed: 0, total: 0 };
      }
      dayMap[dateKey].total += 1;
      if (log.status === 'taken') dayMap[dateKey].taken += 1;
      else if (log.status === 'skipped') dayMap[dateKey].skipped += 1;
      else if (log.status === 'missed') dayMap[dateKey].missed += 1;
    });

    // Generate 12 weeks of data (84 days) ending today
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const data = dayMap[dateKey] || { taken: 0, skipped: 0, missed: 0, total: 0 };

      days.push({
        date: d,
        dateKey,
        dayOfWeek: d.getDay(),
        month: d.toLocaleDateString('en-US', { month: 'short' }),
        formattedDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        taken: data.taken,
        total: data.total,
        missed: data.missed,
        skipped: data.skipped
      });
    }

    // Group into 12 weeks (7 days per column)
    const weeks = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    // Calculate Streak
    let currStreak = 0;
    let maxStreak = 0;
    let tempStreak = 0;

    for (let i = 0; i < days.length; i++) {
      const day = days[i];
      if (day.taken > 0 && day.missed === 0) {
        tempStreak += 1;
        if (tempStreak > maxStreak) maxStreak = tempStreak;
      } else if (day.total > 0 && (day.missed > 0 || day.taken === 0)) {
        tempStreak = 0;
      }
    }
    currStreak = tempStreak;

    const takenSum = logs.filter(l => l.status === 'taken').length;
    const totalSum = logs.length;
    const rate = totalSum > 0 ? Math.round((takenSum / totalSum) * 100) : 100;

    return {
      gridWeeks: weeks,
      currentStreak: currStreak,
      longestStreak: maxStreak,
      totalTaken: takenSum,
      totalLogged: totalSum,
      adherenceRate: rate
    };
  }, [logs]);

  // Color levels (GitHub-like green scale)
  const getSquareStyle = (day) => {
    if (day.total === 0 && day.taken === 0) {
      return { background: 'var(--border-color)', opacity: 0.3, border: '1px solid transparent' };
    }
    if (day.missed > 0 && day.taken === 0) {
      return { background: '#f43f5e', border: '1px solid #e11d48' }; // Missed Red
    }
    if (day.taken === 1) {
      return { background: '#86efac', border: '1px solid #4ade80' }; // Light green
    }
    if (day.taken === 2) {
      return { background: '#34d399', border: '1px solid #10b981' }; // Medium green
    }
    if (day.taken >= 3) {
      return { background: '#059669', border: '1px solid #047857' }; // Dark green
    }
    return { background: 'rgba(16, 185, 129, 0.3)', border: '1px solid rgba(16, 185, 129, 0.5)' };
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header & Stats Banner */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar color="var(--accent-emerald)" size={22} />
            Medication Streak & Adherence Heatmap
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            GitHub-style daily dose completion activity matrix over past 12 weeks.
          </p>
        </div>

        {/* Badges Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.8rem',
            borderRadius: '9999px',
            background: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            color: 'var(--accent-amber)',
            fontWeight: 700,
            fontSize: '0.85rem'
          }}>
            <Flame size={16} />
            <span>{currentStreak} Day Streak</span>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.8rem',
            borderRadius: '9999px',
            background: 'rgba(139, 92, 246, 0.15)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            color: 'var(--accent-purple)',
            fontWeight: 700,
            fontSize: '0.85rem'
          }}>
            <Trophy size={16} />
            <span>Best: {longestStreak} Days</span>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.8rem',
            borderRadius: '9999px',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: 'var(--accent-emerald)',
            fontWeight: 700,
            fontSize: '0.85rem'
          }}>
            <CheckCircle2 size={16} />
            <span>{totalTaken} Doses Taken ({adherenceRate}%)</span>
          </div>
        </div>
      </div>

      {/* GitHub Heatmap Grid Container */}
      <div style={{ overflowX: 'auto', padding: '0.5rem 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', minWidth: '680px' }}>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {gridWeeks.map((week, wIdx) => (
              <div key={wIdx} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {week.map((day) => {
                  const style = getSquareStyle(day);
                  const tooltipText = day.total > 0
                    ? `${day.formattedDate}: ${day.taken} of ${day.total} doses taken${day.missed > 0 ? ` (${day.missed} missed)` : ''}`
                    : `${day.formattedDate}: No doses scheduled`;

                  return (
                    <div
                      key={day.dateKey}
                      title={tooltipText}
                      style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                        ...style
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.3)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            <span>Less</span>
            <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: 'var(--border-color)', opacity: 0.4 }} title="No Activity" />
            <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: '#86efac' }} title="1 Dose Taken (Light Green)" />
            <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: '#34d399' }} title="2 Doses Taken (Medium Green)" />
            <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: '#059669' }} title="3+ Doses Taken (Dark Green)" />
            <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: '#f43f5e' }} title="Missed Dose (Red)" />
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GitHubMedHeatmap;
