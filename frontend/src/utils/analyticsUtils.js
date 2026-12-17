/**
 * Shared analytics, timer formatting, and task sorting utilities
 * matching the native Kotlin Android app behavior.
 */

export function formatTimerClock(seconds) {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatMinutesLabel(totalMinutes) {
  const minsVal = Math.max(0, Math.round(totalMinutes || 0));
  if (minsVal <= 0) return '0m';
  const hours = Math.floor(minsVal / 60);
  const mins = minsVal % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function computePomodoroRemainingSeconds(durationMinutes, elapsedSeconds) {
  const total = Math.max(1, durationMinutes || 25) * 60;
  return Math.max(0, total - Math.max(0, elapsedSeconds || 0));
}

export function computePomodoroProgress(durationMinutes, elapsedSeconds) {
  const total = Math.max(1, durationMinutes || 25) * 60;
  return Math.min(1, Math.max(0, (elapsedSeconds || 0) / total));
}

function priorityRank(priority) {
  if (priority === 'Alta') return 0;
  if (priority === 'Baja') return 2;
  return 1; // Media or default
}

export function sortPendingTasks(tasks = []) {
  return [...tasks].sort((a, b) => {
    const pDiff = priorityRank(a.priority) - priorityRank(b.priority);
    if (pDiff !== 0) return pDiff;

    const aDue = a.due_date ? String(a.due_date).slice(0, 10) : '9999-12-31';
    const bDue = b.due_date ? String(b.due_date).slice(0, 10) : '9999-12-31';
    if (aDue !== bDue) return aDue.localeCompare(bDue);

    const aUpd = a.updated_at || '';
    const bUpd = b.updated_at || '';
    return bUpd.localeCompare(aUpd);
  });
}

export function isTaskOverdue(dueDateStr, todayStr = new Date().toISOString().slice(0, 10)) {
  if (!dueDateStr) return false;
  const datePart = String(dueDateStr).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(datePart) && datePart < todayStr;
}
