import { completionStreak } from './dates.ts'

export type RecordSummary = {
  total: number
  done: number
  rate: number
  streak: number
}

export function summarizeRecords(records: Array<{ date: string; completed: boolean }>): RecordSummary {
  const total = records.length
  const done = records.filter((record) => record.completed).length
  const rate = total === 0 ? 0 : Math.round((done / total) * 100)
  return {
    total,
    done,
    rate,
    streak: completionStreak(records),
  }
}
