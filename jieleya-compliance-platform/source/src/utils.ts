export function formatDateCN(value: string) {
  if (!value) return '—';
  if (/^\d{4}年/.test(value)) return value;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

export function formatDateNumeric(value: string) {
  if (!value) return '—';
  if (/^\d{4}年/.test(value)) return value;
  return value.replaceAll('-', '.');
}

export function formatShortDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
}

export function daysUntil(value: string) {
  const target = new Date(`${value}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function countdownLabel(value: string) {
  const days = daysUntil(value);
  if (days < 0) return '已生效';
  if (days === 0) return '今天';
  return `${days} 天后`;
}

export function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function highlightText(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const parts = text.split(new RegExp(`(${escapeRegExp(q)})`, 'ig'));
  return parts.map((part) => (part.toLowerCase() === q.toLowerCase() ? `<mark>${part}</mark>` : part)).join('');
}
