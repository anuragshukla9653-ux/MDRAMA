import React, { useEffect } from 'react';
import { useMedicines } from '../hooks/useMedicines';
import Loader from '../components/Loader';
import GitHubMedHeatmap from '../components/GitHubMedHeatmap';
import { History, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';
import { formatDateWith12Hour, formatTime12Hour } from '../utils/formatTime';

const MedicineHistory = () => {
  const { historyLogs, fetchHistory, loading } = useMedicines();

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const getBadge = (status) => {
    switch (status) {
      case 'taken':
        return <span className="badge badge-taken"><CheckCircle2 size={13} /> Taken</span>;
      case 'missed':
        return <span className="badge badge-missed"><AlertCircle size={13} /> Missed</span>;
      case 'skipped':
        return <span className="badge badge-skipped"><XCircle size={13} /> Skipped</span>;
      default:
        return <span className="badge badge-pending"><Clock size={13} /> Scheduled</span>;
    }
  };

  if (loading) {
    return <Loader message="Fetching historical medication logs..." />;
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <History color="var(--accent-cyan)" size={28} />
          Medication History Logs
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
          Complete historical record of doses taken, skipped, or missed.
        </p>
      </div>

      {/* GitHub-style Medicine Contribution Heatmap & Streaks */}
      <GitHubMedHeatmap logs={historyLogs} />

      <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
        {historyLogs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
            No past logs recorded yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '0.85rem' }}>Medicine Name</th>
                  <th style={{ padding: '0.85rem' }}>Dosage</th>
                  <th style={{ padding: '0.85rem' }}>Scheduled Time</th>
                  <th style={{ padding: '0.85rem' }}>Status</th>
                  <th style={{ padding: '0.85rem' }}>Recorded At</th>
                </tr>
              </thead>
              <tbody>
                {historyLogs.map((log) => (
                  <tr key={log._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '0.85rem', fontWeight: 600 }}>
                      {log.medicineId?.name || 'Medication'}
                    </td>
                    <td style={{ padding: '0.85rem', color: 'var(--text-muted)' }}>
                      {log.medicineId?.dosage || '--'} {log.medicineId?.dosageUnit || 'mg'}
                    </td>
                    <td style={{ padding: '0.85rem' }}>
                      {formatDateWith12Hour(log.scheduledTime)}
                    </td>
                    <td style={{ padding: '0.85rem' }}>
                      {getBadge(log.status)}
                    </td>
                    <td style={{ padding: '0.85rem', color: 'var(--text-muted)' }}>
                      {log.takenAt ? formatTime12Hour(log.takenAt) : '--'}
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

export default MedicineHistory;
