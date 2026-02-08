export function formatDate(value) {
  if (!value) {
    return '-';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

export function formatDateTime(value) {
  if (!value) {
    return '-';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
}

export function badgeClass(status) {
  const key = String(status || '').toUpperCase();
  if (['ACTIVE', 'DONE', 'COMPLETED', 'RESOLVED', 'APPROVED', 'CONFIRMED'].includes(key)) return 'badge badge-ok';
  if (['PENDING', 'IN_REVIEW', 'DOING', 'PLANNED', 'SCHEDULED'].includes(key)) return 'badge badge-warn';
  if (['REJECTED', 'BLOCKED', 'DELAYED', 'CANCELLED', 'ARCHIVED'].includes(key)) return 'badge badge-bad';
  return 'badge';
}
