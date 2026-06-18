export function toDateTimeLocalValue(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + `T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDateTime(value) {
  if (!value) return '时间待定';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function isSameDate(value, dateValue) {
  if (!value || !dateValue) return true;

  const source = new Date(value);
  if (Number.isNaN(source.getTime())) return false;

  const pad = (item) => String(item).padStart(2, '0');
  const localDate = [
    source.getFullYear(),
    pad(source.getMonth() + 1),
    pad(source.getDate()),
  ].join('-');

  return localDate === dateValue;
}
