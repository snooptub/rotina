export function todayISODate(now = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year || 1970, (month || 1) - 1, day || 1)
}

export function addDays(iso: string, amount: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + amount)
  return todayISODate(date)
}

export function recentDates(count: number, from = todayISODate()): string[] {
  const dates: string[] = []
  for (let index = count - 1; index >= 0; index -= 1) {
    dates.push(addDays(from, -index))
  }
  return dates
}

export function formatLongDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(parseISODate(iso))
}

export function formatWeekday(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(parseISODate(iso))
}

export function formatTimestamp(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

export function completionStreak(
  records: Array<{ date: string; completed: boolean }>,
  today = todayISODate(),
): number {
  const byDate = new Map(records.map((record) => [record.date, record.completed]))
  let cursor = today
  if (!byDate.has(cursor)) cursor = addDays(cursor, -1)

  let streak = 0
  while (byDate.get(cursor) === true) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}
