import { formatLongDate } from '../../lib/dates.ts'
import { metaProgresso } from '../../lib/goals.ts'
import { formatQuantity, frequencyLabel, statusLabel } from '../../lib/labels.ts'
import type { MetaHabito, RegistroHabito } from '../../types/domain.ts'
import { Button } from '../ui/Button.tsx'
import { EmptyState } from '../ui/EmptyState.tsx'

type MetaListProps = {
  goals: MetaHabito[]
  records: RegistroHabito[]
  onEdit: (goal: MetaHabito) => void
  onDelete: (goal: MetaHabito) => void
}

export function MetaList({ goals, records, onEdit, onDelete }: MetaListProps) {
  if (goals.length === 0) {
    return (
      <EmptyState
        title="Nenhuma meta ainda"
        description="Defina uma quantidade e o intervalo em que ela vale."
      />
    )
  }

  return (
    <ul className="grid gap-3">
      {goals.map((goal) => {
        const progress = metaProgresso(goal, records)
        return (
          <li key={goal.id_meta_habito} className="rounded-2xl border border-line bg-card p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="grid flex-1 gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">
                    {formatQuantity(goal.meta_quantidade)} · {frequencyLabel(goal.periodo)}
                  </h3>
                  <span className="rounded-full bg-leaf-soft px-2 py-0.5 text-xs font-semibold text-leaf">
                    {statusLabel(goal.status)}
                  </span>
                </div>
                <p className="text-sm text-muted">
                  {formatLongDate(goal.data_inicio)}
                  {goal.data_fim ? ` até ${formatLongDate(goal.data_fim)}` : ' · sem data final'}
                </p>
                <div className="grid gap-1">
                  <div className="h-2 overflow-hidden rounded-full bg-line">
                    <div className="h-2 rounded-full bg-leaf" style={{ width: `${progress.percentual}%` }} />
                  </div>
                  <p className="text-sm text-ink-soft">
                    {formatQuantity(progress.realizado)} de {formatQuantity(progress.alvo)} ({progress.percentual}%)
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => onEdit(goal)}>
                  Editar
                </Button>
                <Button variant="danger" onClick={() => onDelete(goal)}>
                  Excluir
                </Button>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
