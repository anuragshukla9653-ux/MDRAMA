/**
 * Format 24-hour time string (e.g. "14:30" or "08:00") or ISO Date to 12-hour AM/PM format (e.g. "2:30 PM")
 */
export const formatTime12Hour = (timeStr) => {
  if (!timeStr) return '--:--';

  // If it's a full Date object or ISO string containing date characters
  if (typeof timeStr === 'object' || (typeof timeStr === 'string' && (timeStr.includes('T') || timeStr.includes('-')))) {
    const d = new Date(timeStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
    }
  }

  // If it's "HH:mm" or "HH:mm:ss" string format
  const str = String(timeStr).trim();
  const parts = str.split(':');
  if (parts.length >= 2) {
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1].slice(0, 2);
    if (isNaN(hours)) return timeStr;

    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 becomes 12
    return `${hours}:${minutes} ${ampm}`;
  }

  return timeStr;
};

/**
 * Format ISO Date string to readable local Date string with 12-hour time
 */
export const formatDateWith12Hour = (dateStr) => {
  if (!dateStr) return '--';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};
