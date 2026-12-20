export function money(value) {
  if (value === null) return '—'
  return (
    (value / 100).toLocaleString('ru-RU', {
      minimumFractionDigits: value % 100 ? 2 : 0,
    }) + ' ₽'
  )
}
