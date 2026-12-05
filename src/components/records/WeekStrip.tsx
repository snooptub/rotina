import { formatWeekday, recentDates } from '../../lib/dates.ts'
import { classNames } from '../../lib/classNames.ts'
import type { RegistroHabito } from '../../types/domain.ts'

type WeekStripProps = {
  records: RegistroHabito[]
  selectedDate: string
  onSelectDate: (date: string) => void
}

export function WeekStrip({ records, selectedDate, onSelectDate }: WeekStripProps) {
  const byDate = new Map(records.map((record) => [record.data_registro, record]))
  const days = recentDates(7)

  return (
    <div className="grid grid-cols-7 gap-1.5 sm:gap-2" aria-label="Últimos sete dias">
      {days.map((date) => {
        const record = byDate.get(date)
        const selected = date === selectedDate
        const tone = record?.concluido
          ? 'border-leaf bg-leaf-soft text-leaf-dark'
          : record
            ? 'border-clay/30 bg-clay-soft text-clay'
            : 'border-line bg-white text-muted'
        return (
          <button
            key={date}
            type="button"
            onClick={() => onSelectDate(date)}
            aria-pressed={selected}
            aria-label={`${formatWeekday(date)} ${date.slice(-2)}`}
            className={classNames(
              'grid place-items-center rounded-xl border px-1 py-2 text-center',
              tone,
              selected ? 'ring-2 ring-leaf ring-offset-2 ring-offset-card' : '',
            )}
          >
            <span className="text-[11px] tracking-wide uppercase">{formatWeekday(date).replace('.', '')}</span>
            <span className="text-sm font-semibold">{date.slice(-2)}</span>
          </button>
        )
      })}
    </div>
  )
}
